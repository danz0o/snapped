const fallbackGames = [
  {
    id: 'echo-rift',
    title: 'Echo Rift',
    category: 'Adventure',
    badge: 'Best Seller',
    hero_image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80',
    description: 'A dark sci-fi adventure with fast exploration and co-op missions.',
    min_reqs: ['Windows 7+', '4 GB RAM', 'Intel HD 4000 or better'],
    rec_reqs: ['Windows 10', '8 GB RAM', 'GeForce GTX 750 or equivalent'],
    screenshots: ['https://images.unsplash.com/photo-1517816743773-6e0fd518b4a6?auto=format&fit=crop&w=900&q=80'],
    download_url: 'https://example.com/download/echo-rift'
  },
  {
    id: 'gridlock-crew',
    title: 'Gridlock Crew',
    category: 'Racing',
    badge: 'Low Spec',
    hero_image: 'https://images.unsplash.com/photo-1558980664-10d27c658182?auto=format&fit=crop&w=900&q=80',
    description: 'Street racing with simple install and instant online party play.',
    min_reqs: ['Windows 8+', '2 GB RAM', 'Intel HD 3000 or better'],
    rec_reqs: ['Windows 10', '6 GB RAM', 'GeForce GTX 660 or equivalent'],
    screenshots: ['https://images.unsplash.com/photo-1499084732479-de2c02d45fcc?auto=format&fit=crop&w=900&q=80'],
    download_url: 'https://example.com/download/gridlock-crew'
  },
  {
    id: 'byte-battle',
    title: 'Byte Battle',
    category: 'Arcade',
    badge: 'Free Play',
    hero_image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80',
    description: 'A fast arcade shooter optimized for older systems and quick matches.',
    min_reqs: ['Windows 7+', '3 GB RAM', 'Intel HD 3000 or better'],
    rec_reqs: ['Windows 10', '8 GB RAM', 'GeForce GTX 650 or equivalent'],
    screenshots: ['https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80'],
    download_url: 'https://example.com/download/byte-battle'
  }
];

function getGameIdFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const paramId = urlParams.get('id');
  if (paramId) return paramId;

  // Fallback for clean URLs when running on web server (e.g. snapped.com/gta-v)
  const path = window.location.pathname.replace(/^\/|\/$/g, '');
  return path && path !== 'game.html' ? path : null;
}

async function loadGameDetails() {
  const gameId = getGameIdFromURL();
  const mainContent = document.getElementById('gameMainContent');

  if (!gameId) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const { data: game, error } = await supabaseClient
      .from('games')
      .select('*')
      .eq('id', gameId)
      .single();

    if (error || !game) {
      const localGame = (window.fallbackGames || []).find(item => item.id === gameId);
      if (localGame) {
        renderGameDetails(localGame, mainContent);
        return;
      }

      mainContent.innerHTML = `
        <div style="text-align:center; padding: 4rem 1rem;">
          <h2>404 - Game Not Found</h2>
          <p style="color:var(--text-secondary); margin-top:0.5rem;">No game matching "${gameId}" was found in our library.</p>
          <a href="index.html" class="download-btn" style="margin-top:1.5rem; font-size:1rem;">Back to Catalog</a>
        </div>
      `;
      return;
    }

    renderGameDetails(game, mainContent);
  } catch (err) {
    console.error('Error:', err);
    mainContent.innerHTML = `<h2 style="color:#ef4444; text-align:center;">Failed to load game.</h2>`;
  }
}

function renderGameDetails(game, mainContent) {
  document.title = `${game.title} Download for PC - SNAPPED`;
  const metaDesc = document.getElementById('pageMetaDesc');
  if (metaDesc) {
    metaDesc.content = `Download ${game.title} PC game with low spec system requirements.`;
  }

  mainContent.innerHTML = `
    <article class="game-details-card">
      <a href="index.html" class="back-link"><i class="fa-solid fa-arrow-left"></i> Back to catalog</a>
      <div class="game-header-banner">
        <img src="${game.hero_image || 'https://via.placeholder.com/640x360/0f172a/94a3b8?text=No+Image'}" alt="${game.title}" class="game-cover-img" />
        <div class="game-header-info">
          <h1>${game.title}</h1>
          <p style="margin-bottom: 0.8rem; color: var(--text-secondary);">Category: <strong style="color:var(--accent);">${game.category || 'PC Game'}</strong></p>
          <span class="game-card-badge">${game.badge || 'Verified PC Game'}</span>
        </div>
      </div>

      <section class="game-section">
        <h3><i class="fa-solid fa-align-left"></i> Game Overview</h3>
        <p style="color:var(--text-secondary);">${game.description || 'No description available.'}</p>
      </section>

      ${game.screenshots && game.screenshots.length > 0 ? `
        <section class="game-section">
          <h3><i class="fa-solid fa-images"></i> Screenshots</h3>
          <div class="screenshots-grid">
            ${game.screenshots.map(img => `<img src="${img}" alt="Screenshot" />`).join('')}
          </div>
        </section>
      ` : ''}

      <section class="game-section">
        <h3><i class="fa-solid fa-microchip"></i> System Requirements</h3>
        <div class="req-grid">
          <div class="req-box">
            <h4>Minimum</h4>
            <ul>
              ${(game.min_reqs || []).map(r => `<li>• ${r}</li>`).join('')}
            </ul>
          </div>
          <div class="req-box">
            <h4>Recommended</h4>
            <ul>
              ${(game.rec_reqs || []).map(r => `<li>• ${r}</li>`).join('')}
            </ul>
          </div>
        </div>
      </section>

      <section class="game-section" style="text-align:center; padding: 2rem 0;">
        <a href="${game.download_url || '#'}" target="_blank" class="download-btn">
          <i class="fa-solid fa-download"></i> Download ${game.title}
        </a>
      </section>
    </article>
  `;
}

window.addEventListener('DOMContentLoaded', () => {
  loadGameDetails();

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim() !== '') {
        const query = encodeURIComponent(searchInput.value.trim());
        window.location.href = `index.html?search=${query}`;
      }
    });
  }
});