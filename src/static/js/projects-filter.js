// filter project cards by tags
// a card is shown when it matches any selected topic and any selected tech
// the selection is kept in the URL (eg ?topics=Music&tech=Rust,C) so it survives going back
const selectedTags = { topic: new Set(), tech: new Set() };
const URL_PARAMS = { topic: "topics", tech: "tech" };
const URL_SEPARATOR = ",";

const tagButtons = document.querySelectorAll("button.tag");
const projectCards = document.querySelectorAll(".project-card");
const archivedSection = document.getElementById("archived");
const noMatch = document.getElementById("no-match");

// animated changes (filter clicks, "+N more"): the elements themselves are animated (Web Animations API): their place
// is measured before and after the change, then each one moves from its old place to its new one ("FLIP")
// cards that appear fade in and grow, the ones that disappear shrink and fade out (a copy stays at their old place
// for the time of the animation), filter tags slide in and out from the left
// also animated: the elements moved by the change (archived title and footer when the list gets longer or shorter),
// nothing else moves (the scrollbar appearing or disappearing doesn't change the page's width, see _global.scss)
// instant for visitors who asked for reduced motion, and on page load and resize
// (view transitions were used before: in Chromium, their snapshots sometimes flashed white for a frame)
const CARD_APPEAR = { opacity: 0, scale: 0.96 };
const TAG_APPEAR = { opacity: 0, translate: "calc(-1 * var(--space-s)) 0" };
const ANIMATION_ID = "filter";

const animatedElements = () =>
  [...projectCards, ...document.querySelectorAll("#tag-filter .tag, .tag-more, #archived > h2, body > footer")];
const isShown = element => element.getClientRects().length > 0;

// how an element looks when it starts to appear (or ends disappearing)
function appearing(element) {
  if (element.classList.contains("project-card")) return CARD_APPEAR;
  if (element.matches("#tag-filter .tag, .tag-more")) return TAG_APPEAR;
  return { opacity: 0 };
}

function animate(change) {
  if (reducedMotion.matches) return change();

  // where the shown elements are, including the running animations (a quick next click continues from there)
  const elements = animatedElements();
  const before = new Map(elements.filter(isShown).map(element => [element, element.getBoundingClientRect()]));
  elements.forEach(element => element.getAnimations().filter(a => a.id === ANIMATION_ID).forEach(a => a.cancel()));

  change();

  const timing = { ...animationTiming(), id: ANIMATION_ID };
  for (const element of elements) {
    const old = before.get(element);
    if (old && isShown(element)) {
      const now = element.getBoundingClientRect();
      const [x, y] = [old.left - now.left, old.top - now.top];
      if (x || y) element.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], timing);
    } else if (isShown(element)) {
      element.animate([appearing(element), { opacity: 1, scale: 1, translate: "0 0" }], timing);
    } else if (old) {
      disappear(element, old, timing);
    }
  }
}

// a hidden element disappears through a copy at its old place (inert, removed at the end)
// placed at the start of the page: drawn below the real cards and tags (stacked in page order), the elements that stay
// cover the ones leaving (the header stays above everything)
function disappear(element, place, timing) {
  const copy = element.cloneNode(true);
  copy.hidden = false;
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, {
    position: "absolute",
    left: place.left + window.scrollX + "px",
    top: place.top + window.scrollY + "px",
    width: place.width + "px",
    height: place.height + "px",
    margin: "0",
  });
  document.body.prepend(copy);
  copy.animate([{ opacity: 1, scale: 1, translate: "0 0" }, appearing(element)], timing).finished.finally(() => copy.remove());
}

function cardMatches(card) {
  return Object.entries(selectedTags).every(([kind, tags]) => {
    if (tags.size === 0) return true;
    const cardTags = card.dataset[kind].split("|");
    return cardTags.some(tag => tags.has(tag));
  });
}

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  const existingTags = new Set([...tagButtons].map(button => button.dataset.tag));

  for (const [kind, param] of Object.entries(URL_PARAMS)) {
    const tags = params.get(param)?.split(URL_SEPARATOR) ?? [];
    tags.filter(tag => existingTags.has(tag)).forEach(tag => selectedTags[kind].add(tag));
  }
}

function writeUrl() {
  // built by hand, URLSearchParams would encode the separator
  const query = Object.entries(URL_PARAMS)
    .filter(([kind]) => selectedTags[kind].size > 0)
    .map(([kind, param]) => param + "=" + [...selectedTags[kind]].map(encodeURIComponent).join(URL_SEPARATOR))
    .join("&");
  // replace (not push) so that the back button leaves the page instead of undoing clicks
  history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
}

function updateFilter() {
  const filtering = Object.values(selectedTags).some(tags => tags.size > 0);
  document.body.classList.toggle("filtering", filtering);

  tagButtons.forEach(button => {
    const pressed = selectedTags[button.dataset.kind].has(button.dataset.tag);
    button.setAttribute("aria-pressed", pressed);
  });

  projectCards.forEach(card => card.hidden = !cardMatches(card));

  if (archivedSection) {
    archivedSection.hidden = !archivedSection.querySelector(".project-card:not([hidden])");
  }
  noMatch.hidden = Boolean(document.querySelector(".project-card:not([hidden])"));

  // a selected tag could be hidden in a collapsed row
  tagRows.forEach(row => row.showSelected());
}

// filter rows at the top: only the tags that fit on one line (the most used, see projects.html),
// the others behind a "+N more" button, a row opens when one of its hidden tags gets selected
// without JS: all the tags are shown
// the rows stay on one line until laid out here (see projects.scss): wrapping again, to measure what fits
document.getElementById("tag-filter").classList.add("laid-out");
const tagRows = [...document.querySelectorAll("#tag-filter .tags")].map(row => {
  const tags = [...row.querySelectorAll("button.tag")];
  const more = document.createElement("button");
  more.type = "button";
  more.className = "tag-more";
  row.append(more);

  let expanded = false;
  more.addEventListener("click", () => animate(() => {
    expanded = !expanded;
    layout();
  }));

  const isLower = element => element.offsetTop > tags[0].offsetTop;
  function layout() {
    tags.forEach(tag => tag.hidden = false);
    more.hidden = true;
    // everything fits on one line
    if (!isLower(tags.at(-1))) return;

    more.hidden = false;
    more.setAttribute("aria-expanded", expanded);
    more.textContent = "Show less";
    if (expanded) return;

    // hide the last tags until the button fits on the first line with the others
    let hidden = 0;
    do {
      tags[tags.length - 1 - hidden].hidden = true;
      hidden++;
      more.textContent = `+${hidden} more`;
    } while (isLower(more) && hidden < tags.length - 1);
  }

  // after the selection or the width changed: open the row if a selected tag is hidden
  function showSelected() {
    layout();
    if (tags.some(tag => tag.hidden && tag.getAttribute("aria-pressed") === "true")) {
      expanded = true;
      layout();
    }
  }

  return { showSelected };
});

// the number of tags fitting on one line depends on the width
let filterWidth = null;
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width === filterWidth) return;
  filterWidth = entry.contentRect.width;
  tagRows.forEach(row => row.showSelected());
}).observe(document.getElementById("tag-filter"));

// tags at the top and on the cards both toggle the filter
tagButtons.forEach(button => {
  button.addEventListener("click", () => animate(() => {
    const tags = selectedTags[button.dataset.kind];
    const tag = button.dataset.tag;
    tags.has(tag) ? tags.delete(tag) : tags.add(tag);
    writeUrl();
    updateFilter();
  }));
});

readUrl();
updateFilter();
