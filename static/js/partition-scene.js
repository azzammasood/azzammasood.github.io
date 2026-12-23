// Home page hero (layouts/baseof.html + layouts/home.html, styles in
// assets/css/press.css): the site owner's name built from 3D cubes.
// Every time the home page opens the cubes arrive a different way (see
// ARRIVALS): flying in from all around, swirling in from a ring, raining
// down, sliding in from both sides, rushing past the camera, re-sorting
// themselves in place, pouring out of the pipeline in the background,
// bursting from one point, unwrapping from a globe or a helix, dropping in
// letter by letter, stacking up row by row, spinning in from a speck,
// closing in from the four corners, each letter showing in the middle before
// taking its place, or the highlighted cubes appearing before the rest.
// Scrolling on the home page does not move the page: it pulls the name apart
// and turns it, and the name closes up again when the scrolling stops. The same arrival never plays twice in a row.
// The letterforms come from the font preset chosen in the theme menu: the
// name is drawn with that web font on an offscreen canvas and every filled
// pixel becomes a cube, two cubes deep. Changing the font re-flows the cubes
// into the new shapes. The scene only runs on the home page:
// static/js/page-swap.js calls enter() / leave() when the page changes
// without a reload. All cubes are one instanced mesh with the outline baked
// into the material; colours come from the active code theme and ease when it
// changes. Cubes near the pointer are nudged aside and settle back.
(function () {
  "use strict";

  var canvas = document.querySelector("[data-pp-scene]");
  if (!canvas || !window.THREE) return;

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var bar = document.querySelector("[data-pp-progress]");
  var NAME = (canvas.getAttribute("data-pp-name") || "Ahmad Uzzam").toUpperCase();

  // Font presets (theme menu → Fonts), matching assets/css/custom.css.
  var FONTS = {
    mono: ["Arial, Helvetica", 800],
    sans: ["Satoshi", 900],
    grotesk: ['"Space Grotesk"', 700],
    "fira-light": ['"Fira Code"', 500],
  };

  var COUNT = 4200; // cubes allocated; the name uses as many as it needs
  var COLS = 62; // sampling resolution across the widest word
  var DEPTH = 2; // cubes deep, the same everywhere so the letters stay clean
  var PITCH = 0.28; // cube pitch in scene units; cubes touch at this pitch
  var SIZE = PITCH;

  // The hero always uses one face: following the font preset re-flowed the
  // whole name on every change.
  function fontKey() {
    return "mono";
  }

  function fontFor() {
    return FONTS[fontKey()];
  }

  function fontSpec(font) {
    return font[1] + " 120px " + font[0];
  }

  // Draw the name with the given font (one word per line, first word flush
  // left, last word flush right) and return cube positions for its pixels.
  function sampleName(font) {
    var words = NAME.split(/\s+/).filter(Boolean);
    var px = 120;
    var lineH = px * 1.02;
    var c = document.createElement("canvas");
    var g = c.getContext("2d");
    var fontSpec = font[1] + " " + px + "px " + font[0] + ", sans-serif";
    g.font = fontSpec;
    sampledFont = fontKey();
    var widths = words.map(function (word) {
      return g.measureText(word).width;
    });
    var maxW = Math.max.apply(null, widths);
    c.width = Math.ceil(maxW) + 4;
    c.height = Math.ceil(lineH * words.length) + 4;
    g = c.getContext("2d");
    g.font = fontSpec;
    sampledLoaded = !document.fonts || !document.fonts.check || document.fonts.check(fontSpec);
    g.fillStyle = "#fff";
    g.textBaseline = "alphabetic";
    words.forEach(function (word, i) {
      var x = i === words.length - 1 && words.length > 1 ? maxW - widths[i] : 0;
      g.fillText(word, x + 2, i * lineH + px * 0.86);
    });
    // Right edge of every letter on each line, to tell which letter a cube is in.
    var edges = words.map(function (word, i) {
      var x0 = (i === words.length - 1 && words.length > 1 ? maxW - widths[i] : 0) + 2;
      var list = [];
      for (var j = 1; j <= word.length; j += 1) list.push(x0 + g.measureText(word.slice(0, j)).width);
      return list;
    });
    var firstLetter = [];
    letterCount = 0;
    words.forEach(function (word) {
      firstLetter.push(letterCount);
      letterCount += word.length;
    });
    var cell = c.width / COLS;
    var rows = Math.ceil(c.height / cell);
    var data = g.getImageData(0, 0, c.width, c.height).data;
    var out = [];
    var half = (DEPTH - 1) / 2;
    for (var row = 0; row < rows; row += 1) {
      for (var col = 0; col < COLS; col += 1) {
        var sx = Math.min(c.width - 1, Math.floor((col + 0.5) * cell));
        var sy = Math.min(c.height - 1, Math.floor((row + 0.5) * cell));
        if (data[(sy * c.width + sx) * 4 + 3] < 110) continue;
        var line = Math.min(words.length - 1, Math.floor(sy / lineH));
        var within = 0;
        while (within < edges[line].length - 1 && sx >= edges[line][within]) within += 1;
        for (var d = 0; d < DEPTH; d += 1) {
          var cube = new THREE.Vector3((col - (COLS - 1) / 2) * PITCH, ((rows - 1) / 2 - row) * PITCH, (d - half) * PITCH);
          cube.letter = firstLetter[line] + within;
          out.push(cube);
        }
      }
    }
    // More cubes than allocated: keep an even subset.
    if (out.length > COUNT) {
      var step = out.length / COUNT;
      var picked = [];
      for (var k = 0; k < COUNT; k += 1) picked.push(out[Math.floor(k * step)]);
      out = picked;
    }
    return out;
  }

  // How many letters the name has, and which letter each cube belongs to.
  var letterCount = 1;
  var letterOf = [];

  // Seeded randomness for where the cubes start; which arrival plays is
  // picked at random on every visit (pickArrival).
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Per formation: group rotation (x, y, z), position on wide and narrow
  // screens (x, y) and scale (with a narrow-screen override).
  // The name rests facing straight ahead, so the pointer tilts it equally
  // either way and it never leans before the pointer has moved.
  var FIG = {
    name: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21 },
    live: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21 },
    // Arrivals. "swirl" spins the whole group as it closes in; "dur" is in ms.
    far: { rot: [1.4, 2.3, 0.8], off: [0, 0], narrow: [0, 0], scale: 1, narrowScale: 0.7, dur: 2000 },
    ring: { rot: [0.9, 0, -1.2], off: [0, 0.75], narrow: [0, 0.9], scale: 1, narrowScale: 0.6, swirl: 2.2, dur: 1600 },
    gyre: { rot: [-0.8, 0.5, 1.2], off: [0, 0.75], narrow: [0, 0.9], scale: 1, narrowScale: 0.6, swirl: -2.8, dur: 1900 },
    rain: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 1700 },
    sides: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 1700 },
    through: { rot: [0.12, 0, 0.5], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2000 },
    shuffle: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 1800 },
    // Pipe: the cubes start packed inside the background tunnel and leave it
    // one after another ("stagger" is the share of the time spent waiting).
    pipe: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 3400, stagger: 0.62 },
    // Burst: every cube starts at one point in the middle of the name.
    burst: { rot: [0.12, 0, -0.6], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 1700 },
    // Globe: a turning sphere that unwraps into the name.
    globe: { rot: [0.35, -4.2, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2600 },
    // Helix: a double strand across the screen that rolls flat.
    helix: { rot: [2.6, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2600 },
    // Cascade: the letters drop in from above, left to right.
    cascade: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2800, stagger: 0.62 },
    // Build: rows rise from below and stack, bottom row first.
    build: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2800, stagger: 0.62 },
    // Spin: the finished name turns once as it grows from a speck ("scaleMul").
    spin: { rot: [0.12, -6.2832, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2200, scaleMul: 0.03 },
    // Corners: four groups close in, each from its own corner of the screen.
    corners: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 2100 },
    // Letters: each letter shows in the middle, then moves to its place, one
    // after another ("appear": cubes pop in when their turn comes).
    letters: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 5200, stagger: 0.8, appear: true },
    // Accent: the highlighted cubes appear first, then the rest fill in.
    accent: { rot: [0.12, 0, 0], off: [0, 0.75], narrow: [0, 0.9], scale: 0.5, narrowScale: 0.21, dur: 3200, stagger: 0.72, appear: true },
  };
  var ARRIVALS = ["far", "ring", "gyre", "rain", "sides", "through", "shuffle", "pipe", "burst", "globe", "helix", "cascade", "build", "spin", "corners", "letters", "accent"];
  // Formations placed and sized like the name; the two rings only follow its position.
  var FITTED = ["name", "live", "rain", "sides", "through", "shuffle", "pipe", "burst", "globe", "helix", "cascade", "build", "spin", "corners", "letters", "accent"];
  // Arrivals whose starting places are worked out from the name's own cubes.
  var BUILT = ["rain", "sides", "through", "shuffle", "pipe", "burst", "globe", "helix", "cascade", "build", "corners", "letters", "accent"];

  // A different arrival from the one that played last time.
  function pickArrival() {
    var lastKey = null;
    try {
      lastKey = window.localStorage.getItem("pp-arrival");
    } catch (e) {}
    var options = ARRIVALS.filter(function (key) {
      return key !== lastKey;
    });
    var key = options[Math.floor(Math.random() * options.length)];
    try {
      window.localStorage.setItem("pp-arrival", key);
    } catch (e) {}
    return key;
  }

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 14);
  // Low ambient and a strong key light, so the three visible faces of every
  // cube shade differently and the depth reads clearly.
  scene.add(new THREE.AmbientLight(0xffffff, 0.42));
  var sun = new THREE.DirectionalLight(0xffffff, 1.05);
  sun.position.set(-6, 9, 10);
  scene.add(sun);
  var fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(8, -4, 3);
  scene.add(fill);

  // ---------------------------------------------------------------- colours

  var probe = document.createElement("canvas").getContext("2d");

  // oklch() → sRGB, for themes that define colours that way and browsers
  // whose canvas does not parse it.
  function oklch(text) {
    var m = /oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)/.exec(text);
    if (!m) return null;
    var L = m[1].slice(-1) === "%" ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    var C = parseFloat(m[2]);
    var h = (parseFloat(m[3]) * Math.PI) / 180;
    var a = C * Math.cos(h);
    var b = C * Math.sin(h);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    var mm = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    var s2 = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    var lin = [
      4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s2,
      -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s2,
      -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s2,
    ];
    var out = lin.map(function (v) {
      v = Math.max(0, Math.min(1, v));
      return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    });
    return new THREE.Color(out[0], out[1], out[2]);
  }

  function cssColor(name, fallback) {
    var value = getComputedStyle(root).getPropertyValue(name).trim();
    if (!value || !probe) return new THREE.Color(fallback);
    if (value.indexOf("oklch") === 0) {
      var converted = oklch(value);
      if (converted) return converted;
    }
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = "#000";
    probe.fillStyle = value;
    probe.fillRect(0, 0, 1, 1);
    var d = probe.getImageData(0, 0, 1, 1).data;
    return new THREE.Color(d[0] / 255, d[1] / 255, d[2] / 255);
  }

  var KEYS = ["base", "hiA", "hiB", "ink", "body"];
  var palette = {};
  var target = {};
  KEYS.forEach(function (k) {
    palette[k] = new THREE.Color(0xffffff);
    target[k] = new THREE.Color(0xffffff);
  });
  var colorsSet = false;
  var colorsDirty = true;

  function readColors() {
    var ink = cssColor("--color-text-dark", "#ffffff");
    var light = cssColor("--color-light", "#191919");
    var accent = cssColor("--color-primary", "#ff5f66");
    var body = cssColor("--color-body", "#050505");
    // Cube faces sit clearly apart from the page colour in every theme.
    target.base.copy(light).lerp(ink, 0.1);
    target.hiA.copy(accent);
    target.hiB.copy(accent).lerp(ink, 0.55);
    // Outlines are a softened ink, so the name is not a wall of bright lines.
    target.ink.copy(ink).lerp(body, 0.5);
    target.body.copy(body);
    colorsDirty = true;
    if (!colorsSet) {
      colorsSet = true;
      easeColors(1);
    }
  }

  function easeColors(k) {
    if (!colorsDirty) return;
    var remaining = 0;
    KEYS.forEach(function (key) {
      palette[key].lerp(target[key], k);
      remaining += Math.abs(palette[key].r - target[key].r) + Math.abs(palette[key].g - target[key].g) + Math.abs(palette[key].b - target[key].b);
    });
    if (remaining < 0.002) {
      KEYS.forEach(function (key) {
        palette[key].copy(target[key]);
      });
      colorsDirty = false;
    }
    cellMat.emissive.copy(palette.ink);
    tubeMat.color.copy(palette.ink);
    pointMat.color.copy(palette.hiA);
    scene.background.copy(palette.body);
    for (var i = 0; i < COUNT; i += 1) cellsMesh.setColorAt(i, palette[role[i]]);
    cellsMesh.instanceColor.needsUpdate = true;
  }

  // Cube faces: white interior with a black border on the colour map and the
  // inverse on the emissive map, so the border always paints in ink.
  function maskTexture(invert) {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    g.fillStyle = invert ? "#000" : "#fff";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = invert ? "#fff" : "#000";
    var b = 10;
    g.fillRect(0, 0, 128, b);
    g.fillRect(0, 128 - b, 128, b);
    g.fillRect(0, 0, b, 128);
    g.fillRect(128 - b, 0, b, 128);
    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  var cellMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: maskTexture(false), emissiveMap: maskTexture(true), emissive: 0xffffff });
  var tubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0 });
  var pointMat = new THREE.PointsMaterial({ color: 0xff5f66, size: 0.09, transparent: true, opacity: 0 });

  // --------------------------------------------------------- record stream

  // A wire tunnel crossing the page with records flowing through it. The
  // tunnel itself is still: it fades in once the name has formed and stays.
  var curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-9, 4.5, -3),
    new THREE.Vector3(-3, 2.5, -1),
    new THREE.Vector3(1.5, -0.5, 1),
    new THREE.Vector3(6, -2.5, -2),
    new THREE.Vector3(10, -5, -4),
  ]);
  var stream = new THREE.Group();
  stream.position.z = -3;
  stream.rotation.z = -0.1;
  scene.add(stream);
  var streamOpacity = 0;
  var streamOn = false;
  stream.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 100, 0.22, 6, false), tubeMat));
  var PN = 110;
  var pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(PN * 3), 3));
  var poff = [];
  var streamRandom = rng(7);
  for (var p = 0; p < PN; p += 1) poff.push(streamRandom());
  stream.add(new THREE.Points(pgeo, pointMat));

  // ------------------------------------------------------------------ cubes

  var group = new THREE.Group();
  scene.add(group);
  var cellsMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(SIZE, SIZE, SIZE), cellMat, COUNT);
  cellsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(cellsMesh);
  var role = [];
  var random = rng(20260107);
  var F = { name: [], live: [], far: [], ring: [] };
  // Per formation, which instances are in use (1) or parked at zero size (0).
  var V = { name: [], live: [], far: [], ring: [] };
  // Staggered arrivals: when each cube sets off, 0 (first) to 1 (last).
  var pipeDelay = [];
  var D = { pipe: pipeDelay, cascade: [], build: [], letters: [], accent: [] };
  BUILT.forEach(function (key) {
    F[key] = [];
    V[key] = [];
  });
  var usedCount = 0;

  for (var i = 0; i < COUNT; i += 1) {
    var r = random();
    role.push(r < 0.1 ? "hiA" : r < 0.18 ? "hiB" : "base");

    var th = random() * Math.PI * 2;
    var ph = Math.acos(2 * random() - 1);
    var dir = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph));
    // Far: well outside the viewport in every direction, for the first-visit fly-in.
    var farRad = 16 + random() * 10;
    F.far.push(new THREE.Vector3(dir.x * farRad * 1.4, dir.y * farRad, dir.z * farRad * 0.5));
    // Ring: a wide band just outside the screen that the cubes swirl in from when you return.
    var ang = (i / COUNT) * Math.PI * 2 + random() * 0.3;
    var ringRad = 11 + random() * 2.5;
    F.ring.push(new THREE.Vector3(Math.cos(ang) * ringRad, Math.sin(ang) * ringRad * 0.7, (random() - 0.5) * 3));
    F.name.push(new THREE.Vector3());
    F.live.push(new THREE.Vector3());
    BUILT.forEach(function (key) {
      F[key].push(new THREE.Vector3());
      V[key].push(1);
    });
    pipeDelay.push(0);
    D.cascade.push(0);
    D.build.push(0);
    D.letters.push(0);
    D.accent.push(0);
    letterOf.push(0);
    V.far.push(1);
    V.ring.push(1);
    V.name.push(1);
    V.live.push(1);
  }
  // The second ring arrival uses the same band, tilted and spun the other way.
  F.gyre = F.ring;
  V.gyre = V.ring;
  // The spin arrival is the finished name itself, turned and shrunk.
  F.spin = F.name;
  V.spin = V.name;

  // Which font preset the current name cubes were sampled with, and whether
  // that face was actually loaded at the time (otherwise a fallback drew it).
  var sampledFont = "";
  var sampledLoaded = false;

  // Size and place the name so it fills the band between the stamp and the
  // summary in the hero (layouts/home.html), whatever the viewport. Measured
  // from the page, so it is right on a fresh load and after a page swap.
  var nameBox = { w: 1, h: 1, cx: 0, cy: 0 };

  function fitName() {
    var top = document.querySelector(".pp-hero__top");
    var bottom = document.querySelector(".pp-hero__bottom");
    var distance = camera.position.z + 2.5;
    var visibleH = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
    var pxPerUnit = window.innerHeight / visibleH;
    var bandTop = top ? top.getBoundingClientRect().bottom + window.scrollY : window.innerHeight * 0.18;
    var bandBottom = bottom ? bottom.getBoundingClientRect().top + window.scrollY : window.innerHeight * 0.66;
    if (bandBottom - bandTop < 80) {
      bandTop = window.innerHeight * 0.18;
      bandBottom = window.innerHeight * 0.66;
    }
    // Leave air above and below the name so it never crowds the stamp or the summary.
    var availH = ((bandBottom - bandTop) / pxPerUnit) * 0.86;
    var availW = (window.innerWidth / pxPerUnit) * 0.84;
    var scale = Math.min(availH / nameBox.h, availW / nameBox.w);
    var centerY = (window.innerHeight / 2 - (bandTop + bandBottom) / 2) / pxPerUnit;
    FITTED.concat(["ring", "gyre"]).forEach(function (key) {
      var fig = FIG[key];
      if (FITTED.indexOf(key) !== -1) {
        fig.scale = scale;
        fig.narrowScale = scale;
      }
      fig.off = [-nameBox.cx * scale, centerY - nameBox.cy * scale];
      fig.narrow = fig.off;
    });
    layoutPipe();
  }

  // Pipe arrival: pack the cubes inside the background tunnel, left to right
  // in the order they sit in the name, so they pour out without crossing.
  // The tunnel is fixed on screen while the name is placed and scaled to fit,
  // so tunnel points are converted into the name's own space.
  var pipeAxis = new THREE.Vector3(1, 0, 0);
  var pipeZ = new THREE.Vector3(0, 0, 1);

  function layoutPipe() {
    if (!usedCount) return;
    var s = FIG.name.scale || 0.5;
    var off = FIG.name.off;
    var r = rng(4242);
    var order = [];
    for (var k = 0; k < usedCount; k += 1) order.push(k);
    order.sort(function (a, b) {
      return F.name[a].x - F.name[b].x || F.name[b].y - F.name[a].y;
    });
    var rank = [];
    order.forEach(function (index, place) {
      rank[index] = place / Math.max(1, usedCount - 1);
    });
    for (var i = 0; i < COUNT; i += 1) {
      var u = i < usedCount ? rank[i] : 0;
      // Keep to the stretch of tunnel that is on screen.
      var p = curve.getPointAt(0.08 + u * 0.8);
      p.x += (r() - 0.5) * 0.22;
      p.y += (r() - 0.5) * 0.22;
      p.z += (r() - 0.5) * 0.22;
      p.applyAxisAngle(pipeZ, stream.rotation.z).add(stream.position);
      p.x -= off[0];
      p.y -= off[1];
      p.z += 2.5;
      p.divideScalar(s).applyAxisAngle(pipeAxis, -FIG.name.rot[0]);
      F.pipe[i].copy(p);
      V.pipe[i] = V.name[i];
      pipeDelay[i] = u;
    }
  }

  // Fill the name formation from the current font. Cubes the name does not
  // need are parked at the nearest used position at zero size.
  function layoutName() {
    var cells = sampleName(fontFor());
    if (!cells.length) return;
    var minX = Infinity;
    var maxX = -Infinity;
    var minY = Infinity;
    var maxY = -Infinity;
    cells.forEach(function (v) {
      if (v.x < minX) minX = v.x;
      if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
    });
    nameBox = { w: maxX - minX + PITCH, h: maxY - minY + PITCH, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    fitName();
    for (var i = 0; i < COUNT; i += 1) {
      letterOf[i] = cells[i % cells.length].letter || 0;
      if (i < cells.length) {
        F.name[i].copy(cells[i]);
        V.name[i] = 1;
      } else {
        F.name[i].copy(cells[i % cells.length]);
        V.name[i] = 0;
      }
    }
    // Arrivals only use as many cubes as the name does.
    for (var j = 0; j < COUNT; j += 1) {
      V.far[j] = V.name[j];
      V.ring[j] = V.name[j];
    }
    usedCount = Math.min(cells.length, COUNT);
    layoutArrivals(usedCount);
    layoutPipe();
  }

  // Starting places for the arrivals that are built from the name itself.
  // Distances are in screen-space units, divided by the name's scale.
  function layoutArrivals(used) {
    var s = FIG.name.scale || 0.5;
    var r = rng(911);
    var order = [];
    for (var k = 0; k < used; k += 1) order.push(k);
    for (var m = used - 1; m > 0; m -= 1) {
      var swap = Math.floor(r() * (m + 1));
      var held = order[m];
      order[m] = order[swap];
      order[swap] = held;
    }
    // The middle of every letter, for the letter-by-letter arrival.
    var mid = [];
    for (var l = 0; l < letterCount; l += 1) mid.push({ x: 0, y: 0, n: 0 });
    for (var q = 0; q < used; q += 1) {
      var m0 = mid[letterOf[q]];
      if (!m0) continue;
      m0.x += F.name[q].x;
      m0.y += F.name[q].y;
      m0.n += 1;
    }
    for (var i = 0; i < COUNT; i += 1) {
      var n = F.name[i];
      // Corners: each quarter of the name starts beyond its own screen corner.
      var qx = n.x < nameBox.cx ? -1 : 1;
      var qy = n.y < nameBox.cy ? -1 : 1;
      F.corners[i].set(nameBox.cx + (qx * (9.5 + r() * 3)) / s, nameBox.cy + (qy * (6 + r() * 2.5)) / s, n.z + ((r() - 0.5) * 3) / s);
      // Letters: the cube's letter, centred on the name and a little nearer.
      var lm = mid[letterOf[i]];
      if (lm && lm.n) F.letters[i].set(nameBox.cx + n.x - lm.x / lm.n, nameBox.cy + n.y - lm.y / lm.n, n.z + 2.2 / s);
      else F.letters[i].copy(n);
      D.letters[i] = letterOf[i] / Math.max(1, letterCount - 1);
      // Accent: in place but set back; highlighted cubes go first.
      F.accent[i].set(n.x, n.y, n.z - 2.5 / s);
      D.accent[i] = role[i] === "base" ? 0.5 + r() * 0.5 : r() * 0.22;
      // Rain: straight above the screen, each cube from its own height.
      F.rain[i].set(n.x, n.y + (6 + r() * 10) / s, n.z + ((r() - 0.5) * 4) / s);
      // Sides: alternate rows slide in from the left and the right.
      var side = Math.floor(n.y / PITCH) & 1 ? 1 : -1;
      F.sides[i].set(n.x + (side * (15 + r() * 8)) / s, n.y, n.z);
      // Through: a tight bundle behind the camera that rushes past it.
      F.through[i].set(n.x * 0.15 + ((r() - 0.5) * 3) / s, n.y * 0.15 + ((r() - 0.5) * 3) / s, (24 + r() * 14) / s);
      // Shuffle: every cube starts in another cube's place and they re-sort.
      F.shuffle[i].copy(i < used ? F.name[order[i]] : n);
      // Burst: one tight clump in the middle of the name.
      F.burst[i].set(nameBox.cx + ((r() - 0.5) * 0.5) / s, nameBox.cy + ((r() - 0.5) * 0.5) / s, ((r() - 0.5) * 0.5) / s);
      // Globe: spread evenly over a sphere around the middle of the name.
      var gi = i < used ? i : i % Math.max(1, used);
      var gy = 1 - (2 * (gi + 0.5)) / Math.max(1, used);
      var gr = Math.sqrt(Math.max(0, 1 - gy * gy));
      var ga = gi * 2.399963;
      F.globe[i].set(nameBox.cx + (Math.cos(ga) * gr * 2.7) / s, nameBox.cy + (gy * 2.7) / s, (Math.sin(ga) * gr * 2.7) / s);
      // Helix: two strands wound along the width of the name.
      var ha = ((n.x - nameBox.cx) / nameBox.w) * Math.PI * 7 + (i % 2 ? Math.PI : 0);
      var hr = (1.5 + r() * 0.25) / s;
      F.helix[i].set(n.x, nameBox.cy + Math.cos(ha) * hr, Math.sin(ha) * hr);
      // Cascade: straight above, leaving in order from left to right.
      F.cascade[i].set(n.x, n.y + (7.5 + r() * 1.5) / s, n.z);
      D.cascade[i] = (n.x - nameBox.cx) / nameBox.w + 0.5;
      // Build: below the screen, leaving in order from the bottom row up.
      F.build[i].set(n.x + ((r() - 0.5) * 1.5) / s, n.y - (9.5 + r() * 1.5) / s, n.z);
      D.build[i] = (n.y - nameBox.cy) / nameBox.h + 0.5;
      BUILT.forEach(function (key) {
        if (key !== "pipe") V[key][i] = V.name[i];
      });
    }
  }

  // ------------------------------------------------------------------ morph

  var morph = { from: "far", to: "far", start: 0, dur: 1 };

  function morphProgress() {
    if (reduce) return 1;
    return Math.max(0, Math.min(1, (performance.now() - morph.start) / morph.dur));
  }

  function arrive(from, dur) {
    dur = dur || FIG[from].dur || 1600;
    for (var c = 0; c < COUNT; c += 1) cur[c].copy(F[from][c]);
    morph = { from: from, to: "name", start: performance.now(), dur: dur };
    // The tunnel has to be there for the cubes to pour out of.
    if (from === "pipe") {
      streamOn = true;
      streamOpacity = 1;
      tubeMat.opacity = 0.14;
      pointMat.opacity = 1;
    }
  }

  // The font changed: re-flow from wherever the cubes are now into the new
  // letterforms.
  function reflow() {
    if (morph.to !== "name" || morphProgress() < 1) {
      layoutName();
      return;
    }
    for (var c = 0; c < COUNT; c += 1) F.live[c].copy(cur[c]);
    var wasVisible = V.name.slice();
    layoutName();
    for (var k = 0; k < COUNT; k += 1) V.live[k] = wasVisible[k];
    morph = { from: "live", to: "name", start: performance.now(), dur: 1100 };
  }

  function isHome() {
    return document.body.classList.contains("is-home");
  }

  // --------------------------------------------------------------- pointer

  var ray = new THREE.Raycaster();
  var ndc = new THREE.Vector2(9, 9);
  var pointerAt = new THREE.Vector3();
  // Parallax is relative: it measures the pointer against a reference point
  // that starts where the pointer first appears and slowly follows it, so
  // there is always room to tilt in every direction wherever the cursor began.
  var mouse = { x: 0, y: 0 };
  var origin = null;
  var pointerIn = false;
  if (fine) {
    window.addEventListener("pointermove", function (event) {
      ndc.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
      if (!origin) origin = { x: ndc.x, y: ndc.y };
      pointerIn = true;
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      pointerIn = false;
    });
  }

  // Scroll link. The home page itself never scrolls (assets/css/press.css);
  // the wheel, or a vertical swipe, pulls the name apart instead: down to
  // spread it, up to close it. It closes by itself shortly after the last move.
  var pull = 0;
  var pullTarget = 0;
  var pullAt = 0;

  function pullBy(amount, event) {
    if (!active || reduce) return;
    // Scrolling inside the theme menu is the menu's own.
    if (event.target && event.target.closest && event.target.closest(".code-theme-switcher__menu")) return;
    pullTarget = Math.max(0, Math.min(1, pullTarget + amount));
    pullAt = performance.now();
  }

  window.addEventListener("wheel", function (event) {
    var unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    pullBy(event.deltaY * unit * 0.0011, event);
  }, { passive: true });
  var touchY = null;
  window.addEventListener("touchstart", function (event) {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });
  window.addEventListener("touchmove", function (event) {
    if (touchY === null || event.touches.length !== 1) return;
    var y = event.touches[0].clientY;
    pullBy((touchY - y) * 0.004, event);
    touchY = y;
  }, { passive: true });

  // Where the pointer ray passes at a given depth, so the nudge lines up with
  // the cursor whatever depth a cube sits at.
  function pointerAtDepth(z, out) {
    var t = (z - ray.ray.origin.z) / ray.ray.direction.z;
    return out.copy(ray.ray.origin).addScaledVector(ray.ray.direction, t);
  }

  var narrow = false;

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    narrow = window.innerWidth < 760;
    camera.position.z = narrow ? 19 : 14;
    fitName();
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function offset(fig) {
    return narrow ? FIG[fig].narrow : FIG[fig].off;
  }

  function scaleOf(fig) {
    return (narrow ? FIG[fig].narrowScale : FIG[fig].scale) * (FIG[fig].scaleMul || 1);
  }

  var tmp = new THREE.Vector3();
  var w = new THREE.Vector3();
  var push = new THREE.Vector3();
  var dummy = new THREE.Object3D();
  var cur = [];
  for (var c0 = 0; c0 < COUNT; c0 += 1) cur.push(F.far[c0].clone());
  var running = false;
  var last = 0;
  var active = false;

  function tick(t) {
    var dt = last ? (t - last) / 1000 : 1 / 60;
    last = t;
    // After a stall (background tab) land on the target at once.
    var stalled = dt > 0.2;
    var easeCells = stalled ? 1 : 1 - Math.pow(1 - 0.16, dt * 60);
    var easeTint = stalled ? 1 : 1 - Math.pow(1 - 0.055, dt * 60);

    var max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) * 100 : 0).toFixed(2) + "%";

    easeColors(easeTint);

    var from = FIG[morph.from];
    var to = FIG[morph.to];
    var progress = morphProgress();
    var f = smooth(progress);
    var stagger = FIG[morph.from].stagger || 0;
    var delay = D[morph.from] || pipeDelay;
    var appear = !!FIG[morph.from].appear;

    // Scroll link: ease towards the wheel's target, and let go when it stops.
    if (pullTarget > 0 && t - pullAt > 1400) pullTarget = Math.max(0, pullTarget - dt * 1.4);
    pull += (pullTarget - pull) * (stalled ? 1 : Math.min(1, dt * 6));
    var pullScale = scaleOf("name") || 0.5;
    var A = F[morph.from];
    var B = F[morph.to];
    var VA = V[morph.from];
    var VB = V[morph.to];
    var offA = offset(morph.from);
    var offB = offset(morph.to);
    var drift = 0;
    var swirl = (1 - f) * (FIG[morph.from].swirl || 0);

    ray.setFromCamera(ndc, camera);
    if (origin && pointerIn) {
      var follow = Math.min(1, dt * 0.35);
      origin.x += (ndc.x - origin.x) * follow;
      origin.y += (ndc.y - origin.y) * follow;
      var easeP = stalled ? 1 : Math.min(1, dt * 5);
      mouse.x += (Math.max(-1, Math.min(1, (ndc.x - origin.x) * 1.6)) - mouse.x) * easeP;
      mouse.y += (Math.max(-1, Math.min(1, (ndc.y - origin.y) * 1.6)) - mouse.y) * easeP;
    }

    group.rotation.x = lerp(from.rot[0], to.rot[0], f) - mouse.y * 0.09 + pull * 0.45;
    group.rotation.y = lerp(from.rot[1], to.rot[1], f) + (reduce ? 0 : Math.sin(t * 0.00025) * 0.1) + mouse.x * 0.16 + pull * 1.1;
    group.rotation.z = lerp(from.rot[2], to.rot[2], f) + swirl;
    // The whole group sits a little behind the focal plane.
    group.position.set(lerp(offA[0], offB[0], f), lerp(offA[1], offB[1], f) + drift, -2.5);
    group.scale.setScalar(lerp(scaleOf(morph.from), scaleOf(morph.to), f) * (1 - pull * 0.3));
    group.updateMatrixWorld();

    for (var i = 0; i < COUNT; i += 1) {
      var fi = f;
      var vis = lerp(VA[i], VB[i], f);
      if (stagger) {
        // This cube's own share of the arrival, 0 to 1.
        var ti = Math.max(0, Math.min(1, (progress - Math.max(0, Math.min(1, delay[i])) * stagger) / (1 - stagger)));
        if (appear) {
          // Pop in, hold for a moment, then travel.
          vis *= smooth(Math.min(1, ti / 0.2));
          fi = smooth(Math.max(0, (ti - 0.4) / 0.6));
        } else {
          fi = smooth(ti);
        }
      }
      tmp.copy(A[i]).lerp(B[i], fi);
      if (pull > 0.001) {
        // Scrolling spreads the cubes out from the middle and through depth.
        tmp.x += (tmp.x - nameBox.cx) * pull * 0.9;
        tmp.y += (tmp.y - nameBox.cy) * pull * 0.9;
        tmp.z += (F.far[i].z * pull * 0.14) / pullScale;
      }
      if (vis > 0.01 && pointerIn) {
        w.copy(tmp);
        group.localToWorld(w);
        pointerAtDepth(w.z, pointerAt);
        var dx = w.x - pointerAt.x;
        var dy = w.y - pointerAt.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var RADIUS = 0.45;
        if (dist < RADIUS && dist > 0.0001) {
          var amount = (RADIUS - dist) / RADIUS;
          push.set((dx / dist) * amount * 0.12, (dy / dist) * amount * 0.12, amount * 0.1);
          w.add(push);
          group.worldToLocal(w);
          tmp.copy(w);
        }
      }
      cur[i].lerp(tmp, easeCells);
      dummy.position.copy(cur[i]);
      dummy.scale.setScalar(Math.max(0.0001, vis));
      dummy.updateMatrix();
      cellsMesh.setMatrixAt(i, dummy.matrix);
    }
    cellsMesh.instanceMatrix.needsUpdate = true;

    // The tunnel fades in once the name has mostly formed and then stays put;
    // only the records inside it keep moving.
    if (!streamOn && morph.to === "name" && morphProgress() > 0.6) streamOn = true;
    if (streamOn && streamOpacity < 1) {
      streamOpacity = Math.min(1, streamOpacity + dt / 1.2);
      tubeMat.opacity = 0.14 * streamOpacity;
      pointMat.opacity = streamOpacity;
    }
    stream.visible = streamOpacity > 0.001;
    if (stream.visible) {
      var arr = pgeo.attributes.position.array;
      var now = reduce ? 0 : t * 0.00006;
      for (var q = 0; q < PN; q += 1) {
        var pt = curve.getPointAt((poff[q] + now) % 1);
        arr[q * 3] = pt.x;
        arr[q * 3 + 1] = pt.y;
        arr[q * 3 + 2] = pt.z;
      }
      pgeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  function loop(t) {
    if (document.hidden || !active) {
      running = false;
      last = 0;
      return;
    }
    window.requestAnimationFrame(loop);
    tick(t);
  }

  function start() {
    if (running || !active) return;
    running = true;
    last = 0;
    window.requestAnimationFrame(loop);
  }

  // Called by page-swap.js: the home page arrived without a reload.
  function enter() {
    if (active) return;
    active = true;
    // The tunnel fades in again with every arrival.
    streamOn = false;
    streamOpacity = 0;
    tubeMat.opacity = 0;
    pointMat.opacity = 0;
    resize();
    layoutName();
    arrive(pickArrival());
    tick(performance.now());
    start();
    // The swapped-in hero may still be settling; measure the band again.
    window.setTimeout(fitName, 350);
  }

  // Called by page-swap.js: leaving the home page.
  function leave() {
    active = false;
  }

  window.__partitionScene = {
    enter: enter,
    leave: leave,
    reflow: reflow,
    get morph() {
      return morph;
    },
    progress: morphProgress,
  };

  // Re-sample whenever the font preset changes, and keep retrying until the
  // chosen face has really loaded (the first sample may have used a fallback).
  var syncTimer = 0;

  function syncFont(attempt) {
    window.clearTimeout(syncTimer);
    var font = fontFor();
    var spec = fontSpec(font);
    var changed = sampledFont !== fontKey();
    if (!changed && sampledLoaded) return;
    var apply = function () {
      var loaded = !document.fonts || !document.fonts.check || document.fonts.check(spec);
      if (changed || loaded) reflow();
      if (!loaded && (attempt || 0) < 12) {
        syncTimer = window.setTimeout(function () {
          syncFont((attempt || 0) + 1);
        }, 400);
      }
    };
    if (document.fonts && document.fonts.load) document.fonts.load(spec, NAME).then(apply, apply);
    else window.setTimeout(apply, 300);
  }

  readColors();
  layoutName();
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) start();
  });
  new MutationObserver(function (mutations) {
    window.requestAnimationFrame(readColors);
    if (mutations.some(function (m) { return m.attributeName === "data-ui-font"; })) syncFont(0);
  }).observe(root, { attributes: true, attributeFilter: ["data-code-theme", "data-ui-font", "class"] });
  syncFont(0);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      syncFont(0);
    });
  }

  if (isHome()) {
    active = true;
    // A different arrival each time; slower while the first-visit intro plays.
    if (root.classList.contains("intro-active")) arrive(pickArrival(), 2600);
    else arrive(pickArrival());
    tick(performance.now());
    start();
  }
})();
