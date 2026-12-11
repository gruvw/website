// image galleries (<div class="images">): justified rows
// images are added to a row until it can fill the gallery width at the normal row height (or a bit below),
// the row is then scaled to fill the width exactly, so a full row is never taller than the normal height
// the last row, when it can't fill the width, takes the height of the row above it (left aligned)
// it always fits: it couldn't fill the width at the normal height, which is at least the height of the row above
// a single row that can't fill the width keeps the normal height
// the normal row height comes from the CSS (see .images in project.scss), the layout is redone when the width changes

function layoutGallery(gallery, images) {
  // back to the CSS sizes to read the normal row height (it changes with the screen size)
  images.forEach(image => image.style.width = image.style.height = "");
  const normalHeight = images[0].getBoundingClientRect().height;
  const width = gallery.clientWidth;
  const gap = parseFloat(getComputedStyle(gallery).columnGap);

  function setRow(row, height) {
    // widths rounded down so that rounding never makes a full row wrap (the row is at most a few pixels short)
    row.forEach(image => {
      image.style.width = Math.floor(height * image.naturalWidth / image.naturalHeight) + "px";
      image.style.height = height + "px";
    });
  }

  let row = [];
  let ratios = 0;
  let previousHeight = normalHeight;
  for (const image of images) {
    row.push(image);
    ratios += image.naturalWidth / image.naturalHeight;
    const fillingHeight = (width - gap * (row.length - 1)) / ratios;
    if (fillingHeight <= normalHeight) {
      setRow(row, fillingHeight);
      previousHeight = fillingHeight;
      row = [];
      ratios = 0;
    }
  }
  setRow(row, previousHeight);
}

document.querySelectorAll(".images").forEach(gallery => {
  const images = [...gallery.querySelectorAll("img")];
  let layoutWidth = null;

  // only when the width changes (setting the image sizes changes the gallery height, not its width)
  const observer = new ResizeObserver(() => {
    if (gallery.clientWidth === layoutWidth) return;
    layoutWidth = gallery.clientWidth;
    layoutGallery(gallery, images);
  });

  // the images' proportions are needed: wait for all of them to be loaded
  let waiting = images.filter(image => !(image.complete && image.naturalWidth)).length;
  const start = () => observer.observe(gallery);
  images.forEach(image => {
    if (image.complete && image.naturalWidth) return;
    image.addEventListener("load", () => --waiting === 0 && start(), { once: true });
  });
  if (waiting === 0) start();
});
