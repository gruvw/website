// Each heading switches just its own text and list items. "+N more" reveals whole entries in place.
const resume = document.querySelector(".resume");
const detailed = resume.querySelector("#detailed");
const disclosures = [...resume.querySelectorAll(".resume-toggle")].map(button => {
  const group = button.closest(".resume-entry, .resume-section");
  const more = button.classList.contains("resume-more");
  const parts = [...group.querySelectorAll(more
    ? ":scope > .resume-entries > .resume-extra"
    : ":scope > :is(.resume-short, .resume-extra), :scope > ul > .resume-extra")];
  return { button, parts, more };
});

// Measure before and after the change, like the projects filter. Only heights change here, so
// animating them carries the rest of the page (including the footer) along, without scaling text.
function measurePart(part) {
  const style = getComputedStyle(part);
  if (style.display === "none") return { height: "0px", marginTop: "0px", opacity: 0, display: "none" };
  return {
    height: part.getBoundingClientRect().height + "px",
    marginTop: style.marginTop,
    opacity: style.opacity,
    display: style.display,
  };
}

function setDetails(controls, isExpanded, instant = false) {
  const parts = controls.flatMap(control => control.parts);
  const animate = !instant && !reducedMotion.matches && !document.documentElement.classList.contains("resizing");
  const before = animate && parts.map(measurePart);

  parts.forEach(part => part.getAnimations().forEach(animation => animation.cancel()));
  controls.forEach(control => {
    const expanded = isExpanded(control);
    control.button.setAttribute("aria-expanded", expanded);
    control.parts.forEach(part => part.classList.toggle("expanded", expanded));
  });
  if (!animate) return;

  const after = parts.map(measurePart);
  const timing = animationTiming();
  parts.forEach((part, i) => {
    const from = before[i];
    const to = after[i];
    if (from.height === to.height && from.opacity === to.opacity) return;

    // Keep a closing block visible only during the animation. The real layout is already set.
    const display = to.display === "none" ? from.display : to.display;
    part.animate([from, to].map(frame => ({ ...frame, display, overflow: "clip" })), timing);
  });
}

disclosures.forEach(control => {
  // In Compact, "Show less" also closes notes inside the entries it hides.
  const nested = control.more
    ? disclosures.filter(other => control.parts.some(entry => entry.contains(other.button)))
    : [];

  control.button.addEventListener("click", () => {
    const open = control.button.getAttribute("aria-expanded") !== "true";
    const changes = open || detailed.checked ? [control] : [control, ...nested];
    setDetails(changes, () => open);
  });
});

// Clicking the current view again also clears any individual changes.
const views = [...resume.querySelectorAll(".resume-views input")];
const showView = instant => setDetails(disclosures, control => detailed.checked && !control.more, instant);
views.forEach(input => input.addEventListener("click", () => showView()));

// The chosen view is remembered (across reloads and visits, in this browser) and shown before the page is first drawn
// (this script runs from the <head> with blocking="render"): no animation, nothing moves.
const VIEW_STORAGE_KEY = "resume-view";
try {
  const saved = views.find(input => input.value === localStorage.getItem(VIEW_STORAGE_KEY));
  if (saved && !saved.checked) {
    saved.checked = true;
    showView(true);
  }
} catch {}
views.forEach(input => input.addEventListener("change", () => {
  try {
    localStorage.setItem(VIEW_STORAGE_KEY, input.value);
  } catch {}
}));

// Print the selected state even if the print dialog opens halfway through a change.
function finishResumeAnimations() {
  resume.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
}

window.addEventListener("beforeprint", finishResumeAnimations);
window.addEventListener("resize", finishResumeAnimations);
reducedMotion.addEventListener("change", finishResumeAnimations);

// Measure without markers, using the chosen paper width. If one entry needs a second
// line, mark every entry in that section so their beginnings are easy to scan.
window.matchMedia("print").addEventListener("change", ({ matches }) => {
  const lists = [...resume.querySelectorAll(".resume-entries:has(.resume-date)")];
  const multiline = lists.map(list => {
    if (!matches) return false;
    const line = Math.ceil(parseFloat(getComputedStyle(list.querySelector("h3")).lineHeight));
    return [...list.children].some(entry => entry.offsetHeight > line);
  });
  lists.forEach((list, i) => list.classList.toggle("multiline", multiline[i]));
});
