// full screen image viewer
// images inside an element with the data-image-viewer attribute open full screen when clicked (images inside links keep their link)
// click on the image to zoom in (two levels, the next click zooms back out, scroll to move around), previous / next
// image with the arrow buttons or keys, close with the button, escape or a click outside the image
// the dialog element handles escape, focus and keeps the rest of the page inert
const VIEWER_ZOOMS = [2, 4]; // zoom levels: times the image's size fitted to the screen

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

  let zoomLevel = 0; // 0: fitted to the screen, then the index in VIEWER_ZOOMS + 1
  let fittedWidth = 0;

  function zoomIn(event) {
    const current = viewerImage.getBoundingClientRect();
    if (zoomLevel === 0) fittedWidth = current.width;
    // the clicked point (relative to the image) stays under the pointer after zooming
    const x = (event.clientX - current.left) / current.width;
    const y = (event.clientY - current.top) / current.height;

    zoomLevel++;
    viewer.classList.add("zoomed");
    // the last level: the next click zooms out (cursor)
    viewer.classList.toggle("zoomed-max", zoomLevel === VIEWER_ZOOMS.length);
    viewerImage.style.width = fittedWidth * VIEWER_ZOOMS[zoomLevel - 1] + "px";

    const zoomed = viewerImage.getBoundingClientRect();
    viewer.scrollLeft += zoomed.left + x * zoomed.width - event.clientX;
    viewer.scrollTop += zoomed.top + y * zoomed.height - event.clientY;
  }

  function zoomOut() {
    zoomLevel = 0;
    viewer.classList.remove("zoomed", "zoomed-max");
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
  // (same speed and easing as the other animations, see animationTiming in base.js), instant with reduced motion
  const fade = animationTiming();

  function navigate(index) {
    if (index < 0 || index >= viewableImages.length) return;

    zoomOut();
    if (reducedMotion.matches) return show(index);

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
    zoomLevel < VIEWER_ZOOMS.length ? zoomIn(event) : zoomOut();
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
