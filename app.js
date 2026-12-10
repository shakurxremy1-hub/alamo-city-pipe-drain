/* Scroll reveals. Everything renders visible if this never runs. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var selector = [
    ".section-head",
    ".manifesto-grid > div",
    ".svc-row",
    ".steps li",
    ".promise-row > div",
    ".towns li",
    ".area-grid > div",
    ".faq details",
    ".phone-big",
    ".bezel",
    ".band-inner",
    ".factbar-inner > div"
  ].join(",");

  var targets = document.querySelectorAll(selector);
  if (!targets.length) return;

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
  );

  targets.forEach(function (el, i) {
    el.classList.add("will-reveal");
    el.style.setProperty("--reveal-delay", Math.min(i % 5, 4) * 55 + "ms");
    io.observe(el);
  });
})();
