#!/usr/bin/env node
// Search index: the text visitors see on each page, for the search page (js/search.js).
//
// Zola can't run scripts and its own search index only has the Markdown text (not the pages built from front matter:
// resume, documents, find me), so this script builds the site (`zola build`, into a temporary folder), opens each page
// in a headless browser and reads its searched text with the site's own rules (searchIndexEntry in js/base.js, the same
// code that finds a result's match on its page: one copy of the rules). Run it from anywhere, before `zola build` (CI)
// or while `zola serve` runs (it reloads), and again after changing the content:
//   src/search/generate.mjs [zola build options, e.g. --drafts]
//
// Needs Node.js (no dependencies) and a Chromium based browser (Chrome, Chromium, Brave: found on the PATH, or set
// SEARCH_BROWSER to its executable). The pages are loaded at their real address (base_url in config.toml) but every
// request is answered from the built folder, other sites are refused (analytics, embeds): the pages as published,
// offline.
//
// Writes static/search.json (generated, not committed, GitHub Pages compresses it when sending it): one entry per page
// with its path (relative to the site's root), title, label (e.g. "Project"), text blocks and the positions of the
// headings among them.

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(SRC, "static", "search.json");
const BROWSERS = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "brave", "brave-browser"];
// a page taking longer than this to load stops the script (ms)
const PAGE_TIMEOUT = 15000;
// a browser not closed after this long is killed (ms)
const CLOSE_TIMEOUT = 5000;
const TYPES = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".ico": "image/x-icon", ".pdf": "application/pdf", ".mp4": "video/mp4",
  ".woff2": "font/woff2",
};

function findBrowser() {
  if (process.env.SEARCH_BROWSER) return process.env.SEARCH_BROWSER;
  for (const name of BROWSERS) {
    for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
      const file = path.join(dir, name);
      if (fs.existsSync(file)) return file;
    }
  }
  throw new Error(`no browser found (${BROWSERS.join(", ")}): set SEARCH_BROWSER to a Chromium based browser`);
}

// a headless browser driven through a pipe (Chrome DevTools Protocol: JSON messages separated by \0)
class Browser {
  constructor(executable, profile) {
    // no sandbox: some systems (e.g. GitHub's Ubuntu runners) don't allow it, the pages are the site's own and
    // nothing else is loaded
    this.process = spawn(executable, [
      "--headless=new", "--remote-debugging-pipe", "--no-sandbox", "--disable-gpu", "--no-first-run",
      "--no-default-browser-check", `--user-data-dir=${profile}`, "about:blank",
    ], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Set();
    // a browser that can't start: every command fails with this error (the pipes' own errors are the same failure)
    this.process.on("error", error => {
      this.error = new Error(`can't start the browser ${executable} (${error.message}): set SEARCH_BROWSER`);
      this.pending.forEach(({ reject }) => reject(this.error));
      this.pending.clear();
    });
    this.process.stdio[3].on("error", () => {});
    this.process.stdio[4].on("error", () => {});
    this.exited = new Promise(resolve => {
      this.process.on("exit", resolve);
      this.process.on("error", resolve);
    });
    let buffer = "";
    this.process.stdio[4].setEncoding("utf8");
    this.process.stdio[4].on("data", chunk => {
      buffer += chunk;
      for (let end = buffer.indexOf("\0"); end !== -1; end = buffer.indexOf("\0")) {
        const message = JSON.parse(buffer.slice(0, end));
        buffer = buffer.slice(end + 1);
        const pending = this.pending.get(message.id);
        if (pending) {
          this.pending.delete(message.id);
          if (message.error) pending.reject(new Error(message.error.message));
          else pending.resolve(message.result);
        } else {
          this.listeners.forEach(listener => listener(message));
        }
      }
    });
  }

  send(method, params = {}, sessionId = undefined) {
    if (this.error) return Promise.reject(this.error);
    const id = ++this.nextId;
    this.process.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  // the next event of this method (in a page's session)
  next(method, sessionId) {
    return new Promise(resolve => {
      const listener = message => {
        if (message.method === method && message.sessionId === sessionId) {
          this.listeners.delete(listener);
          resolve(message.params);
        }
      };
      this.listeners.add(listener);
    });
  }

  // a normal shutdown: the browser ends its helper processes and finishes writing its profile before exiting (killed,
  // they kept writing to it for a moment, the temporary folder couldn't be removed); killed if it doesn't exit
  async close() {
    this.send("Browser.close").catch(() => {});
    const timer = setTimeout(() => this.process.kill(), CLOSE_TIMEOUT);
    await this.exited;
    clearTimeout(timer);
  }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "search-index-"));
let browser = null;
try {
  const site = path.join(tmp, "site");
  const build = spawnSync("zola", ["build", "--output-dir", site, ...process.argv.slice(2)], {
    cwd: SRC, stdio: ["ignore", "ignore", "inherit"],
  });
  if (build.status !== 0) throw new Error("zola build failed");
  const config = fs.readFileSync(path.join(SRC, "config.toml"), "utf8");
  const baseUrl = new URL(config.match(/^base_url\s*=\s*"([^"]+)"/m)[1].replace(/\/?$/, "/"));

  browser = new Browser(findBrowser(), path.join(tmp, "profile"));
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);

