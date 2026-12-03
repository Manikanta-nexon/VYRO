/* VYRO Web Studio - script.js
   1) 3D hero (Three.js, hero only)  2) mobile menu  3) pricing buttons  4) enquiry form */

/* ---------- 1. 3D HERO ---------- */
(function initHero() {
  var canvas = document.getElementById('hero-canvas');
  var hero = document.getElementById('home');
  if (!canvas || typeof THREE === 'undefined') return; // page still works without 3D

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // Lights: blue from one side, purple from the other
  scene.add(new THREE.AmbientLight(0xa8bcff, 0.5));
  var blue = new THREE.PointLight(0xffa51f, 90, 40); blue.position.set(-5, 3, 5); scene.add(blue);
  var purple = new THREE.PointLight(0xff4d7d, 90, 40); purple.position.set(5, -2, 5); scene.add(purple);
  var white = new THREE.PointLight(0xffffff, 40, 40); white.position.set(0, 5, 6); scene.add(white);

  // Group holds everything so we can place it right of the text on wide screens
  var group = new THREE.Group();
  scene.add(group);

  // Metallic V emblem
  var s = new THREE.Shape();
  s.moveTo(-1.3, 1.4); s.lineTo(-0.5, 1.4); s.lineTo(0, 0.05); s.lineTo(0.5, 1.4);
  s.lineTo(1.3, 1.4); s.lineTo(0.32, -1.5); s.lineTo(-0.32, -1.5); s.closePath();
  var geo = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3 });
  geo.center();
  var metal = new THREE.MeshStandardMaterial({ color: 0xf3c870, metalness: 1, roughness: 0.22 });
  var emblem = new THREE.Mesh(geo, metal);
  group.add(emblem);

  // Orbit rings
  function ring(radius, color, tiltX, tiltY) {
    var m = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.018, 12, 120),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.7 })
    );
    m.rotation.x = tiltX; m.rotation.y = tiltY;
    group.add(m);
    return m;
  }
  var r1 = ring(2.6, 0xffa51f, 1.25, 0.2);
  var r2 = ring(3.1, 0xff4d7d, 1.0, -0.5);

  // Size handling: emblem sits to the right on desktop, centred behind text on mobile
  function resize() {
    var w = canvas.clientWidth || hero.clientWidth, h = canvas.clientHeight || hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (window.innerWidth > 860) { group.position.set(2.6, 0, 0); group.scale.setScalar(1); }
    else { group.position.set(0, 0, 0); group.scale.setScalar(Math.min(0.9, w / 430)); }
  }
  window.addEventListener('resize', resize);
  resize();

  // Smooth mouse / touch movement
  var tx = 0, ty = 0, cx = 0, cy = 0;
  function aim(x, y) {
    tx = (x / window.innerWidth - 0.5) * 2;
    ty = (y / window.innerHeight - 0.5) * 2;
  }
  window.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); });

  // Only draw while the hero is on screen (saves battery and keeps the page fast)
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
  }

  var clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    var t = clock.getElapsedTime();
    cx += (tx - cx) * 0.05;
    cy += (ty - cy) * 0.05;
    if (!reduced) {
      emblem.rotation.y = Math.sin(t * 0.5) * 0.25 + cx * 0.6;
      emblem.rotation.x = cy * 0.35;
      emblem.position.y = Math.sin(t * 0.9) * 0.08;
      r1.rotation.z = t * 0.25;
      r2.rotation.z = -t * 0.18;
    } else {
      emblem.rotation.y = cx * 0.3;
    }
    renderer.render(scene, camera);
  }
  frame();
})();

/* ---------- 2. MOBILE MENU ---------- */
(function initMenu() {
  var btn = document.getElementById('menuBtn');
  var links = document.getElementById('navLinks');
  if (!btn || !links) return;
  btn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

/* ---------- 3. PRICING BUTTONS PRE-SELECT THE SERVICE ---------- */
document.querySelectorAll('[data-plan]').forEach(function (a) {
  a.addEventListener('click', function () {
    var sel = document.getElementById('service');
    var plan = a.getAttribute('data-plan');
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].text === plan) { sel.selectedIndex = i; break; }
    }
  });
});

/* ---------- 4. ENQUIRY FORM ----------
   IMPORTANT: there is no backend. This only builds an email (mailto) and opens
   the visitor's email app. Nothing is stored. Change YOUR_EMAIL below. */
var YOUR_EMAIL = 'saichowdhary098@gmail.com';

(function initForm() {
  var form = document.getElementById('enquiry');
  var err = document.getElementById('formError');
  var mail = document.getElementById('mailLink');
  if (mail) { mail.href = 'mailto:' + YOUR_EMAIL; mail.textContent = YOUR_EMAIL; }
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var service = form.service.value;
    var details = form.details.value.trim();

    if (!name || !email || !service || !details) { err.textContent = 'Please fill in every field.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
    err.textContent = '';

    var subject = 'Website enquiry: ' + service;
    var body = 'Name: ' + name + '\nEmail: ' + email + '\nService: ' + service + '\n\nProject description:\n' + details;
    window.location.href = 'mailto:' + YOUR_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();

/* ---------- FOOTER YEAR ---------- */
document.getElementById('year').textContent = '© ' + new Date().getFullYear() + ' VYRO Web Studio';
