// search page (templates/pages/search.html): results as you type, from the index of the text visitors see on each page
// (search.json, built by src/search/generate.mjs with searchIndexEntry in js/base.js)
// - matches inside words ("speed" finds "pagespeed", one-letter words only as whole words, the last of several also as
//   a word start: maybe still being typed), ignoring case and accents
//   ("ecole" finds "École", see prepare in js/base.js)
// - a result is one place of a page containing all the words: its title, a heading or a block of text; everything
//   comes from the first occurrence of each word there: the ranking, the words in bold and the text highlighted on
//   the page
// - a page containing all the words only spread over several places is a result too, after all the others: its place
//   with the most of them (only those in bold and highlighted)
// - ranked by that place, the cleanest first: the words as typed, whole words before word starts before inside words,
//   the title before headings before text; how often the words appear on the page only breaks ties
// - each result shows its label (e.g. "Project") and the place (a title match: the page's first sentence), and links
//   to the page scrolled to the place, highlighted (`#highlight=...&n=...`, see showSearchMatch in js/base.js)
// - the query is in the URL (?q=): back button and shared links show the same results

const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
// (not named `status`: that's a property of the window)
const statusLine = document.getElementById("search-status");
const results = document.getElementById("search-results");

// characters of an excerpt before the first match, and in all (cut at the nearest spaces)
const EXCERPT_BEFORE = 60;
const EXCERPT_LENGTH = 180;
// matches further apart than the excerpt's length: characters around each one, "…" between them
const PART_CONTEXT = 40;
// blocks at least this long are sentences (shorter ones: tags, labels, dates)
const MIN_SENTENCE_LENGTH = 40;
// how much a match counts depending on where it is
const TITLE_WEIGHT = 3;
const HEADING_WEIGHT = 2;
const TEXT_WEIGHT = 1;
// bonus for the words found as typed (several words, side by side in that order)
const PHRASE_BONUS = 5;
// occurrences on the page counted to break ties (long articles mentioning a word often don't win everything)
const MAX_COUNTED = 10;

const isWordChar = char => char !== undefined && /[\p{L}\p{N}]/u.test(char);

// how well a term matches at a position: inside a word 1, at its start 2, the whole word 3
function matchQuality(normalized, at, length) {
  if (isWordChar(normalized[at - 1])) return 1;
  return isWordChar(normalized[at + length]) ? 2 : 3;
}

// a query's terms: its words, each with the lowest match quality it accepts (see matchQuality): also inside words
// ("speed" in "pagespeed"), except one-letter words: whole words only ("a" is inside nearly every word), or also word
// starts for the last of several words, maybe still being typed ("some r" finds "some research", "c" alone only "C")
function queryTerms(phrase) {
  const words = [...new Set(phrase.split(" "))];
  return words.map((text, i) => {
    const typing = words.length > 1 && i === words.length - 1;
    return { text, minQuality: text.length > 1 ? 1 : typing ? 2 : 3 };
  });
}

// where a term is in a normalized text, from a position (-1: nowhere)
function findTerm(normalized, { text, minQuality }, from = 0) {
  for (let at = normalized.indexOf(text, from); at !== -1; at = normalized.indexOf(text, at + 1)) {
    if (matchQuality(normalized, at, text.length) >= minQuality) return at;
  }
  return -1;
}

// a place's match: the first occurrence of each term it contains ([start, end) in the normalized text, sorted)
function matchPlace(normalized, terms) {
  const found = [];
  for (const term of terms) {
    const at = findTerm(normalized, term);
    if (at !== -1) found.push([at, at + term.text.length]);
  }
  return found.sort((a, b) => a[0] - b[0]);
}

// how well a place's match is: each term's quality, plus the words as typed
function matchScore(normalized, found, phrase) {
  const score = found.reduce((total, [start, end]) => total + matchQuality(normalized, start, end - start), 0);
  const asTyped = found.length > 1 && normalized.slice(found[0][0], found.at(-1)[1]) === phrase;
  return score + (asTyped ? PHRASE_BONUS : 0);
}

// occurrences of a term in a text (up to a maximum)
function countTerm(normalized, term, max) {
  let total = 0;
  for (let at = findTerm(normalized, term); at !== -1 && total < max; at = findTerm(normalized, term, at + 1)) total++;
  return total;
}