  // every request: answered from the built site when it's on base_url, refused otherwise (an answer can fail when
  // the page is gone, e.g. a request still pending as the browser closes: nothing waits for it)
  const answer = (method, params) => send(method, params).catch(() => {});
  browser.listeners.add(({ method, params, sessionId: from }) => {
    if (method !== "Fetch.requestPaused" || from !== sessionId) return;
    const url = new URL(params.request.url);
    if (url.origin !== baseUrl.origin || !url.pathname.startsWith(baseUrl.pathname)) {
      answer("Fetch.failRequest", { requestId: params.requestId, errorReason: "BlockedByClient" });
      return;
    }
    let file = path.join(site, decodeURIComponent(url.pathname.slice(baseUrl.pathname.length)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    const found = fs.existsSync(file);
    answer("Fetch.fulfillRequest", {
      requestId: params.requestId,
      responseCode: found ? 200 : 404,
      responseHeaders: [{ name: "Content-Type", value: TYPES[path.extname(file)] ?? "application/octet-stream" }],
      body: found ? fs.readFileSync(file).toString("base64") : "",
    });
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  await send("Page.enable");

  const pages = [];
  const files = fs.readdirSync(site, { recursive: true }).filter(file => path.basename(file) === "index.html").sort();
  for (const file of files) {
    const pagePath = path.dirname(file) === "." ? "" : `${path.dirname(file).split(path.sep).join("/")}/`;
    const loaded = browser.next("Page.loadEventFired", sessionId);
    await send("Page.navigate", { url: new URL(pagePath, baseUrl).href });
    const timeout = new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`${pagePath} didn't load`)), PAGE_TIMEOUT);
    });
    await Promise.race([loaded, timeout]);
    // (pages without the site's scripts, e.g. redirects: left out)
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression: "typeof searchIndexEntry === 'function' ? searchIndexEntry() : null", returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(`${pagePath}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
    }
    if (result.value) pages.push({ path: pagePath, ...result.value });
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(pages));
  const size = Math.floor(fs.statSync(OUTPUT).size / 1024);
  console.log(`${path.relative(SRC, OUTPUT)}: ${pages.length} pages, ${size} KB`);
} catch (error) {
  console.error(`search index: ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  // (in case the browser still writes to its profile, in tmp: retried, a leftover temporary folder only warns, the
  // index is written)
  try {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  } catch (error) {
    console.warn(`search index: couldn't remove ${tmp} (${error.code})`);
  }
  // timers (a page's timeout) don't keep it waiting
  process.exit();
}
