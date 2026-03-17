// popup.js

function getColor(pct) {
  if (pct === 100) return '#34d399';
  if (pct >= 50)   return '#f59e0b';
  if (pct > 0)     return '#a78bfa';
  return '#3a3a50';
}

function timeAgo(iso) {
  if (!iso) return 'nunca';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)   return 'ahora';
  if (mins < 60)  return `hace ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `hace ${hrs}h`;
  return `hace ${Math.floor(hrs / 24)}d`;
}

function render(courses, lastSync) {
  const wrap    = document.getElementById('coursesWrap');
  const status  = document.getElementById('statusText');
  const count   = document.getElementById('countBadge');
  const syncEl  = document.getElementById('syncTime');

  count.textContent  = courses.length;
  syncEl.textContent = timeAgo(lastSync);

  if (courses.length === 0) {
    status.textContent = 'Sin cursos detectados';
    wrap.innerHTML = `
      <div class="empty">
        Visita tu página de cursos en Udemy para capturar el progreso.
        <a href="https://www.udemy.com/home/my-courses/" target="_blank">→ Ir a Mis Cursos</a>
      </div>`;
    return;
  }

  status.textContent = `${courses.length} curso${courses.length !== 1 ? 's' : ''} sincronizados`;

  const sorted = [...courses].sort((a, b) => {
    if (b.pct !== a.pct) return b.pct - a.pct;
    return a.name.localeCompare(b.name);
  });

  wrap.innerHTML = sorted.map(c => {
    const color = getColor(c.pct);
    return `
      <div class="course-item">
        <div class="course-name" title="${c.name}">${c.name}</div>
        <div class="progress-row">
          <div class="bar-bg">
            <div class="bar-fill" style="width:${c.pct}%; background:${color}"></div>
          </div>
          <span class="pct-label" style="color:${color}">${c.pct}%</span>
        </div>
      </div>`;
  }).join('');
}

// Cargar datos al abrir el popup
chrome.storage.local.get(['udemy_courses', 'last_sync'], (result) => {
  render(result.udemy_courses || [], result.last_sync || null);
});

// Botón: abrir tracker web
document.getElementById('btnOpen').addEventListener('click', () => {
  // Abre el archivo local del tracker (ajusta la ruta si lo tienes en un servidor)
  chrome.tabs.create({ url: chrome.runtime.getURL('tracker.html') });
});

// Botón: limpiar datos
document.getElementById('btnClear').addEventListener('click', () => {
  if (confirm('¿Limpiar todos los datos capturados?')) {
    chrome.storage.local.remove(['udemy_courses', 'last_sync'], () => {
      render([], null);
    });
  }
});
