// Pixel-mosaic background: big sky-blue fields at the top that break into
// vertical green streaks further down the page. Uses smooth value noise,
// stretched vertically, so neighbouring cells form patches rather than static.
// Deterministic: it looks the same on every visit.
(function () {
  var canvas = document.getElementById("mosaic");
  var ctx = canvas.getContext("2d");

  var BLUE_DEEP  = "#78b3e6";
  var BLUE       = "#8ec2ec";
  var BLUE_LIGHT = "#aed3f1";
  var PALE       = "#d6e6f1";
  var WHITE      = "#ecf1f2";
  var GREENS = ["#d3f0c9", "#b6e7a6", "#98dc82", "#79d05a", "#62c43f"];
  var LILAC  = "#d8bfe9";

  // hashed lattice value noise
  function hash(x, y, s) {
    var h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function noise(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = smooth(x - xi), yf = smooth(y - yi);
    var a = hash(xi, yi, s), b = hash(xi + 1, yi, s);
    var c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }

  function draw() {
    var cell = window.innerWidth < 600 ? 20 : 26;
    canvas.style.height = "0px";
    var h = document.documentElement.scrollHeight;
    var cols = Math.ceil(window.innerWidth / cell);
    var rows = Math.ceil(h / cell);
    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = cols * cell + "px";
    canvas.style.height = rows * cell + "px";

    // how far down the page the green takes over (in rows); ~1.4 screens of blue
    var screenRows = window.innerHeight / cell;
    for (var r = 0; r < rows; r++) {
      var t = r / rows;
      for (var c = 0; c < cols; c++) {
        // coarse field, stretched vertically -> tall streaks
        var n1 = noise(c / 4.5, r / 11, 1);
        // fine detail
        var n2 = noise(c / 1.6, r / 2.2, 2);
        var n3 = hash(c, r, 3);
        // greenness grows with depth; first screen stays mostly blue
        var depth = Math.min(1, Math.max(0, (r - screenRows * 0.45) / (rows - screenRows * 0.45)));
        var g = depth * 1.55 - 0.22 + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.35;
        var col;
        if (n3 < 0.0025) col = LILAC;
        else if (g > 0.38) {
          var gi = Math.floor((g - 0.38) * 6 + (n2 - 0.5) * 1.6);
          col = GREENS[Math.max(0, Math.min(GREENS.length - 1, gi))];
        } else if (g > 0.22) col = n2 > 0.5 ? WHITE : PALE;
        else {
          // inside the blue: horizontal light bands like the reference sky
          var band = noise(c / 7, r / 1.3, 4);
          if (band > 0.74) col = WHITE;
          else if (band > 0.64) col = PALE;
          else if (n2 > 0.66) col = BLUE_LIGHT;
          else if (n2 < 0.3) col = BLUE_DEEP;
          else col = BLUE;
        }
        ctx.fillStyle = col;
        ctx.fillRect(c, r, 1, 1);
      }
    }
  }

  var last = "";
  function redraw() {
    var key = window.innerWidth + "x" + document.querySelector("main").offsetHeight;
    if (key !== last) { last = key; draw(); }
  }
  redraw();
  window.addEventListener("load", redraw);
  if (document.fonts) document.fonts.ready.then(redraw);
  window.addEventListener("resize", function () { clearTimeout(redraw.t); redraw.t = setTimeout(redraw, 150); });
})();
