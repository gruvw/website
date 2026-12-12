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

document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("theme-switcher");
  const label = button.querySelector("span");

  // the label says what clicking does
  const update = () => {
    const other = currentTheme() === THEME_VALUE_DARK ? THEME_VALUE_LIGHT : THEME_VALUE_DARK;
    label.textContent = `Switch to ${other} theme`;
  };
  update();
  button.hidden = false;

  const switchTheme = () => {
    const theme = currentTheme() === THEME_VALUE_DARK ? THEME_VALUE_LIGHT : THEME_VALUE_DARK;
    THEME_OWNER.dataset[THEME_STORAGE_KEY] = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
    update();
  };

  // the whole page cross-fades from one theme to the other (view transition), instant without support
  button.addEventListener("click", () => {
    if (document.startViewTransition) document.startViewTransition(switchTheme);
    else switchTheme();
  });

  // system theme changed while no theme was chosen
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", update);
});
