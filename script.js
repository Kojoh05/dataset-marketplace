(function(){
// === TYPEWRITER + FACE ANIMATION ===
const target = document.getElementById('typeTarget');
const heroTitle = document.getElementById('heroTitle');
const faceLayer = document.getElementById('faceLayer');
let charIndex = 0;

function renderText(str){
  if(!target) return;
  target.innerHTML = '';
  for(const ch of str){
    if(ch === ' '){
      target.appendChild(document.createTextNode(' '));
    } else {
      const span = document.createElement('span');
      span.className = (ch === 'O') ? 'char-o' : 'char';
      span.textContent = ch;
      target.appendChild(span);
    }
  }
}

function clearFace(){
  if(faceLayer) faceLayer.innerHTML = '';
}


// New Year 2027: a party hat on the K while the sale runs (ends 1 Jan, 11:59 pm IST). It was a Santa hat at Christmas.
const HAT_ON = Date.now() <= Date.parse('2027-01-01T23:59:59+05:30');
const HAT_SVG = '<svg viewBox="0 0 120 120" aria-hidden="true">'
  + '<path d="M20 108 L60 8 L100 108 Z" fill="#F3B63A" stroke="#1C1A1E" stroke-width="5" stroke-linejoin="round"/>'
  + '<path d="M44 48 L76 48 M34 74 L86 74 M26 96 L94 96" stroke="#1C1A1E" stroke-width="7"/>'
  + '<path d="M52 30 L68 30 M40 61 L80 61 M30 85 L90 85" stroke="#EF4444" stroke-width="7"/>'
  + '<rect x="12" y="100" width="96" height="16" rx="8" fill="#fff" stroke="#1C1A1E" stroke-width="5"/>'
  + '<circle cx="60" cy="9" r="9" fill="#fff" stroke="#1C1A1E" stroke-width="5"/>'
  + '<path d="M60 -4 L60 -14 M72 0 L80 -8 M48 0 L40 -8" stroke="#F3B63A" stroke-width="4" stroke-linecap="round"/></svg>';
function addHat(){
  if(!HAT_ON || !target || !faceLayer) return;
  const k = target.querySelector('.char');
  if(!k || k.textContent !== 'K') return;
  const w = k.offsetWidth, h = k.offsetHeight;
  const hat = document.createElement('div');
  hat.className = 'santa-hat';
  const hw = w * 0.95;
  hat.style.width = hw + 'px';
  hat.style.left = (k.offsetLeft - w * 0.02) + 'px';
  hat.style.top = (k.offsetTop + h * 0.24 - hw * 0.92) + 'px';
  hat.innerHTML = HAT_SVG;
  faceLayer.appendChild(hat);
  requestAnimationFrame(() => hat.classList.add('show'));
}

function buildFace(){
  if(!target || !faceLayer) return;
  clearFace();
  const oSpans = target.querySelectorAll('.char-o');
  oSpans.forEach((span, i) => {
    const left = span.offsetLeft;
    const top = span.offsetTop;
    const w = span.offsetWidth;
    const h = span.offsetHeight;

    const brow = document.createElement('div');
    brow.className = 'eyebrow expr-a ' + (i === 0 ? 'side-left' : 'side-right');
    brow.style.width = (w * 0.85) + 'px';
    brow.style.height = Math.max(4, w * 0.12) + 'px';
    brow.style.left = (left + w * 0.075) + 'px';
    brow.style.top = (top + h * 0.12) + 'px';
    faceLayer.appendChild(brow);
    requestAnimationFrame(() => brow.classList.add('show'));

    const pupil = document.createElement('div');
    pupil.className = 'pupil';
    const pSize = w * 0.24;
    pupil.style.width = pSize + 'px';
    pupil.style.height = pSize + 'px';
    pupil.style.left = (left + w / 2 - pSize / 2) + 'px';
    pupil.style.top = (top + h * 0.42) + 'px';
    faceLayer.appendChild(pupil);
    requestAnimationFrame(() => pupil.classList.add('show'));
  });

  addHat();

  // mouth: bold rounded smile, sits right under the letters
  const wordLeft = target.offsetLeft;
  const wordTop = target.offsetTop;
  const wordWidth = target.offsetWidth;
  const wordHeight = target.offsetHeight;

  const mouthW = wordHeight * 0.62;
  const mouthDepth = mouthW * 0.4;
  const strokeW = Math.max(5, wordHeight * 0.095);
  const svgH = mouthDepth + strokeW;
  const svgNS = 'http://www.w3.org/2000/svg';

  const mouth = document.createElementNS(svgNS, 'svg');
  mouth.setAttribute('class', 'mouth');
  mouth.setAttribute('width', mouthW);
  mouth.setAttribute('height', svgH);
  mouth.setAttribute('viewBox', `0 0 ${mouthW} ${svgH}`);
  mouth.style.left = (wordLeft + wordWidth / 2 - mouthW / 2) + 'px';
  mouth.style.top = (wordTop + wordHeight * 0.9) + 'px';

  const mouthPath = document.createElementNS(svgNS, 'path');
  mouthPath.setAttribute('fill', 'none');
  mouthPath.setAttribute('stroke', 'currentColor');
  mouthPath.setAttribute('stroke-width', strokeW);
  mouthPath.setAttribute('stroke-linecap', 'round');
  mouth.appendChild(mouthPath);
  faceLayer.appendChild(mouth);

  const mx1 = strokeW / 2, mx2 = mouthW - strokeW / 2, midX = mouthW / 2;
  const flatY = strokeW / 2;
  const curvedY = flatY + mouthDepth;
  const mouthD = cy => `M ${mx1},${flatY} Q ${midX},${cy} ${mx2},${flatY}`;
  mouthPath.setAttribute('d', mouthD(flatY));
  requestAnimationFrame(() => mouth.classList.add('show'));

  setTimeout(() => {
    faceLayer.querySelectorAll('.eyebrow').forEach(b => {
      b.classList.remove('expr-a', 'side-left', 'side-right');
      b.classList.add('expr-b');
    });

    const start = performance.now();
    const duration = 650;
    function morphSmile(now){
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      mouthPath.setAttribute('d', mouthD(flatY + (curvedY - flatY) * eased));
      if(t < 1) requestAnimationFrame(morphSmile);
    }
    requestAnimationFrame(morphSmile);
  }, 1600);
}

// The word is typed once and stays. After that only the face moves: a blink now and then.
function typeLoop(){
  charIndex++;
  renderText('KOJOH'.slice(0, charIndex));
  if(charIndex < 5){ setTimeout(typeLoop, 120); return; }
  const cur = heroTitle.querySelector('.cursor'); if(cur) cur.style.display = 'none';
  buildFace();
  if(window.__kojohBlink) clearInterval(window.__kojohBlink);
  window.__kojohBlink = setInterval(() => {
    if(!document.contains(faceLayer)){ clearInterval(window.__kojohBlink); return; }
    faceLayer.classList.add('blink'); setTimeout(() => faceLayer.classList.remove('blink'), 170);
  }, 4200);
}

if (target && heroTitle && faceLayer) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Letter widths change when the web font arrives, so place the face after it.
  const go = () => { if(still){ renderText('KOJOH'); const c = heroTitle.querySelector('.cursor'); if(c) c.style.display = 'none'; buildFace(); } else typeLoop(); };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 80px "Space Grotesk"'), new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(go, go);
  if(!window.__kojohFaceResize){
    window.__kojohFaceResize = true; let t = null, w = innerWidth;
    window.addEventListener('resize', () => { if(innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => window.kojohPlaceFace && window.kojohPlaceFace(), 200); });
  }
  window.kojohPlaceFace = () => { if(charIndex >= 5 || still) buildFace(); };
}

// === SERVICE WORKER (register once per browser session) ===
if('serviceWorker' in navigator && !window.__kojohSwRegistered){
  window.__kojohSwRegistered = true;
  navigator.serviceWorker.register('/sw.js').catch(function(){});
}

// === PWA INSTALL ===
let deferredPrompt = null;
const panelInstallBtn = document.getElementById('panelInstallBtn');

function showInstallBtns(){
  if(panelInstallBtn) panelInstallBtn.style.display = 'flex';
  var btn = document.getElementById('panelInstallBtn');
  if (btn) btn.style.display = 'flex';
}
function hideInstallBtns(){
  var btn = document.getElementById('panelInstallBtn');
  if (btn) btn.style.display = 'none';
  deferredPrompt = null;
}

async function triggerInstall(){
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if(outcome === 'accepted') hideInstallBtns();
  deferredPrompt = null;
}

// These fire on `window` which persists across soft navigations, so only
// attach them once per browser session (not once per script re-execution).
if (!window.__kojohInstallListenersAttached) {
  window.__kojohInstallListenersAttached = true;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBtns();
  });
  window.addEventListener('appinstalled', hideInstallBtns);
}