// occurrences of a text (any, like showSearchMatch in js/base.js finds them) starting before a position
function countBefore(normalized, text, end = normalized.length) {
  let total = 0;
  for (let at = normalized.indexOf(text); at !== -1 && at < end; at = normalized.indexOf(text, at + 1)) total++;
  return total;
}

// a part [from, to) of a text around [start, end), with up to some characters before and after, cut at spaces (whole
// words, unless the match itself is in the way)
function around(text, start, end, before, after) {
  let from = Math.max(0, start - before);
  let to = Math.min(text.length, end + after);
  const nextSpace = text.indexOf(" ", from);
  if (from > 0 && nextSpace !== -1 && nextSpace < start) from = nextSpace + 1;
  const previousSpace = text.lastIndexOf(" ", to);
  if (to < text.length && previousSpace >= end) to = previousSpace;
  return [from, to];
}

// the beginning of a text, cut at a space and followed by "…" when longer than a length
function truncate(text, length) {
  if (text.length <= length) return text;
  const space = text.lastIndexOf(" ", length);
  return text.slice(0, space > 0 ? space : length) + "…";
}

// a match's occurrences as merged [start, end) ranges in the original text
function originalRanges(prepared, found) {
  const merged = [];
  for (const [start, end] of found) {
    const range = [prepared.positions[start], prepared.positions[end]];
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push(range);
  }
  return merged;
}

// appends the text between from and to, the ranges in bold
function appendHighlighted(element, text, ranges, from = 0, to = text.length) {
  let at = from;
  for (const [start, end] of ranges) {
    element.append(text.slice(at, start));
    const strong = document.createElement("strong");
    strong.textContent = text.slice(start, end);
    element.append(strong);
    at = end;
  }
  element.append(text.slice(at, to));
}

// the index, prepared (null until loaded), and whether it couldn't be loaded
let pages = null;
let failed = false;

function search(query) {
  const phrase = prepare(query).normalized.trim();
  const terms = queryTerms(phrase);
  const matches = [];
  for (const page of pages) {
    // the best place: the one with the most terms (all of them, unless they're spread over the page), the highest
    // scored, the first one on equality but a sentence before a few words (e.g. a tag: less context)
    let best = null;
    // the terms found anywhere on the page
    const seen = new Set();
    for (const place of [page.title, ...page.blocks]) {
      const found = matchPlace(place.normalized, terms);
      if (!found.length) continue;
      found.forEach(([start, end]) => seen.add(place.normalized.slice(start, end)));
      const weight = place === page.title ? TITLE_WEIGHT : place.heading ? HEADING_WEIGHT : TEXT_WEIGHT;
      const score = weight * matchScore(place.normalized, found, phrase);
      const sentence = place.text.length >= MIN_SENTENCE_LENGTH;
      const more = found.length - (best?.found.length ?? 0);
      const better = score > best?.score || (score === best?.score && sentence && !best.sentence);
      if (!best || more > 0 || (more === 0 && better)) {
        best = { place, found, score, sentence };
      }
    }
    if (seen.size < terms.length) continue;
    const occurrences = terms.reduce((total, term) => total + Math.min(MAX_COUNTED,
      page.blocks.reduce((sum, block) => sum + countTerm(block.normalized, term, MAX_COUNTED), 0)), 0);
    const spread = best.found.length < terms.length;
    matches.push({ page, ...best, spread, score: best.score + occurrences / (MAX_COUNTED * terms.length + 1) });
  }
  // the words in one place before the words spread over a page, then the most relevant first, otherwise in the
  // index's order
  matches.sort((a, b) => a.spread - b.spread || b.score - a.score);
  return matches;
}

