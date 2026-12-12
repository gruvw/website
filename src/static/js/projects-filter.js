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

// animated changes (filter clicks, "+N more"): view transitions, the browser animates each named element (cards,
// filter tags) from its old place to its new one, appearing and disappearing ones fade in and out (see projects.scss)
// instant without view transitions support, for visitors who asked for reduced motion, and on page load and resize
// the elements are named only during these animations: other view transitions (page changes, theme switch)
// must not animate them on their own
// also named: the elements that move because of the change, so they slide instead of cross-fading (navigation links
// when the scrollbar appears or disappears, the archived title and the footer when the list gets longer or shorter)
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function animate(change) {
  if (!document.startViewTransition || reducedMotion.matches) return change();

  const elements = [
    ...projectCards,
    ...document.querySelectorAll("#tag-filter .tag, .tag-more, #menu, #archived > h2, body > footer"),
  ];
  const setNames = named => elements.forEach((element, i) => element.style.viewTransitionName = named ? `filter-${i}` : "");
  setNames(true);
  document.startViewTransition(change).finished.finally(() => setNames(false));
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
