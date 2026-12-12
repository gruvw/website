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
// the new styles are computed once without transitions (`no-transitions`, see _global.scss), before the browser
// renders the new size
window.addEventListener("resize", () => {
  document.documentElement.classList.add("no-transitions");
  document.body.offsetWidth; // computes the styles now
  document.documentElement.classList.remove("no-transitions");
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

// current age (age shortcode), the build time value gets outdated between deploys
document.querySelectorAll("[data-birth-date]").forEach(element => {
  const [year, month] = element.dataset.birthDate.split("-").map(Number);
  const today = new Date();
  element.textContent = today.getFullYear() - year - (today.getMonth() + 1 < month ? 1 : 0);
});
