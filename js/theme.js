export function initTheme(onThemeChange) {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = saved ?? (prefersDark ? "dark" : "light");

  document.documentElement.dataset.theme = initial;

  const btn = document.getElementById("theme-toggle");

  function updateLabel(theme) {
    btn.textContent = theme === "dark" ? "[ LIGHT ]" : "[ DARK ]";
  }
  updateLabel(initial);

  btn.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    updateLabel(next);
    onThemeChange();
  });
}
