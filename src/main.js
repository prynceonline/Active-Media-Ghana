import './styles.css';

const modules = [
  { id: 'overview', label: 'Overview', description: 'Ghanaian news, broadcasting and entertainment in one connected home.' },
  { id: 'news', label: 'News', description: 'Newsroom and editorial publishing.' },
  { id: 'tv', label: 'TV & Live', description: 'Television channels and live broadcasts.' },
  { id: 'radio', label: 'Radio & Audio', description: 'Radio stations, podcasts and audio.' },
  { id: 'cinema', label: 'Cinema', description: 'Movies, series and on-demand viewing.' },
  { id: 'studio', label: 'Studio', description: 'Production projects and media assets.' },
  { id: 'social', label: 'Social Publishing', description: 'Plan and coordinate social publishing.' },
  { id: 'advertising', label: 'Advertising', description: 'Campaigns, promotions and sponsorships.' },
  { id: 'analytics', label: 'Analytics', description: 'Audience and content performance.' },
  { id: 'admin', label: 'Administration', description: 'Users, roles and platform operations.' }
];

const app = document.querySelector('#app');

function render(active = 'overview') {
  const current = modules.find((item) => item.id === active) ?? modules[0];

  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <a class="brand" href="#" aria-label="MEDIA ACTIVE home">
          <span class="brand-mark">M</span>
          <span>MEDIA <strong>ACTIVE</strong></span>
        </a>
        <p class="side-caption">MEDIA WORKSPACE</p>
        <nav class="navigation" aria-label="Main navigation">
          ${modules.map((item) => `
            <button class="nav-item ${item.id === active ? 'active' : ''}" data-module="${item.id}" ${item.id === active ? 'aria-current="page"' : ''}>
              <span>${item.label}</span>
            </button>
          `).join('')}
        </nav>
        <div class="sidebar-footer">Built in Ghana. Serving Ghana.</div>
      </aside>
      <main class="main">
        <header class="topbar">
          <span class="workspace-label">GHANA MEDIA WORKSPACE</span>
          <span class="status"><i></i> Application foundation</span>
        </header>
        <section class="content">
          <p class="eyebrow">MEDIA ACTIVE / ${current.label.toUpperCase()}</p>
          <h1>${current.id === 'overview' ? 'Everything media. Connected.' : current.label}</h1>
          <p class="intro">${current.description}</p>
          <div class="notice">
            <span class="notice-icon">i</span>
            <div>
              <strong>Module foundation created</strong>
              <p>This workspace is the application starting point. Live content, user access and broadcasting services will be connected and verified module by module.</p>
            </div>
          </div>
          <div class="module-grid">
            ${modules.filter((item) => item.id !== 'overview').map((item) => `
              <button class="module-card" data-module="${item.id}">
                <span class="card-kicker">GHANA MEDIA SERVICE</span>
                <strong>${item.label}</strong>
                <span>${item.description}</span>
                <span class="card-link">Open module <b>→</b></span>
              </button>
            `).join('')}
          </div>
        </section>
      </main>
    </div>
  `;

  app.querySelectorAll('[data-module]').forEach((button) => {
    button.addEventListener('click', () => render(button.dataset.module));
  });
}

render();
