// theme switch (dark/light), the chosen theme is remembered, otherwise the system one is used
const THEME_STORAGE_KEY = "theme";
const THEME_VALUE_LIGHT = "light";
const THEME_VALUE_DARK = "dark";

const THEME_OWNER = document.documentElement;

// applied as soon as possible (this script is in the <head>) to avoid a flash of the other theme
try {
  const cachedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (cachedTheme) {
    THEME_OWNER.dataset[THEME_STORAGE_KEY] = cachedTheme;
  }
} catch {}

function currentTheme() {
  return THEME_OWNER.dataset[THEME_STORAGE_KEY]
    ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? THEME_VALUE_DARK : THEME_VALUE_LIGHT);
}

// the button (shown from the start, its label set by the styles, see _footer.scss) switches the theme
document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("theme-switcher");

  const switchTheme = () => {
    const theme = currentTheme() === THEME_VALUE_DARK ? THEME_VALUE_LIGHT : THEME_VALUE_DARK;
    THEME_OWNER.dataset[THEME_STORAGE_KEY] = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
  };

  // the whole page cross-fades from one theme to the other (view transition), instant without support or with reduced
  // motion (reducedMotion: js/base.js, loaded by the time of a click)
  button.addEventListener("click", () => {
    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(switchTheme);
    else switchTheme();
  });
});
