const grid = document.getElementById('projects-grid');
const countEl = document.getElementById('project-count');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return ch;
    }
  });
}

async function init() {
  try {
    const res = await fetch('/projects.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const projects = await res.json();
    countEl.textContent = `${projects.length} live ${projects.length === 1 ? 'experiment' : 'experiments'}`;

    const cards = projects
      .map((p) => {
        const accent = escapeHtml(p.accent || '#6366f1');
        const accent2 = escapeHtml(p.accentSecondary || '#4f46e5');
        const tags = (p.tags || [])
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join('');
        const thumb = p.image
          ? `<div class="card-thumb"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" /></div>`
          : '';
        return `
          <a
            class="card"
            href="${escapeHtml(p.path)}"
            style="--card-accent: ${accent}; --card-accent-2: ${accent2};"
          >
            ${thumb}
            <div class="card-top">
              <div class="card-icon" aria-hidden="true">${escapeHtml(p.icon || '✦')}</div>
              <span class="status-pill">${escapeHtml(p.status || 'Live')}</span>
            </div>
            <div class="card-body">
              <h2 class="card-title">${escapeHtml(p.title)}</h2>
              <p class="card-tagline">${escapeHtml(p.tagline)}</p>
            </div>
            <div class="tags">${tags}</div>
            <div class="card-foot">
              <span>Launch experiment →</span>
              <span class="card-path">${escapeHtml(p.path)}</span>
            </div>
          </a>
        `;
      })
      .join('');

    const slot = `
      <div class="card placeholder" aria-label="Future experiment slot">
        <h2>Next random idea goes here</h2>
        <p>Drop a new folder at the repo root, register it in <code>projects.json</code>, and redeploy.</p>
      </div>
    `;

    grid.innerHTML = cards + slot;

    grid.querySelectorAll('a.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
      });
    });
  } catch (err) {
    countEl.textContent = 'Could not load projects.json';
    grid.innerHTML = `<div class="card placeholder"><h2>Failed to load registry</h2><p>${escapeHtml(err.message)}</p></div>`;
  }
}

init();