// === FOLDER VIEW TOGGLE (Datasets vs Practice) ===
function showFolderView(view){
  const jobs = document.getElementById('jobFolders');
  const practice = document.getElementById('practiceFolders');
  const jobsBtn = document.getElementById('jobsToggleBtn');
  const practiceBtn = document.getElementById('practiceToggleBtn');
  const titleEl = document.getElementById('categories');
  const subEl = document.getElementById('foldersSub');
  if (!jobs || !practice) return;

  if(view === 'practice'){
    jobs.style.display = 'none';
    practice.style.display = '';
    if(jobsBtn) jobsBtn.classList.remove('active');
    if(practiceBtn) practiceBtn.classList.add('active');
    if(jobsBtn) jobsBtn.setAttribute('aria-selected', 'false');
    if(practiceBtn) practiceBtn.setAttribute('aria-selected', 'true');
    if(titleEl) titleEl.textContent = 'Practice by role';
    if(subEl) subEl.textContent = 'Real business questions in SQL and Python. Your code runs in the browser and is checked instantly. 5 SQL and 5 Python tasks free in every role.';
  } else {
    jobs.style.display = '';
    practice.style.display = 'none';
    if(jobsBtn) jobsBtn.classList.add('active');
    if(practiceBtn) practiceBtn.classList.remove('active');
    if(jobsBtn) jobsBtn.setAttribute('aria-selected', 'true');
    if(practiceBtn) practiceBtn.setAttribute('aria-selected', 'false');
    if(titleEl) titleEl.textContent = 'Browse by folder';
    if(subEl) subEl.textContent = "Each folder is a job track. Open one to see what's inside.";
  }
}

