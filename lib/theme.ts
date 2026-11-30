// Dark mode (components/ThemeToggle.tsx). The site is light until the visitor turns dark mode on;
// the choice lives in localStorage and goes on <html data-theme="dark">.
export const THEME_KEY = "theme";

/** Runs in <head> before the page paints, so a dark-mode visitor never sees a light flash. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;
