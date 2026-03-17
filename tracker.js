const PHASES = [
  { id:1, emoji:'🧱', title:'HTML Semántico + CSS Moderno + Responsive Design', duration:'2 meses', color:'#4ade80', months:'Mes 1–2',
    courses:[
      { name:'Universidad Desarrollo Web - FrontEnd Web Developer!', slugs:['universidad-desarrollo-web-moderno','universidad-desarrollo-web'] },
      { name:'Desarrollo Web Frontend: HTML, CSS, Grid, Flexbox y BEM 2026', slugs:['desarrollo-web-frontend-html-css-grid','desarrollo-web-frontend'] },
    ]},
  { id:2, emoji:'⚡', title:'JavaScript Profundo — El Lenguaje, No Solo la Sintaxis', duration:'3 meses', color:'#facc15', months:'Mes 2–5',
    courses:[
      { name:'Escuela de JavaScript 2026 - De cero a Master en JavaScript', slugs:['escuela-de-javascript-2026','escuela-de-javascript'] },
      { name:'Universidad JavaScript - De Cero a Experto JavaScript!', slugs:['universidad-javascript-de-cero','universidad-javascript'] },
      { name:'Maestría en JavaScript: Desde Principiante Hasta Experto', slugs:['maestria-en-javascript'] },
      { name:'10 Proyectos de Javascript para tu portafolio y entrevistas', slugs:['10-proyectos-de-javascript','10-proyectos-javascript'] },
    ]},
  { id:3, emoji:'🔷', title:'TypeScript — Tipado Profesional', duration:'0.5 meses', color:'#38bdf8', months:'Mes 5–6',
    courses:[
      { name:'TypeScript para principiantes desde 0', slugs:['typescript-para-principiantes'] },
    ]},
  { id:4, emoji:'⚛️', title:'React 19 — Framework Principal', duration:'3 meses', color:'#fb923c', months:'Mes 6–9',
    courses:[
      { name:'React JS 19: La Guía Selecta del Programador React', slugs:['react-js-19','react-js'] },
      { name:'React, Spring y ChatGPT IA: Crea tu primera App Full Stack', slugs:['react-spring-y-chatgpt','react-spring-chatgpt'] },
      { name:'Trabajando con datos en la Web', slugs:['trabajando-con-datos-en-la-web','trabajando-con-datos'] },
    ]},
  { id:5, emoji:'🔺', title:'Angular — Framework Empresarial', duration:'2.5 meses', color:'#e879f9', months:'Mes 9–12',
    courses:[
      { name:'Universidad Angular - De Cero a Experto - Actualizado', slugs:['universidad-angular-de-cero','universidad-angular'] },
      { name:'Angular, Spring y ChatGPT IA: Crea tu primera App Full Stack', slugs:['angular-spring-y-chatgpt','angular-spring-chatgpt'] },
    ]},
  { id:6, emoji:'🚀', title:'Rendimiento, Accesibilidad, Testing y Calidad', duration:'2 meses', color:'#f43f5e', months:'Mes 12–14',
    courses:[
      { name:'Todo sobre Testing y Debugging de Software Desde 0 a Experto', slugs:['todo-sobre-testing-y-debugging','todo-sobre-testing'] },
      { name:'Trabajando con datos en la Web', slugs:['trabajando-con-datos-en-la-web','trabajando-con-datos'] },
    ]},
  { id:7, emoji:'🎯', title:'Portafolio Profesional y Despliegue', duration:'1.5 meses', color:'#a78bfa', months:'Mes 14–16',
    courses:[
      { name:'10 Proyectos Completos para tu Portafolio de Programador', slugs:['10-proyectos-completos-para-tu-portafolio','10-proyectos-completos'] },
      { name:'React, Flask, Python, MySql y ChatGPT IA - App Full Stack', slugs:['react-flask-python-mysql','react-flask-python'] },
    ]},
];

