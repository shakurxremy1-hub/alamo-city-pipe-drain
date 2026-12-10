/* Scroll reveals. CSS-first: if this file fails to load, nothing is hidden. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var targets = document.querySelectorAll(
    ".section-head, .card, .steps li, .promises > div, .towns li, details, .lead-form, .phone-big, .area-inner > div"
  );
  if (!targets.length) return;

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  targets.forEach(function (el, i) {
    el.classList.add("will-reveal");
    // stagger within a group, capped so nothing waits long enough to feel broken
    el.style.setProperty("--reveal-delay", Math.min(i % 6, 5) * 55 + "ms");
    io.observe(el);
  });
})();