function showResult({ page, place, found }) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = page.url;
  const inTitle = place === page.title;
  appendHighlighted(link, page.title.text, inTitle ? originalRanges(page.title, found) : []);
  item.append(link);
  if (page.label) {
    const label = document.createElement("span");
    label.className = "meta search-label";
    label.textContent = page.label;
    item.append(label);
  }
  const excerpt = document.createElement("p");
  item.append(excerpt);

  // the page opens at the place's matches, highlighted from the first to the last (e.g. "asp pi": "aspberry pi"), sent
  // as that text (normalized) and which occurrence of it it is in the page's searched text (the title, then the blocks
  // in order): `#highlight=aspberry+pi&n=2` (see showSearchMatch in js/base.js)
  const [start, end] = [found[0][0], Math.max(...found.map(([, end]) => end))];
  const highlight = place.normalized.slice(start, end);
  const places = [page.title, ...page.blocks];
  let occurrence = countBefore(place.normalized, highlight, start);
  for (const previous of places.slice(0, places.indexOf(place))) {
    occurrence += countBefore(previous.normalized, highlight);
  }
  link.hash = new URLSearchParams({ highlight, n: occurrence }).toString();

  // a title match: the page's first sentence (no bold: the match is in the title)
  if (inTitle) {
    const sentence = page.blocks.find(block => block.text.length >= MIN_SENTENCE_LENGTH) ?? page.blocks[0];
    excerpt.append(truncate(sentence.text, EXCERPT_LENGTH));
    return item;
  }

  // the place around its matches (all of them, in bold): one part when they fit in the excerpt's length, else a short
  // part around each match, "…" between them
  const { text } = place;
  const ranges = originalRanges(place, found);
  const [matchStart, matchEnd] = [ranges[0][0], ranges.at(-1)[1]];
  let parts;
  if (matchEnd - matchStart <= EXCERPT_LENGTH) {
    const before = Math.min(EXCERPT_BEFORE, EXCERPT_LENGTH - (matchEnd - matchStart));
    const after = EXCERPT_LENGTH - (matchEnd - Math.max(0, matchStart - before));
    parts = [around(text, matchStart, matchEnd, before, after)];
  } else {
    parts = [];
    for (const [start, end] of ranges) {
      const part = around(text, start, end, PART_CONTEXT, PART_CONTEXT);
      if (parts.length && part[0] <= parts.at(-1)[1]) parts.at(-1)[1] = part[1];
      else parts.push(part);
    }
  }
  parts.forEach(([from, to], i) => {
    if (from > 0) excerpt.append(i ? " … " : "…");
    appendHighlighted(excerpt, text, ranges.filter(([start]) => start >= from && start < to), from, to);
  });
  const shown = parts.reduce((total, [from, to]) => total + to - from, 0);
  if (parts.at(-1)[1] < text.length) excerpt.append("…");
  // a heading alone says little: the beginning of what follows it too, on its own line (no bold: not the match)
  const next = page.blocks[page.blocks.indexOf(place) + 1];
  if (place.heading && next) {
    excerpt.append(document.createElement("br"), truncate(next.text, Math.max(0, EXCERPT_LENGTH - shown)));
  }
  return item;
}

function update() {
  const query = input.value;
  const url = new URL(window.location.href);
  if (query) url.searchParams.set("q", query);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);

  results.replaceChildren();
  // the words searched, without quotes (a phrase typed as is already ranks first); a single letter works too
  // (one-letter words: see queryTerms)
  const words = query.replace(/["“”„«»]/g, " ").trim();
  if (!words) {
    statusLine.textContent = "";
    return;
  }
  if (!pages) {
    statusLine.textContent = failed ? "The search isn't available right now." : "Loading…";
    return;
  }
  const matches = search(words);
  statusLine.textContent = matches.length === 0 ? `No results for “${query.trim()}”.`
    : `${matches.length} result${matches.length === 1 ? "" : "s"}`;
  results.append(...matches.map(showResult));
}

// Enter opens the first result
form.addEventListener("submit", event => {
  event.preventDefault();
  results.querySelector("a")?.click();
});
input.addEventListener("input", update);

input.value = new URLSearchParams(window.location.search).get("q") ?? "";
update();

fetch(form.dataset.index)
  .then(response => {
    if (!response.ok) throw new Error(response.statusText);
    return response.json();
  })
  .then(index => {
    pages = index.map(page => {
      const headings = new Set(page.headings);
      return {
        url: new URL(page.path, form.dataset.root).href,
        label: page.label,
        title: prepare(page.title),
        blocks: page.blocks.map((text, i) => ({ ...prepare(text), heading: headings.has(i) })),
      };
    });
    update();
  })
  .catch(() => {
    failed = true;
    update();
  });
