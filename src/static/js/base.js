// shared helpers for the pages' scripts (loaded before them)

// timing of the animations done in JS (Web Animations API): the same as the CSS ones (--animation-speed and
// --animation-type in _global.scss)
function animationTiming() {
  const style = getComputedStyle(document.documentElement);
  const speed = style.getPropertyValue("--animation-speed").trim();
  return {
    duration: speed.endsWith("ms") ? parseFloat(speed) : parseFloat(speed) * 1000,
    easing: style.getPropertyValue("--animation-type").trim(),
  };
}

// visitors who asked for reduced motion: no moving animations
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// resizing the window never animates: transitions are for interactions, but styles changing at a breakpoint would run
// them too (e.g. the navigation bar becoming the closed menu played the menu's closing fade)
// no animations (`resizing`, see _global.scss) during the whole resize and a moment after it (changes made later by
// scripts reacting to the new size, browsers computing the new styles before firing the event)
// the class only changes at the start and the end of a resize (each change restyles the whole page)
let resizeEnd = null;
window.addEventListener("resize", () => {
  document.documentElement.classList.add("resizing");
  clearTimeout(resizeEnd);
  resizeEnd = setTimeout(() => document.documentElement.classList.remove("resizing"), animationTiming().duration);
});

// external links in new tab (web pages only, not mailto: etc.)
document.querySelectorAll("a[href]").forEach(link => {
  const url = new URL(link.href, window.location.href);
  if (url.protocol.startsWith("http") && url.origin !== window.location.origin) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
});

// images show their alt text as a hover tooltip, unless they already have a title (decorative images have an empty alt)
document.querySelectorAll("img[alt]:not([alt='']):not([title])").forEach(image => {
  image.title = image.alt;
});

// "/" opens the search page (header's search link), on the search page it goes back to the search field
// not while typing in a field or with a modifier key (browser and system shortcuts)
document.addEventListener("keydown", event => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.focus();
    searchInput.select();
  } else {
    window.location.href = document.getElementById("search-link").href;
  }
});

// a text ready to be searched (js/search.js, showSearchMatch below): lowercase, without accents and with single spaces
// (`normalized`, "École  Polytechnique" becomes "ecole polytechnique"), with the position in the original text of each
// of its characters (removing accents and spaces changes them), plus the text's end
function prepare(text) {
  let normalized = "";
  const positions = [];
  let offset = 0;
  for (const char of text) {
    let simple = char < "\u0080" ? char.toLowerCase() : char.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    if (/\s/.test(char)) simple = normalized.endsWith(" ") ? "" : " ";
    normalized += simple;
    for (let i = 0; i < simple.length; i++) positions.push(offset);
    offset += char.length;
  }
  positions.push(offset);
  return { text, normalized, positions };
}

// the search's text rules: what a page's searched text is, used both to build the index (src/search/generate.mjs runs
// searchIndexEntry on each built page in a headless browser) and to find a result's match on its page
// (showSearchMatch): one copy, so they always agree
// left out with everything inside them: what isn't content (controls, scripts, icons), what's hidden from screen
// readers, parts of templates marked data-search-skip (repeated text: project cards, table of contents, ...)
const SEARCH_SKIPPED = "button, noscript, script, select, style, svg, template, textarea, [data-search-skip], "
  + "[aria-hidden='true']";
// elements whose text is a block of its own (paragraphs, list items, headings, ...), a <br> also starts a new block
const SEARCH_BLOCKS = "address, article, aside, blockquote, dd, details, div, dl, dt, figcaption, figure, footer, "
  + "h1, h2, h3, h4, h5, h6, header, li, main, nav, ol, p, pre, section, summary, table, td, th, tr, ul";

// a page's searched text (null: left out with <main data-search-skip>): its title (its first h1, else its first block)
// and its other blocks of <main> in order, each with its text and its text nodes (where each one starts in the text:
// to highlight)
// in a block, elements side by side (laid out apart by the styles, without a space in the HTML) get a space between
// them ("Lausanne, CH" + "epfl.ch"), not inside punctuation ("a <a>link</a>.") nor inside code (its text is exact:
// syntax highlighting splits words)
function searchText() {
  const main = document.querySelector("main");
  if (!main || main.hasAttribute("data-search-skip")) return null;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node => {
    if (node.nodeType === Node.TEXT_NODE || node.localName === "br") return NodeFilter.FILTER_ACCEPT;
    return node.matches(SEARCH_SKIPPED) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
  });
  const codeOf = node => node.parentElement.closest("pre") ?? node.parentElement.closest("code");
  const blocks = [];
  let block = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.localName === "br") {
      block = null;
      continue;
    }
    const element = node.parentElement.closest(SEARCH_BLOCKS);
    if (block?.element !== element) {
      block = { element, text: "", nodes: [] };
      blocks.push(block);
    } else {
      const code = codeOf(node);
      const sameCode = code && code === codeOf(block.nodes.at(-1).node);
      if (!sameCode && /[^\s([]$/.test(block.text) && /^[^\s.,;:!?)\]]/.test(node.data)) block.text += " ";
    }
    block.nodes.push({ node, start: block.text.length });
    block.text += node.data;
  }
  const filled = blocks.filter(({ text }) => text.trim());
  const title = filled.find(({ element }) => element.localName === "h1") ?? filled[0];
  return { title, label: main.dataset.searchLabel, blocks: filled.filter(other => other !== title) };
}

