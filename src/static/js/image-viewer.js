// full screen image viewer
// images inside an element with the data-image-viewer attribute open full screen when clicked (images inside links keep their link)
// click on the image to zoom in and out (scroll to move around), previous / next image with the arrow buttons or keys,
// close with the button, escape or a click outside the image
// the dialog element handles escape, focus and keeps the rest of the page inert
const VIEWER_ZOOM = 2; // zoomed size: the image's full resolution, at least this times its size fitted to the screen

const viewableImages = [...document.querySelectorAll("[data-image-viewer] img:not(a img)")];

if (viewableImages.length > 0) {
  const viewer = document.createElement("dialog");
  viewer.className = "image-viewer";
  // the dialog itself gets the focus when opened (not the close button, that would show its focus ring right away)
  viewer.autofocus = true;
  viewer.innerHTML = `
    <form method="dialog"><button class="image-viewer-button image-viewer-close" aria-label="Close"></button></form>
    <button type="button" class="image-viewer-button image-viewer-previous" aria-label="Previous image"></button>
    <button type="button" class="image-viewer-button image-viewer-next" aria-label="Next image"></button>
    <img alt="">
  `;
  document.body.append(viewer);
  const viewerImage = viewer.querySelector("img");
  const previousButton = viewer.querySelector(".image-viewer-previous");
  const nextButton = viewer.querySelector(".image-viewer-next");
  let currentIndex = 0;

  // no navigation for a single image
  previousButton.hidden = nextButton.hidden = viewableImages.length === 1;

  function zoomIn(event) {
    const fitted = viewerImage.getBoundingClientRect();
    // the clicked point (relative to the image) stays under the pointer after zooming
    const x = (event.clientX - fitted.left) / fitted.width;
    const y = (event.clientY - fitted.top) / fitted.height;

    viewer.classList.add("zoomed");
    viewerImage.style.width = Math.max(viewerImage.naturalWidth, fitted.width * VIEWER_ZOOM) + "px";

    const zoomed = viewerImage.getBoundingClientRect();
    viewer.scrollLeft += zoomed.left + x * zoomed.width - event.clientX;
    viewer.scrollTop += zoomed.top + y * zoomed.height - event.clientY;
  }

  function zoomOut() {
    viewer.classList.remove("zoomed");
    viewerImage.style.width = "";
  }

  function show(index) {
    zoomOut();
    currentIndex = index;
    const image = viewableImages[index];
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt;
    previousButton.disabled = index === 0;
    nextButton.disabled = index === viewableImages.length - 1;
  }

  // previous / next: cross-fade, a copy of the current image fades out on top of the new one fading in
  // (same speed and easing as the other animations, see --animation-speed in _global.scss)
  const rootStyle = getComputedStyle(document.documentElement);
  const speed = rootStyle.getPropertyValue("--animation-speed").trim();
  const fade = {
    duration: speed.endsWith("ms") ? parseFloat(speed) : parseFloat(speed) * 1000,
    easing: rootStyle.getPropertyValue("--animation-type").trim(),
  };

  function navigate(index) {
    if (index < 0 || index >= viewableImages.length) return;

    zoomOut();
    const bounds = viewerImage.getBoundingClientRect();
    const previousImage = viewerImage.cloneNode();
    previousImage.classList.add("image-viewer-previous-image");
    Object.assign(previousImage.style, {
      left: bounds.left + "px", top: bounds.top + "px", width: bounds.width + "px", height: bounds.height + "px",
    });
    viewer.append(previousImage);
    previousImage.animate([{ opacity: 1 }, { opacity: 0 }], fade).finished.then(() => previousImage.remove());

    // (the images are already loaded in the page)
    show(index);
    viewerImage.animate([{ opacity: 0 }, { opacity: 1 }], fade);
  }

  viewerImage.addEventListener("click", event => {
    viewer.classList.contains("zoomed") ? zoomOut() : zoomIn(event);
  });

  previousButton.addEventListener("click", () => navigate(currentIndex - 1));
  nextButton.addEventListener("click", () => navigate(currentIndex + 1));

  // on the document: a button that just got disabled loses the focus, the keys must keep working
  document.addEventListener("keydown", event => {
    if (!viewer.open) return;
    if (event.key === "ArrowLeft") navigate(currentIndex - 1);
    if (event.key === "ArrowRight") navigate(currentIndex + 1);
  });

  // click outside the image (on the dialog itself)
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener("close", zoomOut);

  viewableImages.forEach((image, index) => {
    image.classList.add("viewable");
    image.addEventListener("click", () => {
      show(index);
      viewer.showModal();
    });
  });
}
