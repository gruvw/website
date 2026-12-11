// external links in new tab
document.querySelectorAll("a[href]").forEach(link => {
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
});

// images show their alt text as a hover tooltip, unless they already have a title (decorative images have an empty alt)
document.querySelectorAll("img[alt]:not([alt='']):not([title])").forEach(image => {
  image.title = image.alt;
});