const TIMELINE = [
  { period:'Mes 1–2',   stage:'🧱 HTML + CSS + Responsive',   result:'Landing page Lighthouse 90+',    color:'#4ade80' },
  { period:'Mes 2–5',   stage:'⚡ JavaScript profundo',        result:'App de clima sin frameworks',     color:'#facc15' },
  { period:'Mes 5–6',   stage:'🔷 TypeScript',                 result:'Código tipado profesional',       color:'#38bdf8' },
  { period:'Mes 6–9',   stage:'⚛️ React 19 + hooks',           result:'Dashboard e-commerce en Vercel',  color:'#fb923c' },
  { period:'Mes 9–12',  stage:'🔺 Angular + RxJS',             result:'Sistema gestión de tareas',       color:'#e879f9' },
  { period:'Mes 12–14', stage:'🚀 Rendimiento + Testing E2E',  result:'Lighthouse 95+, tests auto',      color:'#f43f5e' },
  { period:'Mes 14–16', stage:'🎯 Portafolio + Entrevistas',   result:'5+ proyectos en producción',      color:'#a78bfa' },
];

function matchCourse(udemyCourses, rc) {
  if (!udemyCourses || !udemyCourses.length) return null;
  for (const s of rc.slugs) {
    const f = udemyCourses.find(c => c.slug && (c.slug === s || c.slug.includes(s)));
    if (f) return f;
  }
  const words = rc.name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  return udemyCourses.find(c => {
    if (!c.name) return false;
    const cl = c.name.toLowerCase();
    return words.filter(w => cl.includes(w)).length >= Math.min(3, words.length);
  }) || null;
}

