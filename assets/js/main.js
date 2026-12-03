/* Language switch, menu overlay, key-visual slideshow, clock,
   back-to-top and table-of-contents highlight.
   The initial language is set by a tiny inline script in each page's <head>
   (?lang=en in the URL > saved choice > browser language). */
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- language ---------- */
  function setLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang;
    try { localStorage.setItem("lang", lang); } catch (e) {}
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.setLang === lang));
    });
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.setLang); });
  });
  setLang(root.dataset.lang || "ja");

  /* ---------- menu overlay ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
    document.querySelectorAll(".menu-overlay a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- clock / date (ticker & board) ---------- */
  var DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var d = new Date();
    var date = d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate());
    var full = date + " (" + DAYS[d.getDay()] + ") " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    document.querySelectorAll("[data-clock]").forEach(function (el) { el.textContent = full; });
    document.querySelectorAll("[data-today]").forEach(function (el) { el.textContent = date; });
  }
  tick();
  setInterval(tick, 30000);

  /* ---------- block-tile headings ---------- */
  var heads = document.querySelectorAll("[data-tiles]");
  heads.forEach(function (h) {
    var n = 0;
    h.dataset.tiles.split(" ").forEach(function (w) {
      var word = document.createElement("span");
      word.className = "word";
      w.split("").forEach(function (ch) {
        var t = document.createElement("i");
        t.textContent = ch;
        t.style.setProperty("--n", n++);
        word.appendChild(t);
      });
      h.appendChild(word);
    });
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var tileIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); tileIO.unobserve(en.target); }
      });
    }, { threshold: 0.35 });
    heads.forEach(function (h) { tileIO.observe(h); });
  } else {
    heads.forEach(function (h) { h.classList.add("is-in"); });
  }

  /* ---------- key-visual slideshow + HUD ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll("[data-slides] figure"));
  if (slides.length) {
    var DUR = 6000;
    var stageNo = document.querySelector("[data-stage-no]");
    var stageTitle = document.querySelector("[data-stage-title]");
    var bar = document.querySelector("[data-progress]");
    var toggle = document.querySelector('[data-kv="toggle"]');
    var i = 0, timer = null;
    if (bar) bar.style.setProperty("--dur", DUR + "ms");
    function restartBar() {
      if (!bar) return;
      bar.classList.remove("is-running");
      void bar.offsetWidth;
      if (timer) bar.classList.add("is-running");
    }
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      var img = slides[i].querySelector("img");
      if (img && img.loading === "lazy") img.loading = "eager";
      if (stageNo) stageNo.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
      if (stageTitle) {
        stageTitle.href = slides[i].dataset.href;
        stageTitle.firstChild.nodeValue = slides[i].dataset.title;
      }
    }
    function play() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { show(i + 1); restartBar(); }, DUR);
      setToggle(true); restartBar();
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null; setToggle(false);
      if (bar) bar.classList.remove("is-running");
    }
    function setToggle(playing) {
      if (!toggle) return;
      toggle.setAttribute("aria-pressed", String(playing));
      toggle.setAttribute("aria-label", playing ? "Pause" : "Play");
      toggle.querySelector("[data-icon-pause]").style.display = playing ? "" : "none";
      toggle.querySelector("[data-icon-play]").style.display = playing ? "none" : "";
    }
    document.querySelectorAll("[data-kv]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.kv;
        if (k === "prev") { show(i - 1); if (timer) play(); }
        if (k === "next") { show(i + 1); if (timer) play(); }
        if (k === "toggle") { timer ? stop() : play(); }
      });
    });
    reduceMotion ? stop() : play();
  }

  /* ---------- back to top ---------- */
  var backtop = document.querySelector(".backtop");
  if (backtop) {
    var onScroll = function () { backtop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- intro on load ---------- */
  function ready() { document.body.classList.add("is-ready"); }

  /* ---------- first-visit loading screen (top page only) ---------- */
  var loader = document.getElementById("loader");
  if (loader && root.classList.contains("is-loading")) {
    var TIPS = {
      ja: [
        "50点以上のギミックを、仕様からUnity上のプレイアブルまで自分で作りました。",
        "約120ステージを設計しました。",
        "2週間のゲームジャムから生まれたゲームを、商業タイトルの規模へ広げました。",
        "仕様書を書き込む前に、まず触れるものを作ります。",
        "Steamworks、トレーラー、ローカライズまで。作ったゲームは最後まで届けます。",
        "VR空間のレベルデザインも担当しました。",
        "個人制作では、企画からシナリオ・UI・実装まで一人で作っています。"
      ],
      en: [
        "I took 50+ gimmicks from spec to playable in Unity myself.",
        "I designed around 120 stages.",
        "I helped grow a two-week game jam into a commercial-scale game.",
        "I build something playable before writing the full spec.",
        "Steamworks, trailers, localization — I see my games all the way to players.",
        "I also did level design for VR.",
        "In my personal project, I handle everything from planning and scenario to UI and implementation."
      ]
    };
    loader.querySelectorAll(".loader-tiles i").forEach(function (t, k) { t.style.setProperty("--n", k); });
    var tipEl = loader.querySelector("[data-tip]");
    var pctEl = loader.querySelector("[data-pct]");
    var cells = loader.querySelectorAll(".loader-bar span");
    var tips = TIPS[root.dataset.lang] || TIPS.ja;
    var tipIdx = Math.floor(Math.random() * tips.length);
    function showTip() {
      var em = tipEl.cloneNode(false);
      em.textContent = tips[tipIdx++ % tips.length];
      tipEl.replaceWith(em); tipEl = em;
    }
    showTip();
    var tipTimer = setInterval(showTip, 2200);

    // Real progress: web fonts, the first key-visual image, then the window load event.
    var tasks = 3, doneTasks = 0, shown = 0, finished = false, t0 = Date.now();
    var MIN = 1600, MAX = 6000;
    function taskDone() { doneTasks = Math.min(tasks, doneTasks + 1); }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(taskDone, taskDone);
    var firstImg = document.querySelector("[data-slides] figure img");
    if (firstImg && !firstImg.complete) { firstImg.addEventListener("load", taskDone); firstImg.addEventListener("error", taskDone); } else { taskDone(); }
    if (document.readyState === "complete") taskDone(); else window.addEventListener("load", taskDone);

    function frame() {
      if (finished) return;
      var elapsed = Date.now() - t0;
      var real = doneTasks / tasks;
      var timeCap = Math.min(elapsed / MIN, 1);           // never faster than MIN
      var goal = Math.min(real, timeCap) * 100;
      if (elapsed > MAX) goal = 100;                      // safety net
      shown += (goal - shown) * 0.12 + (goal > shown ? 0.4 : 0);
      if (shown > goal) shown = goal;
      var v = Math.floor(shown);
      pctEl.textContent = ("00" + v).slice(-3);
      cells.forEach(function (c, k) { c.classList.toggle("on", v >= (k + 1) * 10); });
      if (v >= 100) finish();
    }
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(tipTimer);
      clearInterval(loop);
      pctEl.textContent = "100";
      cells.forEach(function (c) { c.classList.add("on"); });
      loader.classList.add("is-done");
      try { sessionStorage.setItem("booted", "1"); } catch (e) {}
      setTimeout(function () {
        loader.classList.add("is-leaving");
        root.classList.remove("is-loading");
        root.classList.add("booted");
        ready();
        setTimeout(function () { loader.remove(); }, 650);
      }, 450);
    }
    function skip() { shown = 100; doneTasks = tasks; finish(); }
    loader.addEventListener("click", skip);
    document.addEventListener("keydown", function onKey() { if (!finished) skip(); document.removeEventListener("keydown", onKey); });
    var loop = setInterval(frame, 30);
  } else {
    if (loader) loader.remove();
    requestAnimationFrame(ready);
    setTimeout(ready, 80); // fallback when rAF is throttled
  }

  /* ---------- scroll reveal (pop in, staggered per parent) ---------- */
  var REVEAL = [
    [".works-intro, .save-slot, .personal-card, .profile-text, .work-cards li, .inventory, .inv-slot, .contact-lead > p, .contact-big, .prompts li, .credits dl > div, .footer-nav", ""],
    [".timeline li, .status-list div, .role-list li", "rv-left"],
    [".personal-grid .game-window, .status-window", "rv-boot"],
    [".block-label, .block > h2, .block > div[lang], .block > p, .stats .stat, .case, .gallery .media, .facts > div", ""]
  ];
  var revealEls = [];
  REVEAL.forEach(function (pair) {
    document.querySelectorAll(pair[0]).forEach(function (el) {
      if (el.classList.contains("rv")) return;
      el.classList.add("rv");
      if (pair[1]) el.classList.add(pair[1]);
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", Math.min(idx, 6) * 80 + "ms");
      revealEls.push(el);
    });
  });
  function settle(el) {
    // drop the animation classes afterwards so hover transforms work again
    el.addEventListener("animationend", function done(e) {
      if (e.target !== el) return;
      el.classList.remove("rv", "rv-left", "rv-boot");
      el.style.removeProperty("--d");
      el.removeEventListener("animationend", done);
    });
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    // Elements hidden with clip-path have no visible area, so the observer never
    // reports them; watch their parent instead and reveal the child from there.
    var watchers = new Map();
    revealEls.forEach(function (el) {
      var target = el.classList.contains("rv-boot") ? el.parentNode : el;
      if (!watchers.has(target)) watchers.set(target, []);
      watchers.get(target).push(el);
    });
    var rvIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        (watchers.get(en.target) || []).forEach(function (el) {
          settle(el);
          el.classList.add("is-shown");
          if (el.classList.contains("stat")) countUp(el);
        });
        rvIO.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    watchers.forEach(function (els, target) { rvIO.observe(target); });
  } else {
    revealEls.forEach(function (el) { el.classList.remove("rv", "rv-left", "rv-boot"); el.classList.add("is-shown"); });
  }

  /* ---------- count-up for achievement numbers ---------- */
  function countUp(stat) {
    var num = stat.querySelector(".num");
    if (!num || num.classList.contains("todo")) return;
    if (!num.dataset.final) num.dataset.final = num.textContent.replace(/\s+/g, "");
    var node = Array.prototype.find.call(num.childNodes, function (n) { return n.nodeType === 3 && /\d/.test(n.nodeValue); });
    if (!node) return;
    var m = node.nodeValue.match(/^(\D*)(\d+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[2], 10), t0 = null, DUR = 900;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / DUR, 1), eased = 1 - Math.pow(1 - k, 3);
      node.nodeValue = m[1] + Math.round(target * eased) + m[3];
      if (k < 1) requestAnimationFrame(step);
    }
    node.nodeValue = m[1] + "0" + m[3];
    requestAnimationFrame(step);
  }

  /* ---------- page transition: NOW LOADING wipe ---------- */
  if (!reduceMotion) {
    var wipe = document.createElement("div");
    wipe.className = "page-wipe";
    wipe.setAttribute("aria-hidden", "true");
    wipe.innerHTML = '<span class="pw-text">NOW LOADING<i>_</i></span><span class="pw-bar"><b></b></span>';
    var arrived = false;
    try { arrived = sessionStorage.getItem("wipe") === "1"; sessionStorage.removeItem("wipe"); } catch (e) {}
    if (arrived) { wipe.style.transition = "none"; wipe.classList.add("is-covering"); }
    document.body.appendChild(wipe);
    if (arrived) {
      void wipe.offsetWidth; // commit the covered state before animating out
      wipe.style.transition = "";
      setTimeout(function () {
        wipe.classList.add("is-leaving");
        setTimeout(function () { wipe.classList.remove("is-covering", "is-leaving"); }, 520);
      }, 120);
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.protocol.indexOf("http") !== 0) return;
      if (url.pathname === location.pathname) return; // same page (hash links)
      e.preventDefault();
      try { sessionStorage.setItem("wipe", "1"); } catch (err) {}
      wipe.classList.remove("is-leaving");
      wipe.classList.add("is-covering");
      setTimeout(function () { location.href = url.href; }, 480);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) wipe.classList.remove("is-covering", "is-leaving");
    });
  }

  /* ---------- click effect: little blocks burst out like a hit ---------- */
  if (!reduceMotion && document.body.animate) {
    var fx = document.createElement("div");
    fx.className = "fx-layer";
    fx.setAttribute("aria-hidden", "true");
    document.body.appendChild(fx);
    var FX_COLORS = ["var(--signal)", "var(--ultra)", "var(--pink)", "#fff"];
    document.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.pointerType === "pen") return;
      var x = e.clientX, y = e.clientY;
      var ring = document.createElement("span");
      ring.className = "fx-ring";
      ring.style.transform = "translate(" + x + "px," + y + "px)";
      fx.appendChild(ring);
      ring.animate([
        { transform: "translate(" + x + "px," + y + "px) scale(.4) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + x + "px," + y + "px) scale(2.4) rotate(30deg)", opacity: 1, offset: .55 },
        { transform: "translate(" + x + "px," + y + "px) scale(3.2) rotate(45deg)", opacity: 0 }
      ], { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = function () { ring.remove(); };
      var n = 8, base = Math.random() * Math.PI;
      for (var k = 0; k < n; k++) {
        var bit = document.createElement("span");
        bit.className = "fx-bit";
        bit.style.background = FX_COLORS[k % FX_COLORS.length];
        var ang = base + (k / n) * Math.PI * 2 + (Math.random() - .5) * .5;
        var dist = 34 + Math.random() * 30;
        var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
        var rot = (Math.random() - .5) * 360;
        fx.appendChild(bit);
        bit.animate([
          { transform: "translate(" + x + "px," + y + "px) scale(1.2) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + (x + dx * .85) + "px," + (y + dy * .85) + "px) scale(1) rotate(" + rot * .7 + "deg)", opacity: 1, offset: .65 },
          { transform: "translate(" + (x + dx) + "px," + (y + dy + 14) + "px) scale(.3) rotate(" + rot + "deg)", opacity: 0 }
        ], { duration: 520 + Math.random() * 160, easing: "cubic-bezier(.15,.7,.35,1)" }).onfinish = (function (b) { return function () { b.remove(); }; })(bit);
      }
    }, { passive: true });
  }

  /* ---------- achievement toasts ---------- */
  var toastBox = null, toastQueue = [], toastBusy = false;
  function toast(title, value) {
    toastQueue.push([title, value]);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    var item = toastQueue.shift();
    if (!item) { toastBusy = false; return; }
    toastBusy = true;
    if (!toastBox) {
      toastBox = document.createElement("div");
      toastBox.className = "toasts";
      toastBox.setAttribute("role", "status");
      toastBox.setAttribute("aria-live", "polite");
      document.body.appendChild(toastBox);
    }
    var t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<span class="ico" aria-hidden="true">🏆</span><div><small>ACHIEVEMENT UNLOCKED</small><b></b></div>';
    var b = t.querySelector("b");
    if (item[1]) { var em = document.createElement("em"); em.textContent = item[1]; b.appendChild(em); }
    b.appendChild(document.createTextNode(item[0]));
    toastBox.appendChild(t);
    setTimeout(function () {
      t.classList.add("is-out");
      setTimeout(function () { t.remove(); nextToast(); }, 350);
    }, 2600);
  }
  function inLang(el) {
    var span = el.querySelector('[lang="' + root.dataset.lang + '"]');
    return (span || el).textContent.trim();
  }

  /* ---------- work pages: EXP gauge + achievements ---------- */
  var layout = document.querySelector(".work-layout");
  if (layout) {
    var exp = document.createElement("div");
    exp.className = "exp";
    exp.setAttribute("aria-hidden", "true");
    exp.innerHTML = "<b></b>";
    var chip = document.createElement("div");
    chip.className = "exp-chip";
    chip.setAttribute("aria-hidden", "true");
    chip.innerHTML = '<span class="lv">LV.0</span><span class="pct">EXP 0%</span>';
    document.body.appendChild(exp);
    document.body.appendChild(chip);
    var fill = exp.querySelector("b"), lvEl = chip.querySelector(".lv"), pctEl2 = chip.querySelector(".pct");
    var cases = Array.prototype.slice.call(document.querySelectorAll(".case"));
    var level = 0, completed = false;
    function onRead() {
      var start = layout.offsetTop - window.innerHeight * 0.5;
      var end = layout.offsetTop + layout.offsetHeight - window.innerHeight;
      var k = Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
      fill.style.transform = "scaleX(" + k + ")";
      pctEl2.textContent = "EXP " + Math.round(k * 100) + "%";
      chip.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.5);
      // one level per case study passed
      var lv = cases.filter(function (c) { return c.getBoundingClientRect().bottom < window.innerHeight * 0.6; }).length;
      if (lv !== level) {
        level = lv;
        lvEl.textContent = "LV." + lv;
        lvEl.classList.remove("is-up"); void lvEl.offsetWidth; lvEl.classList.add("is-up");
      }
      if (k >= 0.995 && !completed) {
        completed = true;
        chip.classList.add("is-max");
        lvEl.textContent = "MAX";
        toast(root.dataset.lang === "en" ? "Read the whole case study" : "ケーススタディを読破", "");
      }
    }
    window.addEventListener("scroll", onRead, { passive: true });
    window.addEventListener("resize", onRead);
    onRead();

    var stats = document.querySelector(".stats");
    if (stats && "IntersectionObserver" in window) {
      var statIO = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        statIO.disconnect();
        stats.querySelectorAll(".stat").forEach(function (st, k) {
          var num = st.querySelector(".num");
          if (!num || num.classList.contains("todo")) return;
          var value = num.dataset.final || num.textContent.replace(/\s+/g, "");
          var label = inLang(st.querySelector(".label"));
          setTimeout(function () { toast(label, value); }, 700 + k * 200);
        });
      }, { threshold: 0.6 });
      statIO.observe(stats);
    }
  }

  /* ---------- career stage map: draw the road through the nodes ---------- */
  var map = document.querySelector("[data-map]");
  if (map) {
    var svg = map.querySelector(".map-path");
    var line = map.querySelector(".map-line");
    var reveal = map.querySelector(".map-reveal");
    function drawRoad() {
      var box = map.getBoundingClientRect();
      var pts = Array.prototype.map.call(map.querySelectorAll(".node-dot"), function (d) {
        var r = d.getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
      if (pts.length < 2) return;
      svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
      var d = "M" + pts[0][0] + " " + pts[0][1];
      for (var k = 1; k < pts.length; k++) {
        var a = pts[k - 1], b = pts[k], dx = b[0] - a[0], dy = b[1] - a[1];
        if (Math.abs(dx) >= Math.abs(dy)) {
          d += " C" + (a[0] + dx / 2) + " " + a[1] + " " + (a[0] + dx / 2) + " " + b[1] + " " + b[0] + " " + b[1];
        } else {
          d += " C" + a[0] + " " + (a[1] + dy / 2) + " " + b[0] + " " + (b[1] - dy / 2) + " " + b[0] + " " + b[1];
        }
      }
      line.setAttribute("d", d);
      reveal.setAttribute("d", d);
    }
    drawRoad();
    window.addEventListener("resize", drawRoad);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawRoad);
    window.addEventListener("load", drawRoad);
    if ("IntersectionObserver" in window && !reduceMotion) {
      var mapIO = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { drawRoad(); map.classList.add("is-drawn"); mapIO.disconnect(); }
      }, { threshold: 0.3 });
      mapIO.observe(map);
    } else {
      map.classList.add("is-drawn");
    }
  }

  /* ---------- 404: CONTINUE? countdown ---------- */
  var count = document.querySelector("[data-count]");
  if (count) {
    var c = parseInt(count.textContent, 10) || 9;
    var cTimer = setInterval(function () {
      c -= 1;
      count.textContent = c;
      count.classList.remove("tick"); void count.offsetWidth; count.classList.add("tick");
      if (c <= 0) {
        clearInterval(cTimer);
        document.querySelector("[data-continue]").classList.add("is-zero");
      }
    }, 1000);
  }

  /* ---------- YouTube when opened as a local file ----------
     Embedded players refuse to play from file:// pages, so show the
     thumbnail as a link to YouTube instead. */
  if (location.protocol === "file:") {
    document.querySelectorAll('iframe[src*="youtube"]').forEach(function (f) {
      var m = f.src.match(/embed\/([\w-]{11})/);
      if (!m) return;
      var a = document.createElement("a");
      a.className = "yt-fallback";
      a.href = "https://www.youtube.com/watch?v=" + m[1];
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = '<img src="https://img.youtube.com/vi/' + m[1] + '/hqdefault.jpg" alt=""><span>▶ YouTube</span>';
      f.replaceWith(a);
    });
  }

  /* ---------- table-of-contents highlight ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (!links.length || !("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove("active"); });
      var a = byId[en.target.id];
      if (a) a.classList.add("active");
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) io.observe(el);
  });
})();
