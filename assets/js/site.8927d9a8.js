/* Two small additions: the menu on narrow screens, and the search above a long list. Nothing that is typed leaves the page. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);

  const button = $(".top__menu");
  const links = $(".top__links");
  const open = (on) => {
    links.classList.toggle("is-open", on);
    button.setAttribute("aria-expanded", on);
  };
  button.addEventListener("click", () => open(button.getAttribute("aria-expanded") === "false"));
  links.addEventListener("click", (e) => e.target.closest("a") && open(false));       // a link may lead to a place on the same page
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      open(false);
      button.focus();
    }
  });

  const find = $(".find");
  if (!find) return;
  /* no capitals, no accents, one alphabet: the same as fold() in src/cyrillic.py */
  const CYRILLIC = { а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "đ", е: "e", ж: "ž", з: "z", и: "i", ј: "j", к: "k", л: "l", љ: "lj", м: "m", н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t", ћ: "ć", у: "u", ф: "f", х: "h", ц: "c", ч: "č", џ: "dž", ш: "š" };
  const fold = (text) => [...text.toLowerCase()].map((x) => CYRILLIC[x] || x).join("").replace(/đ|dj/g, "d")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^0-9a-z]+/g, " ").trim();
  const TITLES = ["dr", "prof", "mr", "doc"];          // "dr Strahinić" still finds Strahinić
  const field = $("input", find);
  const lines = [...document.querySelectorAll(".line")];
  const look = () => {
    const words = fold(field.value).split(" ").filter((w) => w && !TITLES.includes(w));
    let n = 0;
    for (const line of lines) {
      // every word has to be the beginning of a word in the entry
      const hit = words.every((w) => (" " + line.dataset.find).includes(" " + w));
      line.hidden = !hit;
      n += hit;
    }
    $("p", find).textContent = !words.length ? "" : n ? find.dataset.found.replace("{n}", n) : find.dataset.none.replace("{q}", field.value.trim());
  };
  field.addEventListener("input", look);
  find.addEventListener("submit", (e) => e.preventDefault());
  find.hidden = false;
  look(); // the browser may have kept what was typed before
})();