function ago(iso) {
  if (!iso) return '';
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return 'ahora mismo';
  if (m < 60) return 'hace ' + m + 'm';
  const h = Math.floor(m / 60);
  if (h < 24) return 'hace ' + h + 'h';
  return 'hace ' + Math.floor(h / 24) + 'd';
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function render(udemyCourses, lastSync) {
  const hasExt = typeof chrome !== 'undefined' && !!(chrome.storage);

  // Sync UI
  const dot = document.getElementById('syncDot');
  dot.className = 'sync-dot' + (hasExt ? '' : ' off');
  document.getElementById('syncLabel').textContent = hasExt
    ? (udemyCourses.length ? udemyCourses.length + ' cursos Udemy' : 'extensión activa')
    : 'extensión no instalada';
  document.getElementById('syncTime').textContent = lastSync ? 'sync ' + ago(lastSync) : '';
  if (!hasExt) document.getElementById('noExtBanner').style.display = 'block';

  let totalCourses = 0, totalDone = 0, totalProg = 0, totalSynced = 0;
  let sumPct = 0, countPhases = 0;

  const enriched = PHASES.map(function(phase) {
    const courses = phase.courses.map(function(rc) {
      const ud = matchCourse(udemyCourses, rc);
      totalCourses++;
      if (ud) {
        totalSynced++;
        if (ud.pct === 100) totalDone++;
        else if (ud.pct > 0) totalProg++;
      }
      return Object.assign({}, rc, { pct: ud ? ud.pct : null, slug: ud ? ud.slug || '' : '' });
    });
    const synced = courses.filter(function(c) { return c.pct !== null; });
    const phasePct = synced.length
      ? Math.round(synced.reduce(function(a,c) { return a + c.pct; }, 0) / synced.length)
      : 0;
    sumPct += phasePct;
    countPhases++;
    return Object.assign({}, phase, { courses: courses, phasePct: phasePct });
  });

  const masterPct = countPhases ? Math.round(sumPct / countPhases) : 0;

  document.getElementById('masterPct').textContent = masterPct + '%';
  document.getElementById('masterFill').style.width = masterPct + '%';
  document.getElementById('s-total').textContent   = totalCourses;
  document.getElementById('s-done').textContent    = totalDone;
  document.getElementById('s-prog').textContent    = totalProg;
  document.getElementById('s-synced').textContent  = totalSynced;

  // Phases
  var phasesHTML = '';
  enriched.forEach(function(phase, pi) {
    var done = phase.phasePct === 100;
    var c = phase.color;

    var coursesHTML = '';
    phase.courses.forEach(function(course, ci) {
      var synced = course.pct !== null;
      var isDone = course.pct === 100;
      var pct = course.pct || 0;
      var pctColor = isDone ? c : pct > 0 ? c : '#52526a';
      var href = course.slug ? 'https://www.udemy.com/course/' + course.slug + '/learn/' : '#';

      var icon;
      if (isDone) {
        icon = '<div class="course-icon" style="background:' + c + '22;color:' + c + '">✓</div>';
      } else if (synced) {
        icon = '<div class="course-icon" style="background:#1a1a2a;color:' + c + ';font-size:.6rem">F' + phase.id + '.' + (ci+1) + '</div>';
      } else {
        icon = '<div class="course-icon" style="background:#12121e;color:#3a3a52">—</div>';
      }

      var progressHTML;
      if (synced) {
        progressHTML = '<div class="course-progress-wrap">'
          + '<div class="course-bar-bg"><div class="course-bar-fill" style="width:' + pct + '%;background:' + c + '"></div></div>'
          + '<span class="course-pct-small" style="color:' + pctColor + '">' + pct + '%</span>'
          + '</div>';
      } else {
        progressHTML = '<div style="font-size:.64rem;color:#52526a;font-family:\'Space Mono\',monospace">sin datos de Udemy</div>';
      }

      var rightHTML = isDone
        ? '<span style="color:' + c + ';font-size:1.1rem">✓</span>'
        : '<span class="course-big-pct" style="color:' + pctColor + '">' + (synced ? pct + '%' : '—') + '</span>';

      var rowClass = 'course-row' + (isDone ? ' done' : '') + (!synced ? ' not-synced' : '');
      var rowStyle = isDone ? 'border-left:3px solid ' + c + ';' : '';

      coursesHTML += '<a class="' + rowClass + '" href="' + href + '" target="_blank" style="' + rowStyle + '">'
        + icon
        + '<div class="course-body"><div class="course-name" title="' + esc(course.name) + '">' + esc(course.name) + '</div>' + progressHTML + '</div>'
        + '<div class="course-right">' + rightHTML + '</div>'
        + '</a>';
    });

    var badgeStyle = done
      ? 'background:' + c + '22;color:' + c
      : phase.phasePct > 0
        ? 'background:rgba(250,204,21,.1);color:#facc15'
        : 'background:#1a1a2a;color:#52526a';

    var badgeText = done ? '✓ lista' : phase.phasePct > 0 ? 'en curso' : 'pendiente';

    phasesHTML += '<div class="phase-section" id="phase-' + phase.id + '">'
      + '<div class="phase-header">'
      + '<div class="phase-num" style="background:' + c + '18;color:' + c + '">F' + phase.id + '</div>'
      + '<div><div class="phase-title-text">' + phase.emoji + ' ' + esc(phase.title) + '</div>'
      + '<div class="phase-sub">⏱ ' + phase.duration + ' · ' + phase.months + '</div></div>'
      + '<div class="phase-pct-block"><span class="phase-pct" style="color:' + c + '">' + phase.phasePct + '%</span>'
      + '<span class="phase-badge" style="' + badgeStyle + '">' + badgeText + '</span></div>'
      + '</div>'
      + '<div class="phase-bar-bg"><div class="phase-bar-fill" style="width:' + phase.phasePct + '%;background:' + c + '"></div></div>'
      + '<div class="courses-grid">' + coursesHTML + '</div>'
      + '</div>';
  });

  document.getElementById('phasesContainer').innerHTML = phasesHTML;

  // Timeline
  var tlHTML = '';
  TIMELINE.forEach(function(t) {
    tlHTML += '<div class="tl-item" style="border-top-color:' + t.color + '">'
      + '<div class="tl-period">' + t.period + '</div>'
      + '<div class="tl-stage">' + t.stage + '</div>'
      + '<div class="tl-result">' + t.result + '</div>'
      + '</div>';
  });
  document.getElementById('timeline').innerHTML = tlHTML;
}

function load() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['udemy_courses', 'last_sync'], function(r) {
      render(r.udemy_courses || [], r.last_sync || null);
    });
  } else {
    render([], null);
  }
}

if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
  chrome.storage.onChanged.addListener(function() { load(); });
}

document.addEventListener('DOMContentLoaded', function() {
  load();
  setInterval(load, 20000);
});
