// About page: clicking the profile photo flips it once like a coin, in 3D,
// while three thin rings ripple out from behind it and fade. Nothing else.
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
    for (var i = 0; i < 3; i += 1) {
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
    photo.classList.add("is-flipping");
    window.setTimeout(function () {
      photo.classList.remove("is-flipping");
      rings.forEach(function (ring) {
        if (ring.parentNode) ring.parentNode.removeChild(ring);
      });
      busy = false;
    }, 1700);
  }

  photo.addEventListener("click", play);
})();