// === MOBILE MENU ===
function toggleMenu(){
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;
  btn.classList.toggle('open');
  menu.classList.toggle('open');
}

// === PROFILE PANEL ===
function openPanel(){
  const overlay = document.getElementById('overlay');
  if (!overlay) return;
  overlay.style.display = 'block';
  requestAnimationFrame(() => overlay.classList.add('open'));
}
function closePanel(){
  const overlay = document.getElementById('overlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  setTimeout(() => { overlay.style.display = 'none'; }, 300);
}

// === NAME EDIT (legacy, kept for pages that still have #nameField) ===
function toggleNameEdit(){
  const field = document.getElementById('nameField');
  if (!field) return;
  const isDisabled = field.disabled;
  field.disabled = !isDisabled;
  if(isDisabled){ field.focus(); field.select(); }
}
(function(){
  var nf = document.getElementById('nameField');
  if (!nf) return;
  nf.addEventListener('blur', function(){ this.disabled = true; });
  nf.addEventListener('keydown', function(e){ if(e.key === 'Enter') this.blur(); });
})();

// === HERO THEME SWITCHER ===
function setHeroTheme(theme){
  document.body.setAttribute('data-hero-theme', theme);
  document.querySelectorAll('.hero-theme-swatch').forEach(function(btn){
    btn.classList.toggle('active', btn.dataset.heroTheme === theme);
  });
  try{ localStorage.setItem('kojoh-hero-theme', theme); }catch(e){}
}
(function(){
  var saved = 'space';
  try{ saved = localStorage.getItem('kojoh-hero-theme') || 'space'; }catch(e){}
  setHeroTheme(saved);
})();

// === HERO CHARACTER (GENDER) SWITCHER ===
var wtCurrentCharacter = 'male';
function setHeroCharacter(character){
  wtCurrentCharacter = character;
  for(var i = 1; i <= 3; i++){
    var frame = document.getElementById('wtFrame' + i);
    if(frame){ frame.src = 'icons/scene/person_' + character + '_' + i + '.png'; }
  }
  document.querySelectorAll('.hero-character-grid .hero-theme-swatch').forEach(function(btn){
    btn.classList.toggle('active', btn.dataset.heroCharacter === character);
  });
  try{ localStorage.setItem('kojoh-hero-character', character); }catch(e){}
}
(function(){
  var saved = (window.kojohArt && window.kojohArt() === 'girl') ? 'female' : 'male';
  setHeroCharacter(saved);
})();

// Cycle the 3 working-pose frames for a subtle idle animation loop.
// Guarded against soft-navigation re-runs: clear any interval from a
// previous execution of this script before starting a new one, otherwise
// repeated visits to / would stack multiple concurrent intervals
// all animating the same (or now-detached) frames.
(function(){
  if (window.__kojohFrameInterval) {
    clearInterval(window.__kojohFrameInterval);
    window.__kojohFrameInterval = null;
  }
  var frameIndex = 1;
  var total = 3;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion) return;
  if (!document.getElementById('wtFrame1')) return; // not on this page
  window.__kojohFrameInterval = setInterval(function(){
    var current = document.getElementById('wtFrame' + frameIndex);
    frameIndex = (frameIndex % total) + 1;
    var next = document.getElementById('wtFrame' + frameIndex);
    if(current) current.classList.remove('active');
    if(next) next.classList.add('active');
  }, 2600);
})();

// === THEME TOGGLE ===
// theme.js owns the stored preference and applies it to <html> before the
// first paint, so there's nothing to restore here: this only flips it and
// updates whatever toggle UI the current page happens to show.
function toggleTheme(){
  var next = window.kojohToggleTheme ? window.kojohToggleTheme() : 'light';
  var toggle = document.getElementById('themeToggle');
  var label = document.getElementById('themeLabel');
  if (toggle) toggle.classList.toggle('on', next === 'dark');
  if (label) label.textContent = next === 'dark' ? 'Dark' : 'Light';
}

// Expose the functions index.html's inline onclick="..." attributes need:
// wrapping this whole file in an IIFE (so it's safe to re-run on every
// soft-navigation visit without "already declared" errors) means these
// would otherwise be invisible to the global scope those attributes run in.
window.toggleMenu = toggleMenu;
window.openPanel = openPanel;
window.closePanel = closePanel;
window.showFolderView = showFolderView;
window.triggerInstall = triggerInstall;
window.toggleTheme = toggleTheme;
window.setHeroTheme = setHeroTheme;
window.setHeroCharacter = setHeroCharacter;
window.toggleNameEdit = toggleNameEdit;

})();
