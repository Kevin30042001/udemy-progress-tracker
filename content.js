// content.js v1.6 — Fix: completion_ratio ya viene en escala 0-100

(function () {
  'use strict';

  if (!window.location.href.includes('udemy.com')) return;

  console.log('[UdemyTracker] v1.6 iniciando...');

  setTimeout(fetchCoursesFromAPI, 1500);

  let lastUrl = window.location.href;
  setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      setTimeout(fetchCoursesFromAPI, 2000);
    }
  }, 1000);

  async function fetchCoursesFromAPI() {
    console.log('[UdemyTracker] Llamando API...');

    const allCourses = [];
    let page = 1;
    let hasMore = true;

    while (hasMore && page <= 25) {
      try {
        const apiUrl = `https://www.udemy.com/api-2.0/users/me/subscribed-courses/` +
          `?ordering=-last_accessed` +
          `&fields[course]=id,title,url,image_240x135,completion_ratio,num_published_lectures,last_accessed_time` +
          `&page_size=24` +
          `&page=${page}`;

        const res = await fetch(apiUrl, {
          credentials: 'include',
          headers: {
            'Accept': 'application/json, text/plain, */*',
            'X-Requested-With': 'XMLHttpRequest',
          }
        });

        if (!res.ok) { console.warn(`[UdemyTracker] Error ${res.status}`); break; }

        const data = await res.json();
        const results = data.results || [];

        results.forEach(item => {
          const slug = item.url?.match(/\/course\/([^/?#]+)/)?.[1] || '';

          // completion_ratio viene en escala 0–100 directamente (NO multiplicar)
          const pct = Math.min(100, Math.max(0, Math.round(item.completion_ratio ?? 0)));

          allCourses.push({
            id:        slug || String(item.id),
            name:      item.title,
            slug,
            udemyId:   item.id,
            pct,
            image:     item.image_240x135 || '',
            lectures:  item.num_published_lectures || 0,
            lastAccessed: item.last_accessed_time || null,
            updatedAt: new Date().toISOString(),
            source:    'api'
          });
        });

        hasMore = !!data.next && results.length > 0;
        page++;
        if (hasMore) await delay(200);

      } catch(e) {
        console.error('[UdemyTracker] Error:', e.message);
        break;
      }
    }

    if (allCourses.length > 0) {
      console.log(`[UdemyTracker] ✅ ${allCourses.length} cursos capturados`);
      saveAll(allCourses);
    }
  }

  function saveAll(courses) {
    // Reemplazar completamente con datos frescos de la API
    chrome.storage.local.set({
      udemy_courses: courses,
      last_sync: new Date().toISOString()
    }, () => console.log(`[UdemyTracker] ✅ ${courses.length} cursos guardados`));
  }

  function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

})();