// a page's entry in the search index (see src/search/generate.mjs): title, label, blocks with single spaces and which
// of them are headings (their positions: a paragraph with a heading's text isn't one) (null: left out, or no text)
function searchIndexEntry() {
  const page = searchText();
  if (!page?.blocks.length) return null;
  const single = text => text.replace(/\s+/g, " ").trim();
  const blocks = page.blocks.map(block => single(block.text));
  const headings = page.blocks.flatMap(({ element }, i) => /^h[2-6]$/.test(element.localName) ? [i] : []);
  return { title: single(page.title.text), label: page.label, headings, blocks };
}

// how long a match opened from the search results stays highlighted (ms), unless the visitor clicks before
const SEARCH_HIGHLIGHT_DURATION = 8000;

// a page opened from a search result (`#highlight=<text>&n=<occurrence>`, see js/search.js): scrolls to the text
// matched in the result's excerpt and highlights it (::highlight(search) in _global.scss), then removes the hash from
// the URL
// the text (normalized, see prepare) is its n-th occurrence (from 0) in the page's searched text, counted block by
// block from the title like js/search.js does in the index
function showSearchMatch() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const highlight = params.get("highlight");
  if (!highlight) return;
  history.replaceState(null, "", window.location.pathname + window.location.search);

  let n = Number(params.get("n"));
  let found = null;
  const page = searchText();
  for (const block of page?.title ? [page.title, ...page.blocks] : []) {
    const { normalized, positions } = prepare(block.text);
    for (let at = normalized.indexOf(highlight); at !== -1; at = normalized.indexOf(highlight, at + 1)) {
      if (n-- === 0) {
        found = { block, start: positions[at], end: positions[at + highlight.length] };
        break;
      }
    }
    if (found) break;
  }
  if (!found) return;
  // a position in the block's text as a position in its text node (the end: in the node it ends in)
  const locate = (position, isEnd) => {
    const { node, start } = found.block.nodes.findLast(({ start }) => (isEnd ? start < position : start <= position));
    return [node, Math.min(position - start, node.length)];
  };
  const range = document.createRange();
  range.setStart(...locate(found.start));
  range.setEnd(...locate(found.end, true));

  // a hidden match (e.g. the resume's Detailed text in Compact view): no highlight, the nearest element shown instead
  let target = range.startContainer.parentElement;
  while (target && !target.checkVisibility()) target = target.parentElement;
  if (target === range.startContainer.parentElement && CSS.highlights) {
    target = range;
    CSS.highlights.set("search", new Highlight(range));
    // it fades out after a while, or at the next click (like the browser's find in page)
    let timer = null;
    const fadeOut = () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", fadeOut);
      const remove = () => CSS.highlights.delete("search");
      if (reducedMotion.matches) return remove();
      document.documentElement
        .animate([{ "--search-highlight": "100%" }, { "--search-highlight": "0%" }], animationTiming())
        .finished.then(remove);
    };
    timer = setTimeout(fadeOut, SEARCH_HIGHLIGHT_DURATION);
    document.addEventListener("pointerdown", fadeOut);
  }

  // in the middle of the window, at once (on load, not an interaction), again once the images are loaded (those without
  // a size push it down)
  const scroll = () => {
    const rect = target.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2, behavior: "instant" });
  };
  scroll();
  window.addEventListener("load", scroll, { once: true });
}

// after the pages' scripts (they may change the page, e.g. the resume's view)
document.addEventListener("DOMContentLoaded", showSearchMatch);

// current age (age shortcode), the build time value gets outdated between deploys
document.querySelectorAll("[data-birth-date]").forEach(element => {
  const [year, month] = element.dataset.birthDate.split("-").map(Number);
  const today = new Date();
  element.textContent = today.getFullYear() - year - (today.getMonth() + 1 < month ? 1 : 0);
});
