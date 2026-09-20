// Выполняется до отрисовки страницы: сразу ставит нужную тему, чтобы не было вспышки светлого фона.
// Лежит отдельным файлом, а не inline-скриптом, чтобы работать с защитной политикой CSP (Helmet).
(function () {
  try {
    var saved = localStorage.getItem("app.theme");
    var dark =
      saved === "dark" || (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  } catch (e) {}
})();
