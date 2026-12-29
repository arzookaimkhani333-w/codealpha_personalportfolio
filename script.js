const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
$('#year').textContent = new Date().getFullYear();

// Side menu
const menu = $('#menu'), menuBtn = $('#menuBtn');
const setMenu = open => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$('#closeBtn').addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
$$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Typing effect: edit these roles
const roles = ['a Web Developer', 'a Java Programmer', 'a CS Student'];
let role = 0, char = roles[0].length, deleting = true;
function type() {
  char += deleting ? -1 : 1;
  $('#typed').textContent = roles[role].slice(0, char);
  let delay = deleting ? 50 : 100;
  if (!deleting && char === roles[role].length) { deleting = true; delay = 1500; }
  else if (deleting && char === 0) { deleting = false; role = (role + 1) % roles.length; delay = 300; }
  setTimeout(type, delay);
}
if (!reduceMotion) setTimeout(type, 2000);

// Scroll reveal
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); revealer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => revealer.observe(el));

// Show one section, or all of them
let view = 'all';
const mark = id => $$('#menu a').forEach(a => a.classList.toggle('active', a.hash === '#' + id));
function show(id) {
  view = document.getElementById(id) && id !== 'menu' ? id : 'all';
  $$('main section').forEach(s => s.classList.toggle('off', view !== 'all' && s.id !== view));
  document.body.classList.toggle('single', view !== 'all');
  $$('main section:not(.off) .reveal').forEach(el => el.classList.add('visible'));
  mark(view);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const id = a.hash.slice(1) || 'home';
  show(id);
  history.replaceState(null, '', '#' + id);
  scrollTo({ top: 0, behavior: 'instant' });
}));
show(location.hash.slice(1));

// Progress bar, back-to-top, active nav link
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max ? scrollY / max * 100 : 0) + '%';
  $('#top').classList.toggle('show', scrollY > 500);
  if (view === 'all') {
    let current = 'all';
    $$('main section').forEach(s => { if (scrollY > 200 && s.getBoundingClientRect().top < innerHeight / 3) current = s.id; });
    mark(current);
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#top').addEventListener('click', () => scrollTo({ top: 0 }));

// Mouse glow and 3D tilt (mouse devices only)
if (matchMedia('(hover: hover)').matches && !reduceMotion) {
  addEventListener('mousemove', e => {
    $('#glow').style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
  });
  $$('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });
}

// Placeholder project links: replace href and remove data-todo in index.html
$$('[data-todo]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  alert('Add your project link here!');
}));

// Contact form: opens the visitor's email app (works on any static host)
const MY_EMAIL = 'arzookaimkhani333@gmail.com';
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const subject = encodeURIComponent('Portfolio message from ' + d.get('name'));
  const body = encodeURIComponent(d.get('message') + '\n\nReply to: ' + d.get('email'));
  location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  $('#status').textContent = 'Your email app should open. Press Send there to finish.';
});
