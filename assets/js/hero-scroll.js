/* Hero scroll moment. One rAF loop, progress as arithmetic, no libraries.
   Reduced motion keeps a static, fully drawn path. */
(function () {
  var stage = document.getElementById("hero-stage");
  if (!stage) return;

  var hero = stage.querySelector(".hero");
  var grid = stage.querySelector(".hero-grid");
  var visual = stage.querySelector(".hero-visual-ring");
  var content = stage.querySelector(".hero-content");
  var legs = Array.prototype.slice.call(stage.querySelectorAll(".hero-path .leg"));
  var nodes = Array.prototype.slice.call(stage.querySelectorAll(".hero-path .node"));
  var rider = stage.querySelector(".hero-path .rider");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var clamp = function (v, min, max) {
    return Math.min(max, Math.max(min, v));
  };
  var range = function (v, a, b) {
    return clamp((v - a) / (b - a), 0, 1);
  };
  var lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  function pinProgress(el) {
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight;
    return clamp(-rect.top / Math.max(1, rect.height - vh), 0, 1);
  }

  function setDrawn(complete) {
    legs.forEach(function (path) {
      path.style.strokeDashoffset = complete ? "0" : "1";
    });
    nodes.forEach(function (node, i) {
      node.classList.toggle("is-on", complete || i === 0);
    });
    if (rider) rider.style.opacity = complete ? "0" : "1";
  }

  if (reduce || !hero || legs.length === 0) {
    setDrawn(true);
    return;
  }

  setDrawn(false);

  var last = -1;
  var ticking = false;

  function render() {
    ticking = false;
    var rect = stage.getBoundingClientRect();
    var vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;

    var p = pinProgress(stage);
    if (Math.abs(p - last) < 0.00005) return;
    last = p;

    var draw = range(p, 0.02, 0.94);
    var u = draw * legs.length;
    var active = clamp(Math.floor(u), 0, legs.length - 1);

    legs.forEach(function (path, i) {
      var k = clamp(u - i, 0, 1);
      path.style.strokeDashoffset = String(1 - k);
      if (rider && i === active) {
        var len = path.getTotalLength();
        var pt = path.getPointAtLength(len * k);
        rider.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
      }
    });

    nodes.forEach(function (node, i) {
      var on = i === 0 || u >= i - 0.02;
      node.classList.toggle("is-on", on);
    });

    if (rider) rider.style.opacity = p > 0.92 ? "0" : "1";

    var drift = lerp(0, 1, p);
    if (grid) grid.style.transform = "translate3d(0," + (-drift * 18) + "px,0)";
    if (visual) visual.style.transform = "translate3d(0," + (drift * 10) + "px,0)";
    if (content) content.style.transform = "translate3d(0," + (-drift * 6) + "px,0)";
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(render);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  render();
})();
