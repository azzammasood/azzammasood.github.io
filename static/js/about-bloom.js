// About page: clicking the profile photo sends one thin ring rippling out
// from it while the photo gives a small press. Nothing else.
// Styles (and the keyframes) live in assets/css/press.css.
(function () {
  "use strict";

  var photo = document.querySelector(".about-layout__image");
  if (!photo) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var busy = false;

  function play() {
    if (busy || reduce) return;
    busy = true;
    var rect = photo.getBoundingClientRect();
    var rings = [];
    for (var i = 0; i < 1; i += 1) {
      var ring = document.createElement("span");
      ring.className = "about-ripple";
      ring.setAttribute("aria-hidden", "true");
      ring.style.left = rect.left + rect.width / 2 + "px";
      ring.style.top = rect.top + rect.height / 2 + "px";
      ring.style.width = rect.width + "px";
      ring.style.height = rect.height + "px";
      ring.style.animationDelay = i * 160 + "ms";
      document.body.appendChild(ring);
      rings.push(ring);
    }
    photo.classList.add("is-pressed");
    window.setTimeout(function () {
      photo.classList.remove("is-pressed");
      rings.forEach(function (ring) {
        if (ring.parentNode) ring.parentNode.removeChild(ring);
      });
      busy = false;
    }, 1000);
  }

  photo.addEventListener("click", play);
})();
