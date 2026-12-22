/* Mo Games info pages (privacy/, support/): English / Bahasa Indonesia switch.
   Language: ?lang=en|id, else the games' language (localStorage moLang), else the browser's. The switch only changes
   this page, never the games' setting. ?app=1 (the app opens the page with it): hide the links back into the website. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), root = document.documentElement, l = q.get("lang");
  if (l !== "en" && l !== "id") { try { l = localStorage.getItem("moLang"); } catch (e) {} }
  if (l !== "en" && l !== "id") l = /^(id|ms)/i.test(navigator.language || "") ? "id" : "en";
  var app = q.get("app") === "1";
  function set(x) {
    l = x; root.dataset.l = x; root.lang = x;
    var t = root.getAttribute("data-title-" + x); if (t) document.title = t;
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.l === x)); });
  }
  set(l);
  document.addEventListener("DOMContentLoaded", function () {
    set(l);
    document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { set(b.dataset.l); }); });
    if (app) {
      document.querySelectorAll(".web").forEach(function (e) { e.hidden = true; });
      document.querySelectorAll("a.brand").forEach(function (a) { a.removeAttribute("href"); });   // no way back into the website from the app
    }
    // keep ?app=1 and the language when moving between the two pages
    document.querySelectorAll("a[data-keep]").forEach(function (a) {
      a.addEventListener("click", function () { a.href = a.getAttribute("href").split("?")[0] + "?lang=" + l + (app ? "&app=1" : ""); });
    });
  });
})();
