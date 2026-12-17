(function () {
  'use strict';
  var host = document.getElementById('lotus3d');
  if (!host || !window.LotusModel || !window.LotusPaths) return;
  var paths = window.LotusPaths;
  var names = Array.prototype.slice.call(host.querySelectorAll('.lotus3d__name'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.lotus3d__dot'));
  var current = document.querySelector('.lotus3d__now');
  var pause = document.querySelector('.lotus3d__pause');
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var paused = motion.matches, heldUntil = 0, stage;
  function ring(element) {
    return paths.map(function (path) { return path.id; }).indexOf(element.getAttribute('data-id'));
  }
  function hold() { heldUntil = performance.now() + 9000; }
  function navigate(index) {
    if (paths[index]) window.location.assign(paths[index].href);
  }
  function active(index, path) {
    names.forEach(function (a) {
      var chosen = ring(a) === index;
      a.classList.toggle('is-active', chosen);
      if (chosen) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    dots.forEach(function (button) {
      var chosen = ring(button) === index;
      button.classList.toggle('is-active', chosen);
      button.setAttribute('aria-pressed', String(chosen));
    });
    current.textContent = path.label;
    current.setAttribute('href', path.href);
    host.setAttribute('aria-label', 'The Sacred Pathways lotus. ' + path.label +
      ' is facing you. Drag or use the arrow keys to choose another pathway.');
  }
  function controls() {
    pause.textContent = paused ? 'Play rotation' : 'Pause rotation';
    pause.setAttribute('aria-pressed', String(paused));
  }
  function webgl() {
    try { return !!document.createElement('canvas').getContext('webgl2'); }
    catch (_) { return false; }
  }
  var Model = webgl() ? window.LotusModel : window.RenderedLotusModel;
  if (!Model) return;
  try {
    stage = new Model({
      host: host, canvasHost: host.querySelector('.lotus3d__stage'),
      modelUrl: host.getAttribute('data-model'),
      onActive: active, onEnter: navigate,
      onReady: function () {
        // Keep the eight equal petals together while matching the reference's fuller flower.
        var flowerScale = 1.18;
        if (stage.isRendered) {
          var crop = stage.spec.crop;
          stage.spec = Object.assign({}, stage.spec, {crop: {
            x: crop.x - crop.width * (flowerScale - 1) / 2,
            y: crop.y - crop.height * (flowerScale - 1) / 2,
            width: crop.width * flowerScale, height: crop.height * flowerScale
          }});
        } else if (stage.petals) {
          stage.petals.scale.setScalar(flowerScale);
          stage.petals.position.y = -0.925013239401771 * (1 - flowerScale);
        }
        document.body.classList.add('is-3d');
        host.setAttribute('tabindex', '0');
        host.dataset.petalCount = '8';
        pause.disabled = false;
        controls();
        window.dispatchEvent(new CustomEvent('lotus:ready'));
      },
      onFail: function (error) {
        console.error('The lotus could not load.', error);
        document.body.classList.remove('is-3d');
        host.hidden = true;
      }
    });
    var originalStep = stage.step.bind(stage);
    stage.step = function (dt) {
      this.autoSpin = !paused && !document.hidden && this.visible !== false &&
        !this.dragging && performance.now() >= heldUntil;
      if (this.autoSpin) {
        this.angle = (this.angle - dt * Math.PI * 2 / 20) % (Math.PI * 2);
        this.velocity = 0;
      }
      originalStep(dt);
      if (this.ribbon) this.ribbon.rotation.set(0, 0, 0);
    };
    stage.autoSpin = !paused;
    names.forEach(function (a) {
      var index = ring(a);
      a.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        hold(); stage.autoSpin = false;
        if (stage.active !== index) {
          event.preventDefault();
          stage.turnTo(index); stage.setActive(index, true);
        }
      });
      a.addEventListener('focus', function () {
        hold(); stage.autoSpin = false;
        stage.turnTo(index); stage.setActive(index, true);
      });
      a.addEventListener('keydown', function (event) { event.stopPropagation(); });
    });
    dots.forEach(function (button) {
      button.addEventListener('click', function () {
        hold(); stage.autoSpin = false;
        var index = ring(button);
        stage.turnTo(index); stage.setActive(index, true);
      });
      button.addEventListener('keydown', function (event) { event.stopPropagation(); });
    });
    current.addEventListener('keydown', function (event) { event.stopPropagation(); });
    pause.addEventListener('keydown', function (event) { event.stopPropagation(); });
    pause.addEventListener('click', function () {
      paused = !paused; heldUntil = 0; stage.autoSpin = !paused; stage.velocity = 0;
      if (paused) stage.angle = Math.round(stage.angle / (Math.PI / 4)) * Math.PI / 4;
      stage.wake(); controls();
    });
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (event) {
      host.addEventListener(event, hold, { passive: true });
    });
    if (motion.addEventListener) motion.addEventListener('change', function (event) {
      if (event.matches) { paused = true; stage.autoSpin = false; controls(); }
    });
    window.lotus3d = stage;
    window.lotusState = function () {
      var meshes = Object.values(stage.petalMeshes || {});
      return { ready: stage.ready, count: stage.isRendered ? stage.spec.count : meshes.length,
        angle: stage.angle, paused: paused, active: paths[stage.active].id,
        direction: 'clockwise', renderer: stage.isRendered ? 'rendered' : 'webgl',
        equalGeometry: stage.isRendered ? true : new Set(meshes.map(function (p) { return p.geometry.uuid; })).size === 1,
        scales: stage.isRendered ? Array.from({length:8},function () { return stage.spec.uniformScale; }) :
          meshes.map(function (p) { return p.scale.toArray(); }) };
    };
  } catch (error) {
    console.error('The lotus could not start.', error);
    document.body.classList.remove('is-3d'); host.hidden = true;
  }
})();
