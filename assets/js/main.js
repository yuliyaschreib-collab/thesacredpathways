/* =============================================================
   THE SACRED PATHWAYS — main.js
   Five small, independent pieces:
     A. Page fades (load fade-in, crossfade-out before navigating)
     B. The lotus navigation on the homepage
     C. The "Latest" list, read from assets/data/latest.json
     D. The "next gathering" line at the foot of the home page
     E. The journey roadmap on the Books page, drawn from journey.json
   Each starts only if the element it needs is on the page.
   Plain vanilla JavaScript. No libraries, no build step.
   ============================================================= */
(function () {
  "use strict";

  // Respect the visitor's motion preference. When reduced motion is
  // on, everything appears instantly and we never delay navigation.
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* -----------------------------------------------------------
     A. PAGE FADES
     The <body> carries class "fade". We add "is-ready" on load so
     the page fades in, and "is-leaving" before navigating so it
     fades out — a gentle crossfade between pages.
     ----------------------------------------------------------- */
  function initPageFade() {
    var body = document.body;

    // Fade in on load (next frame so the transition is seen).
    requestAnimationFrame(function () {
      body.classList.add("is-ready");
    });

    if (reduceMotion) return; // navigate instantly; no fade-out

    // Intercept internal navigation to fade out first.
    document.addEventListener("click", function (e) {
      // Only plain left-clicks, no modifier keys.
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      var link = e.target.closest ? e.target.closest("a") : null;
      if (!link) return;

      var href = link.getAttribute("href");
      if (!href) return;

      // Skip anchors, new tabs, downloads, and non-page protocols.
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      if (href.charAt(0) === "#") return;
      if (/^(mailto:|tel:|sms:)/i.test(href)) return;

      // Skip links that leave this site.
      var dest = new URL(href, window.location.href);
      if (dest.origin !== window.location.origin) return;
      // Skip same-page hash links.
      if (
        dest.pathname === window.location.pathname &&
        dest.hash &&
        dest.search === window.location.search
      ) {
        return;
      }

      e.preventDefault();
      navigateWithFade(dest.href);
    });

    // If the visitor returns via the back button, restore visibility.
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted) {
        body.classList.remove("is-leaving");
        body.classList.add("is-ready");
      }
    });
  }

  function navigateWithFade(url) {
    var body = document.body;
    var done = false;
    function go() {
      if (done) return;
      done = true;
      window.location.href = url;
    }
    body.classList.add("is-leaving");
    body.addEventListener("transitionend", go, { once: true });
    // Safety net in case transitionend never fires.
    window.setTimeout(go, 900);
  }


  /* -----------------------------------------------------------
     B. THE LOTUS NAVIGATION (homepage only)
     The five gold petals at the base of the lotus are separate
     layers. A transparent "hit" surface on top maps a pointer
     position to the correct petal by its angle from the lotus
     base, then illuminates that petal and reveals its label.

       far left   -> Art          (oleft)
       inner left -> Psychology   (ileft)
       center     -> Spirituality (center)
       inner right-> Pilgrimages  (iright)
       far right  -> Books        (oright)
     ----------------------------------------------------------- */
  function initLotus() {
    var lotus = document.getElementById("lotus");
    if (!lotus) return; // not the homepage

    var hit = document.getElementById("lotus-hit");
    var petals = lotus.querySelectorAll(".lotus__petal");
    var labels = lotus.querySelectorAll(".lotus__label");

    // The point where the petals converge, as a fraction of the
    // square, plus the ring of radius they occupy. Matched to art.
    var APEX_X = 0.5;
    var APEX_Y = 0.861;
    var R_MIN = 0.012;
    var R_MAX = 0.2;

    var hasHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    var active = null;

    // Slow page-load fade of the whole symbol (once).
    requestAnimationFrame(function () {
      lotus.classList.add("is-ready");
    });

    // FIX 2a — a one-time welcome demo. After the symbol has faded in,
    // each petal lifts a little and shows its name, left to right, then
    // settles. It stops at once if the visitor starts exploring, and is
    // skipped entirely when reduced motion is preferred.
    if (!reduceMotion) playIntroDemo();

    function playIntroDemo() {
      var order = ["oleft", "ileft", "center", "iright", "oright"];
      var timers = [];
      var stopped = false;

      function setDemo(id, on) {
        petals.forEach(function (p) {
          if (p.dataset.id === id) p.classList.toggle("is-demo", on);
        });
        labels.forEach(function (l) {
          if (l.dataset.id === id) l.classList.toggle("is-demo", on);
        });
      }

      function stopDemo() {
        if (stopped) return;
        stopped = true;
        timers.forEach(function (t) { clearTimeout(t); });
        order.forEach(function (id) { setDemo(id, false); });
        hit.removeEventListener("pointerdown", stopDemo);
        hit.removeEventListener("pointermove", stopDemo);
      }

      // The visitor taking over ends the show immediately.
      hit.addEventListener("pointerdown", stopDemo);
      hit.addEventListener("pointermove", stopDemo);
      labels.forEach(function (l) { l.addEventListener("focus", stopDemo); });

      // Wait out the 1400ms fade-in, then step through the petals.
      var START = 1700, STEP = 620, HOLD = 560;
      order.forEach(function (id, i) {
        timers.push(setTimeout(function () {
          if (!stopped) setDemo(id, true);
        }, START + i * STEP));
        timers.push(setTimeout(function () {
          setDemo(id, false);
        }, START + i * STEP + HOLD));
      });
      timers.push(setTimeout(stopDemo, START + order.length * STEP + HOLD));
    }

    // Which petal sector does a fractional point fall in?
    function sectorAt(fx, fy) {
      var dx = fx - APEX_X;
      var dy = fy - APEX_Y;
      var r = Math.sqrt(dx * dx + dy * dy);
      if (r < R_MIN || r > R_MAX) return null; // outside the petals
      var ang = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = up, + = right
      if (ang >= -22 && ang <= 22) return "center";
      if (ang > 22 && ang <= 55) return "iright";
      if (ang < -22 && ang >= -55) return "ileft";
      if (ang > 55 && ang <= 118) return "oright";
      if (ang < -55 && ang >= -118) return "oleft";
      return null;
    }

    function pointToSector(clientX, clientY) {
      var rect = lotus.getBoundingClientRect();
      return sectorAt(
        (clientX - rect.left) / rect.width,
        (clientY - rect.top) / rect.height
      );
    }

    // Bloom one petal (and its fuller-leaf overlay) and reveal its label.
    function setActive(id) {
      if (id === active) return;
      active = id;
      petals.forEach(function (p) {
        p.classList.toggle("is-active", p.dataset.id === id);
      });
      labels.forEach(function (l) {
        l.classList.toggle("is-active", l.dataset.id === id);
      });
    }

    // Navigate to a petal's pathway (with the page fade).
    function go(id) {
      if (!id) return;
      var label = lotus.querySelector('.lotus__label[data-id="' + id + '"]');
      if (!label) return;
      var href = label.getAttribute("href");
      if (reduceMotion) {
        window.location.href = href;
      } else {
        navigateWithFade(new URL(href, window.location.href).href);
      }
    }

    if (hasHover) {
      // Mouse: hover illuminates, click navigates.
      hit.addEventListener("pointermove", function (e) {
        setActive(pointToSector(e.clientX, e.clientY));
      });
      hit.addEventListener("pointerleave", function () {
        setActive(null);
      });
      hit.addEventListener("click", function (e) {
        var id = pointToSector(e.clientX, e.clientY);
        if (id) go(id);
      });
    } else {
      // Touch: the labels are always visible (see the CSS), so one
      // tap on a petal lights it up and navigates straight away.
      hit.addEventListener("click", function (e) {
        var id = pointToSector(e.clientX, e.clientY);
        if (!id) {
          setActive(null);
          return;
        }
        setActive(id);
        go(id);
      });
    }

    // Keyboard: the labels are real links. Focusing one illuminates
    // its petal; Enter follows the link (handled by the page fade).
    labels.forEach(function (l) {
      l.addEventListener("focus", function () {
        setActive(l.dataset.id);
      });
      l.addEventListener("blur", function () {
        if (active === l.dataset.id) setActive(null);
      });
    });
  }


  /* -----------------------------------------------------------
     C. THE "LATEST" LIST
     Reads a small JSON file and renders a subdued list into any
     element with id="latest". Yulia edits assets/data/latest.json
     by hand; no server or API is involved.
     ----------------------------------------------------------- */
  function initLatest() {
    var host = document.getElementById("latest");
    if (!host) return;

    var src = host.getAttribute("data-src") || "../assets/data/latest.json";

    fetch(src, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then(function (data) {
        var items = (data && data.items) || [];
        if (!items.length) {
          host.hidden = true;
          return;
        }
        renderLatest(host, items);
      })
      .catch(function () {
        // If the file is missing or unreadable, simply show nothing.
        host.hidden = true;
      });
  }

  function renderLatest(host, items) {
    var heading = document.createElement("p");
    heading.className = "latest__title";
    heading.textContent = "Latest";
    host.appendChild(heading);

    items.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "latest__item";

      if (item.date) {
        var date = document.createElement("span");
        date.className = "latest__date";
        date.textContent = item.date;
        row.appendChild(date);
      }

      var link = document.createElement("a");
      link.className = "latest__link";
      link.href = item.url || "#";
      link.textContent = item.title || "Untitled";
      row.appendChild(link);

      host.appendChild(row);
    });
  }


  /* -----------------------------------------------------------
     D. "NEXT GATHERING" (homepage only)
     Reads the single "nextGathering" entry from latest.json and
     renders one soft line at the foot of the homepage. Hidden if
     there is no upcoming gathering listed.
     ----------------------------------------------------------- */
  function initNextGathering() {
    var host = document.getElementById("home-next");
    if (!host) return;

    var src = host.getAttribute("data-src") || "assets/data/latest.json";

    fetch(src, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then(function (data) {
        var g = data && data.nextGathering;
        if (!g || !(g.title || g.date || g.place)) {
          host.hidden = true;
          return;
        }
        var detail = [g.title, g.date].filter(Boolean).join("  ·  ");

        var label = document.createElement("span");
        label.className = "label";
        label.textContent = "Next gathering  ·  ";

        var link = document.createElement("a");
        link.href = g.url || "#";
        link.textContent = detail;

        host.textContent = "";
        host.appendChild(label);
        host.appendChild(link);
        host.hidden = false;
      })
      .catch(function () {
        host.hidden = true;
      });
  }


  /* -----------------------------------------------------------
     E. THE JOURNEY ROADMAP (Books page)
     Reads assets/data/journey.json and lays out the walk as maps:
     first the whole road (Canterbury to Rome), then one map for
     each of the six parts of the book. The maps are the coloured
     artwork; a clickable point sits on every town. Touch a point
     to open its photographs, the day, the distance, and where the
     night was spent. On the whole-road map, touching a point jumps
     to that part below.

     To change a town's photos, replace the numbered files
     (01.jpg, 02.jpg …) in its folder under
     assets/img/journey/stages/. Add ?check=1 to the address for a
     report on the data.
     ----------------------------------------------------------- */
  function initJourney() {
    var host = document.getElementById("journey");
    if (!host) return;

    var src = host.getAttribute("data-src") || "../assets/data/journey.json";
    var base = host.getAttribute("data-base");
    if (base === null) base = "../";

    fetch(src, { cache: "no-cache" })
      .then(function (res) { if (!res.ok) throw new Error("not found"); return res.json(); })
      .then(function (data) {
        var stops = (data && data.stops) || [];
        var parts = (data && data.parts) || [];
        var maps = (data && data.maps) || {};
        if (!stops.length || !maps.parts) { renderJourneyFallback(host); return; }

        var lightbox = buildLightbox(base);
        document.body.appendChild(lightbox.el);

        // The whole-road map, with points that jump to each part.
        if (maps.overview && data.overviewPoints) {
          host.appendChild(buildOverview(maps.overview, data.overviewPoints, parts, base));
        }
        // One map per part, with a point on every town.
        parts.forEach(function (part) {
          var mine = stops.filter(function (s) { return s.part === part.part; });
          if (!mine.length || !maps.parts[part.part]) return;
          host.appendChild(buildPartMap(part, mine, maps.parts[part.part], base, lightbox));
        });

        if (/(^|[?&])check/.test(location.search)) runJourneyChecks(stops, base);
      })
      .catch(function () { renderJourneyFallback(host); });
  }

  function makeEl(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderJourneyFallback(host) {
    host.appendChild(makeEl("p", "journey__fallback", "The journey map is on its way."));
  }

  function sectionHead(part) {
    var head = makeEl("div", "journey-section__head");
    if (part.part) head.appendChild(makeEl("p", "journey-section__part", "Part " + part.part));
    head.appendChild(makeEl("h2", "journey-section__title", part.title));
    var meta = [part.region, part.dates].filter(Boolean).join("  ·  ");
    if (meta) head.appendChild(makeEl("p", "journey-section__meta", meta));
    return head;
  }

  // A framed map image with an overlay layer for the clickable points.
  function mapFrame(imgSrc, alt) {
    var frame = makeEl("div", "vfmap");
    var img = document.createElement("img");
    img.className = "vfmap__img";
    img.src = imgSrc;
    img.alt = alt;
    img.loading = "lazy";
    frame.appendChild(img);
    var pins = makeEl("div", "vfmap__pins");
    frame.appendChild(pins);
    return { frame: frame, pins: pins };
  }

  function buildOverview(mapPath, points, parts, base) {
    var wrap = makeEl("section", "journey-section");
    wrap.appendChild(sectionHead({ title: "The whole road", region: "Canterbury to Rome", dates: "Ninety days on foot" }));
    var m = mapFrame(base + mapPath, "The whole Via Francigena, Canterbury to Rome");
    points.forEach(function (p) {
      var part = parts.filter(function (x) { return x.part === p.part; })[0];
      var title = part ? "Part " + part.part + " · " + part.title : "Part " + p.part;
      var b = makeEl("button", "vfpin vfpin--jump");
      b.type = "button";
      b.style.left = (p.x * 100) + "%";
      b.style.top = (p.y * 100) + "%";
      b.setAttribute("aria-label", "Jump to " + title);
      b.appendChild(makeEl("span", "vfpin__label", title));
      b.addEventListener("click", function () {
        var target = document.getElementById("part-" + p.part);
        if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
      m.pins.appendChild(b);
    });
    wrap.appendChild(m.frame);
    return wrap;
  }

  function buildPartMap(part, stops, mapPath, base, lightbox) {
    var wrap = makeEl("section", "journey-section");
    wrap.id = "part-" + part.part;
    wrap.appendChild(sectionHead(part));
    var m = mapFrame(base + mapPath, "Route map — " + part.title);
    stops.forEach(function (s) {
      if (s.mx == null || s.my == null) return;
      var b = makeEl("button", "vfpin" + (s.drawn ? "" : " vfpin--added"));
      b.type = "button";
      b.style.left = (s.mx * 100) + "%";
      b.style.top = (s.my * 100) + "%";
      b.setAttribute("aria-label", pinLabel(s));
      b.appendChild(makeEl("span", "vfpin__label", s.name));
      b.addEventListener("click", function () { lightbox.open(s, b); });
      m.pins.appendChild(b);
    });
    wrap.appendChild(m.frame);
    return wrap;
  }

  function pinLabel(s) {
    var bits = [s.name];
    if (s.dayNum) bits.push("day " + s.dayNum);
    else if (s.days && s.days !== "start") bits.push("day " + String(s.days).replace("–", " to "));
    bits.push(s.photos ? s.photos + " photographs" : "details");
    return bits.join(", ");
  }

  // "Day 77 · Stage 90" (or the two-day / rest-day variants).
  function dayLine(s) {
    var line = [];
    if (s.dayNum) {
      line.push("Day " + s.dayNum);
      if (s.stages) line.push((/[–-]/.test(s.stages) ? "Stages " : "Stage ") + s.stages);
    } else if (s.days === "start") { line.push("The beginning"); }
    else if (s.days) { line.push("Day " + s.days); }
    if (s.km) line.push(s.km + " km");
    else if (s.leg === "ferry") line.push("by sea");
    return line.join("  ·  ");
  }

  /* ---- The photo lightbox (shared by every map) ---------------- */
  function buildLightbox(base) {
    var el = makeEl("div", "vflb");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");

    var backdrop = makeEl("div", "vflb__backdrop");
    var dialog = makeEl("div", "vflb__dialog");
    var stage = makeEl("div", "vflb__stage");
    var img = document.createElement("img");
    img.className = "vflb__img";
    img.alt = "";
    var prev = makeEl("button", "vflb__nav vflb__nav--prev", "‹");
    var next = makeEl("button", "vflb__nav vflb__nav--next", "›");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous photograph");
    next.setAttribute("aria-label", "Next photograph");
    var close = makeEl("button", "vflb__close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    var counter = makeEl("p", "vflb__counter");
    var plate = makeEl("div", "vflb__plate", "A photograph is on its way.");
    stage.appendChild(img);
    stage.appendChild(plate);
    stage.appendChild(prev);
    stage.appendChild(next);

    var cap = makeEl("div", "vflb__caption");
    var capName = makeEl("h3", "vflb__name");
    var capMeta = makeEl("p", "vflb__meta");
    var capRoute = makeEl("p", "vflb__route");
    var capWhere = makeEl("p", "vflb__meta");
    var capStay = makeEl("p", "vflb__stay");
    var capNote = makeEl("p", "vflb__note");
    cap.appendChild(capName); cap.appendChild(capMeta); cap.appendChild(capRoute); cap.appendChild(capWhere);
    cap.appendChild(capStay); cap.appendChild(capNote); cap.appendChild(counter);

    dialog.appendChild(close);
    dialog.appendChild(stage);
    dialog.appendChild(cap);
    el.appendChild(backdrop);
    el.appendChild(dialog);

    var state = { list: [], i: 0, opener: null };

    function render() {
      var n = state.list.length;
      if (n) {
        img.src = state.list[state.i];
        img.style.display = "";
        plate.style.display = "none";
        counter.textContent = (state.i + 1) + " / " + n;
        counter.style.display = "";
      } else {
        img.style.display = "none";
        plate.style.display = "";
        counter.style.display = "none";
      }
      var many = n > 1;
      prev.style.display = next.style.display = many ? "" : "none";
    }
    function show(i) { state.i = (i + state.list.length) % state.list.length; render(); }

    function open(stop, opener) {
      state.opener = opener || null;
      state.list = [];
      for (var k = 1; k <= (stop.photos || 0); k++) {
        var nn = k < 10 ? "00" + k : k < 100 ? "0" + k : "" + k;
        state.list.push(base + "assets/img/journey/stages/" + stop.slug + "/" + nn + ".webp");
      }
      state.i = 0;
      capName.textContent = stop.name;
      capMeta.textContent = dayLine(stop);
      if (stop.kmSuspect) capMeta.className = "vflb__meta vflb__meta--suspect"; else capMeta.className = "vflb__meta";
      // the day's walk, town to town (skip if it's just this town's name)
      capRoute.textContent = (stop.route && stop.route !== stop.name) ? stop.route : "";
      capRoute.style.display = capRoute.textContent ? "" : "none";
      capWhere.textContent = [stop.country, stop.month].filter(Boolean).join("  ·  ");
      capStay.textContent = stop.stay || "";
      capStay.style.display = stop.stay ? "" : "none";
      capNote.textContent = stop.note || "";
      capNote.style.display = stop.note ? "" : "none";
      render();
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
      document.body.classList.add("vflb-lock");
      close.focus();
    }
    function hide() {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      document.body.classList.remove("vflb-lock");
      img.src = "";
      if (state.opener) state.opener.focus();
    }

    prev.addEventListener("click", function () { show(state.i - 1); });
    next.addEventListener("click", function () { show(state.i + 1); });
    close.addEventListener("click", hide);
    backdrop.addEventListener("click", hide);
    document.addEventListener("keydown", function (e) {
      if (!el.classList.contains("is-open")) return;
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowLeft" && state.list.length > 1) show(state.i - 1);
      else if (e.key === "ArrowRight" && state.list.length > 1) show(state.i + 1);
    });

    return { el: el, open: open };
  }

  /* ---- Data check, run only with ?check=1 in the address ------- */
  function runJourneyChecks(stops, base) {
    var BOX = { "England": [50.8, 51.5, 0.9, 1.5], "France": [45.8, 51.1, 1.5, 7.2],
      "Switzerland": [45.8, 47.0, 5.9, 7.9], "Italy": [41.8, 45.9, 7.0, 12.6], "Vatican City": [41.88, 41.93, 12.42, 12.49] };
    function gc(a, b) { var R = 6371, r = Math.PI / 180;
      var dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
      var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
      return 2 * R * Math.asin(Math.sqrt(h)); }
    var problems = [];
    stops.forEach(function (s, i) {
      if (typeof s.lat !== "number" || typeof s.lon !== "number") { problems.push(s.name + ": no coordinates"); return; }
      var b = BOX[s.country];
      if (!b) problems.push(s.name + ": country not recognised — " + s.country);
      else if (s.lat < b[0] || s.lat > b[1] || s.lon < b[2] || s.lon > b[3]) problems.push(s.name + ": " + s.lat + "," + s.lon + " is outside " + s.country);
      if (s.mx == null || s.my == null) problems.push(s.name + ": no position on its map");
      if (!s.photos) problems.push(s.name + ": no photographs yet");
      if (i && !s.leg && s.km && !s.kmSuspect) { var p = stops[i - 1], d = gc(p, s), ratio = s.km / d;
        var multi = /[–-]/.test(String(s.days));
        if (ratio < 0.95) problems.push(p.name + " → " + s.name + ": logged " + s.km + " km but straight line is " + d.toFixed(1) + " km");
        else if (!multi && ratio > 2.4) problems.push(p.name + " → " + s.name + ": " + s.km + " km is far for a " + d.toFixed(1) + " km straight line"); }
    });
    console.log("journey check — " + stops.length + " places, " + problems.length + " thing(s) to look at");
    problems.forEach(function (p) { console.warn("  " + p); });
  }


  /* -----------------------------------------------------------
     F. THE ART RIVER (Art page)
     Reads assets/data/art.json and lays the artwork down the page
     like stepping stones across water (styling in style.css,
     section 14). Images open larger in a lightbox that reuses the
     .vflb styles; the film plays in place with its own controls.
     To add or remove pieces, edit art.json and drop the media
     into assets/img/art/.
     ----------------------------------------------------------- */
  function initArtRiver() {
    var host = document.getElementById("art-river");
    if (!host) return;

    var src = host.getAttribute("data-src") || "../assets/data/art.json";
    var base = host.getAttribute("data-base");
    if (base === null) base = "../";

    fetch(src, { cache: "no-cache" })
      .then(function (res) { if (!res.ok) throw new Error("not found"); return res.json(); })
      .then(function (data) {
        var items = (data && data.items) || [];
        if (!items.length) return;

        var images = [];                    // lightbox list (images only)
        var lightbox = buildArtLightbox(images);
        document.body.appendChild(lightbox.el);

        var flow = makeEl("ol", "river__flow");
        items.forEach(function (item) {
          var stone = makeEl("li", "river__stone");

          if (item.type === "video") {
            // The film plays in place: tap to play, native controls.
            var fig = makeEl("figure", "river__media");
            var video = document.createElement("video");
            video.src = base + item.src;
            video.muted = true;
            video.loop = true;
            video.controls = true;
            video.preload = "metadata";
            video.setAttribute("playsinline", "");
            fig.appendChild(video);
            stone.appendChild(fig);
          } else {
            var idx = images.length;
            images.push(base + item.src);
            var btn = makeEl("button", "river__media");
            btn.type = "button";
            btn.setAttribute("aria-label",
              "View artwork " + (idx + 1) + " larger");
            var img = document.createElement("img");
            img.src = base + item.src;
            img.loading = "lazy";
            img.decoding = "async";
            img.alt = "";
            btn.appendChild(img);
            btn.addEventListener("click", function () {
              lightbox.open(idx, btn);
            });
            stone.appendChild(btn);
          }
          flow.appendChild(stone);
        });
        host.appendChild(flow);
      })
      .catch(function () { /* no gallery data — leave the page quiet */ });
  }

  /* A lean image lightbox for the river, dressed in the existing
     .vflb styles: backdrop, arrows, close, Escape, and a counter. */
  function buildArtLightbox(list) {
    var el = makeEl("div", "vflb");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");

    var backdrop = makeEl("div", "vflb__backdrop");
    var dialog = makeEl("div", "vflb__dialog");
    var stage = makeEl("div", "vflb__stage");
    var img = document.createElement("img");
    img.className = "vflb__img";
    img.alt = "";
    var prev = makeEl("button", "vflb__nav vflb__nav--prev", "‹");
    var next = makeEl("button", "vflb__nav vflb__nav--next", "›");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous artwork");
    next.setAttribute("aria-label", "Next artwork");
    var close = makeEl("button", "vflb__close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    var counter = makeEl("p", "vflb__counter");

    stage.appendChild(img);
    stage.appendChild(prev);
    stage.appendChild(next);
    dialog.appendChild(close);
    dialog.appendChild(stage);
    dialog.appendChild(counter);
    el.appendChild(backdrop);
    el.appendChild(dialog);

    var state = { i: 0, opener: null };

    function render() {
      img.src = list[state.i];
      counter.textContent = (state.i + 1) + " / " + list.length;
      prev.style.display = next.style.display = list.length > 1 ? "" : "none";
    }
    function show(i) { state.i = (i + list.length) % list.length; render(); }
    function open(i, opener) {
      state.opener = opener || null;
      show(i);
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
      document.body.classList.add("vflb-lock");
      close.focus();
    }
    function hide() {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      document.body.classList.remove("vflb-lock");
      img.src = "";
      if (state.opener) state.opener.focus();
    }

    prev.addEventListener("click", function () { show(state.i - 1); });
    next.addEventListener("click", function () { show(state.i + 1); });
    close.addEventListener("click", hide);
    backdrop.addEventListener("click", hide);
    document.addEventListener("keydown", function (e) {
      if (!el.classList.contains("is-open")) return;
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowLeft" && list.length > 1) show(state.i - 1);
      else if (e.key === "ArrowRight" && list.length > 1) show(state.i + 1);
    });

    return { el: el, open: open };
  }


  /* -----------------------------------------------------------
     Start everything once the DOM is ready.
     ----------------------------------------------------------- */
  function start() {
    initPageFade();
    initLotus();
    initLatest();
    initNextGathering();
    initJourney();
    initArtRiver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
