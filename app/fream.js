/* fream runtime — every pixel on screen is a function of t. No timers, no rAF clock. */
(function () {
  var state = { duration: 0, timed: [], frameFns: [], sfx: [], ready: false };

  function num(el, name, fallback) {
    var v = parseFloat(el.getAttribute(name));
    return isNaN(v) ? fallback : v;
  }

  var easings = {
    linear: function (t) { return t; },
    'power2.inOut': function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    'power3.in': function (t) { return t * t * t; },
    'power4.out': function (t) { return 1 - Math.pow(1 - t, 4); },
    'expo.out': function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    'sine.inOut': function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    /* a small overshoot: settles back, used for cards and pills */
    'back.out': function (t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  function ease(name, t) {
    var fn = easings[name] || easings['power4.out'];
    return fn(Math.max(0, Math.min(1, t)));
  }

  function collectCues() {
    var tag = document.getElementById('fream-cues');
    if (!tag) return;
    try {
      var list = JSON.parse(tag.textContent || '[]');
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].name) state.sfx.push({ name: String(list[i].name), atMs: Math.round(list[i].atMs || 0) });
      }
    } catch (e) { }
  }

  function collect() {
    collectCues();
    var root = document.getElementById('root');
    state.duration = root ? num(root, 'data-duration', 0) : 0;
    state.timed = Array.prototype.slice.call(document.querySelectorAll('[data-start]')).map(function (el) {
      return { el: el, start: num(el, 'data-start', 0), duration: num(el, 'data-duration', state.duration) };
    });
    state.ready = true;
  }

  function applyAnim(el, p) {
    var anim = el.getAttribute('data-anim') || 'rise';
    var e = ease(el.getAttribute('data-ease') || 'power4.out', p);
    var dist = num(el, 'data-distance', 40);
    var tf = '';
    if (anim === 'rise') tf = 'translateY(' + (dist * (1 - e)).toFixed(2) + 'px)';
    else if (anim === 'drop') tf = 'translateY(' + (-dist * (1 - e)).toFixed(2) + 'px)';
    else if (anim === 'slide') tf = 'translateX(' + (dist * (1 - e)).toFixed(2) + 'px)';
    else if (anim === 'slideL') tf = 'translateX(' + (-dist * (1 - e)).toFixed(2) + 'px)';
    else if (anim === 'pop') {
      var s = 0.9 + 0.1 * ease('back.out', p);
      tf = 'scale(' + s.toFixed(4) + ')';
    } else if (anim === 'grow') {
      el.style.transformOrigin = 'right center';
      tf = 'scaleX(' + e.toFixed(4) + ')';
    } else if (anim === 'draw') {
      el.style.transformOrigin = 'right center';
      tf = 'scaleX(' + e.toFixed(4) + ')';
    } else if (anim === 'drawpath') {
      el.style.strokeDasharray = '1';
      el.style.strokeDashoffset = (1 - e).toFixed(4);
      el.style.opacity = p > 0 ? '1' : '0';
      return;
    } else if (anim === 'wipe') {
      el.style.clipPath = 'inset(0 ' + (100 * (1 - e)).toFixed(2) + '% 0 0)';
      el.style.opacity = '1';
      return;
    }
    el.style.transform = tf;
    if (anim !== 'grow' && anim !== 'draw') el.style.opacity = String(Math.min(1, e * 1.25));
    else el.style.opacity = p > 0 ? '1' : '0';
  }

  /* ---- stick figure: a skeleton with fixed segment lengths ----
     Hip is the root. Every joint is placed from its parent's end, so no segment can stretch.
     Two poses (contact / passing) are interpolated and mirrored for the second half of the step.
     The hip height is solved so the lower foot stays on the ground line: no foot sliding. */
  var SK = {
    spine: 118, headR: 36, upperArm: 62, foreArm: 56, thigh: 72, shin: 68,
    hip: { x: 130, y: 316 }, groundY: 468,
    hipAmp: 12, shoulderAmp: 8
  };

  function deg(d) { return d * Math.PI / 180; }

  /* joint chain: angles measured from straight down, positive = toward +x */
  function chain(origin, angles, lengths) {
    var pts = [origin];
    var x = origin.x, y = origin.y;
    for (var i = 0; i < lengths.length; i++) {
      var a = 0;
      for (var j = 0; j <= i; j++) a += angles[j];
      x += Math.sin(a) * lengths[i];
      y += Math.cos(a) * lengths[i];
      pts.push({ x: x, y: y });
    }
    return pts;
  }

  function legDrop(thighA, kneeA) {
    return Math.cos(thighA) * SK.thigh + Math.cos(thighA + kneeA) * SK.shin;
  }

  function setPath(el, pts) {
    if (!el) return;
    var d = 'M' + pts[0].x.toFixed(2) + ' ' + pts[0].y.toFixed(2);
    for (var i = 1; i < pts.length; i++) d += ' L' + pts[i].x.toFixed(2) + ' ' + pts[i].y.toFixed(2);
    el.setAttribute('d', d);
  }

  function applyRig(rig, tLocal) {
    var pose = rig.getAttribute('data-pose') || 'idle';
    var pointAt = (parseFloat(rig.getAttribute('data-point-at')) || 0) / 1000;
    var walking = pose === 'walking';
    var q = function (sel) { return rig.querySelector(sel); };
    var head = q('.part-head circle'), torso = q('.part-torso');
    var armL = q('.part-arm-l'), armR = q('.part-arm-r');
    var legL = q('.part-leg-l'), legR = q('.part-leg-r');

    /* one step per ~0.87s; only used when a scene explicitly asks for a walk */
    var p = walking ? (tLocal * 1.15) % 1 : 0;
    var s = walking ? Math.sin(p * 2 * Math.PI) : 0;
    var breath = Math.sin(tLocal * 1.5) * 1.6;
    var lean = 2.5 + (walking ? 2 : Math.sin(tLocal * 0.55) * 1.1);

    var hipA = deg(SK.hipAmp * s) + (walking ? 0 : deg(9));
    var hipB = deg(-SK.hipAmp * s) - (walking ? 0 : deg(9));
    var kneeA = deg(Math.max(0, -s) * 30) + (walking ? 0 : deg(5));
    var kneeB = deg(Math.max(0, s) * 30) + (walking ? 0 : deg(5));

    /* hip height solved so the lower foot rests on the ground line */
    var drop = Math.max(legDrop(hipA, kneeA), legDrop(hipB, kneeB));
    var hipY = SK.groundY - drop + (walking ? 0 : breath * 0.6);

    var hip = { x: SK.hip.x, y: hipY };
    var leanA = deg(lean);
    var neck = { x: hip.x + Math.sin(leanA) * SK.spine, y: hip.y - Math.cos(leanA) * SK.spine };
    var headC = { x: neck.x + Math.sin(leanA) * (SK.headR + 8), y: neck.y - Math.cos(leanA) * (SK.headR + 8) };

    if (torso) setPath(torso, [hip, neck]);
    if (head) { head.setAttribute('cx', headC.x.toFixed(2)); head.setAttribute('cy', headC.y.toFixed(2)); }

    /* shoulders sit just below the neck and out by a shoulder width, so an arm never crosses the head */
    var shoulderL = { x: neck.x - 18, y: neck.y + 22 };
    var shoulderR = { x: neck.x + 18, y: neck.y + 22 };
    var restA = deg(-19), restB = deg(19);
    var swingA = deg(-SK.shoulderAmp * s), swingB = deg(SK.shoulderAmp * s);
    var elbow = deg(10 + Math.abs(s) * 6);

    var pointing = pointAt > 0 && tLocal >= pointAt;
    var settle = pointing ? Math.min(1, (tLocal - pointAt) / 0.35) : 0;
    /* raise pose: upper arm out and up, elbow bent so the forearm rises beside the head.
       Hand lands outside the head circle and just under the bulb - never over the skull. */
    var pointUpper = deg(118), pointElbow = deg(72);
    var shB = (walking ? swingB : restB) * (1 - settle) + pointUpper * settle;
    var elB = elbow * (1 - settle) + pointElbow * settle;

    if (armL) setPath(armL, chain(shoulderL, [walking ? swingA : restA, elbow], [SK.upperArm, SK.foreArm]));
    if (armR) setPath(armR, chain(shoulderR, [shB, elB], [SK.upperArm, SK.foreArm]));
    if (legL) setPath(legL, chain(hip, [hipA, kneeA], [SK.thigh, SK.shin]));
    if (legR) setPath(legR, chain(hip, [hipB, kneeB], [SK.thigh, SK.shin]));
  }

  function seek(t) {
    if (!state.ready) collect();
    var time = Math.max(0, Math.min(state.duration, t));
    state.timed.forEach(function (c) {
      var inside = time >= c.start && time < c.start + c.duration;
      if (inside) { c.el.removeAttribute('hidden'); c.el.style.visibility = 'visible'; }
      else { c.el.setAttribute('hidden', ''); c.el.style.visibility = 'hidden'; }
    });
    var els = document.querySelectorAll('[data-in]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var scene = el.closest('[data-start]');
      var base = scene ? num(scene, 'data-start', 0) : 0;
      var at = base + num(el, 'data-in', 0) / 1000;
      var dur = num(el, 'data-dur', 600) / 1000;
      var p = dur <= 0 ? (time >= at ? 1 : 0) : Math.max(0, Math.min(1, (time - at) / dur));
      applyAnim(el, p);
    }
    /* hide: data-hide-at = يختفي العنصر بعد كذا مللي من بداية المشهد */
    var hides = document.querySelectorAll('[data-hide-at]');
    for (var hi = 0; hi < hides.length; hi++) {
      var hel = hides[hi];
      var hsc = hel.closest('[data-start]');
      var hStart = hsc ? num(hsc, 'data-start', 0) : 0;
      var hAt = hStart + num(hel, 'data-hide-at', 0) / 1000;
      hel.style.display = time >= hAt ? 'none' : '';
    }

    /* exit: data-out = مدة الخروج بالمللي قبل آخر المشهد */
    var outs = document.querySelectorAll('[data-out]');
    for (var oi = 0; oi < outs.length; oi++) {
      var oel = outs[oi];
      var osc = oel.closest('[data-start]');
      var oStart = osc ? num(osc, 'data-start', 0) : 0;
      var oDurScene = osc ? num(osc, 'data-duration', state.duration) : state.duration;
      var oDur = num(oel, 'data-out', 400) / 1000;
      var oAt = oStart + oDurScene - oDur;
      var oq = oDur <= 0 ? 1 : Math.max(0, Math.min(1, (time - oAt) / oDur));
      var odist = num(oel, 'data-out-distance', 0);
      oel.style.opacity = String(1 - oq);
      oel.style.transform = odist ? 'translateY(' + (odist * oq).toFixed(2) + 'px)' : 'none';
    }

    var caps = document.querySelectorAll('.cap.karaoke');
    for (var k = 0; k < caps.length; k++) {
      var cap = caps[k];
      var c0 = num(cap, 'data-start', 0), c1 = num(cap, 'data-duration', 0);
      var words = cap.querySelectorAll('.w');
      if (!words.length || c1 <= 0) continue;
      var q = Math.max(0, Math.min(0.999, (time - c0) / c1));
      var active = Math.floor(q * words.length);
      for (var wi = 0; wi < words.length; wi++) {
        var on = time >= c0 && time < c0 + c1 && wi <= active;
        if (on) words[wi].classList.add('on'); else words[wi].classList.remove('on');
      }
    }
    var rigs = document.querySelectorAll('[data-rig]');
    for (var r = 0; r < rigs.length; r++) {
      var rig = rigs[r];
      var sceneEl = rig.closest('[data-start]');
      var s0 = sceneEl ? num(sceneEl, 'data-start', 0) : 0;
      if (time >= s0) {
        var rigSvg = rig.closest('svg');
        applyRig(rigSvg || rig, time - s0);
      }
    }
    /* parallax: each layer drifts by its own factor over the project timeline */
    var layers = document.querySelectorAll('[data-parallax]');
    for (var li = 0; li < layers.length; li++) {
      var lay = layers[li];
      var f = parseFloat(lay.getAttribute('data-parallax')) || 0;
      var p0 = state.duration > 0 ? time / state.duration : 0;
      var dx = (p0 - 0.5) * f * 120;
      var dy = (p0 - 0.5) * f * 26;
      lay.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
    }
    var bars = document.querySelectorAll('[data-progress]');
    for (var j = 0; j < bars.length; j++) {
      var b = bars[j];
      var s0 = num(b, 'data-start', 0), s1 = num(b, 'data-duration', state.duration);
      var q = s1 <= s0 ? 1 : Math.max(0, Math.min(1, (time - s0) / (s1 - s0)));
      b.style.transform = 'scaleX(' + q.toFixed(4) + ')';
      b.style.transformOrigin = 'right center';
    }
    state.frameFns.forEach(function (fn) { try { fn(time); } catch (e) { } });
    var root = document.getElementById('root');
    if (root) root.setAttribute('data-t', String(time));
    return { t: time, duration: state.duration };
  }

  window.fream = {
    collect: collect, seek: seek, ease: ease,
    onFrame: function (fn) { state.frameFns.push(fn); },
    cues: function () { return state.sfx.slice(); },
    duration: function () { return state.duration; },
    isReady: function () { return state.ready; }
  };

  window.__sfx = function (name, atMs) {
    state.sfx.push({ name: String(name), atMs: Math.max(0, Math.round(atMs || 0)) });
    return true;
  };

  document.addEventListener('DOMContentLoaded', function () { collect(); seek(0); });
})();
