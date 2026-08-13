let homeGamesCache = [];
let selectedCategory = 'all';

const homeGameList = document.getElementById('homeGameList');
const categoryPills = document.getElementById('categoryPills');
const catalogCount = document.getElementById('catalogCount');
const searchInput = document.getElementById('searchInput');

function getInitialSearchQuery() {
  return new URLSearchParams(window.location.search).get('search') || '';
}

function normalizeCategory(category) {
  return (category || 'Uncategorized').trim();
}

function getUniqueCategories(games) {
  const categories = new Map();
  games.forEach(game => {
    const name = normalizeCategory(game.category);
    const key = name.toLowerCase();
    if (!categories.has(key)) categories.set(key, name);
  });
  return ['all', ...Array.from(categories.values())];
}

function renderCategoryPills(categories) {
  if (!categoryPills) return;

  categoryPills.innerHTML = categories.map(category => `
    <button type="button" class="pill${category.toLowerCase() === 'all' ? ' active' : ''}" data-cat="${category}">
      ${category}
    </button>
  `).join('');

  categoryPills.querySelectorAll('.pill').forEach(button => {
    button.addEventListener('click', () => {
      selectedCategory = button.dataset.cat;
      categoryPills.querySelectorAll('.pill').forEach(pill => {
        pill.classList.toggle('active', pill === button);
      });
      renderGamesGrid(applyFilters());
    });
  });
}

function applyFilters() {
  const query = (searchInput?.value || '').trim().toLowerCase();
  return homeGamesCache.filter(game => {
    const title = (game.title || '').toLowerCase();
    const category = normalizeCategory(game.category).toLowerCase();
    const matchesCategory = selectedCategory === 'all' || category === selectedCategory.toLowerCase();
    const matchesQuery = !query || title.includes(query) || category.includes(query);
    return matchesCategory && matchesQuery;
  });
}

async function loadHomeGames() {
  if (!homeGameList) return;

  const initialQuery = getInitialSearchQuery();
  if (searchInput) {
    searchInput.value = initialQuery;
    searchInput.addEventListener('input', () => renderGamesGrid(applyFilters()));
  }

  if (typeof supabaseClient === 'undefined') {
    homeGamesCache = window.fallbackGames || [];
    renderCategoryPills(getUniqueCategories(homeGamesCache));
    renderGamesGrid(applyFilters());
    if (catalogCount) catalogCount.textContent = 'Showing fallback games';
    return;
  }

  try {
    // 2. طلب البيانات من Supabase
    const { data, error } = await supabaseClient
      .from('games')
      .select('*')
      .order('title', { ascending: true });

    const usableGames = data?.filter(game => game.id && game.title && game.hero_image) || [];

    if (error || usableGames.length === 0) {
      console.warn('Supabase fetch failed or returned no games, using local fallback. Error:', error);
      homeGamesCache = window.fallbackGames || [];
      renderCategoryPills(getUniqueCategories(homeGamesCache));
      renderGamesGrid(applyFilters());
      if (catalogCount) catalogCount.textContent = 'Showing fallback games';
      return;
    }

    homeGamesCache = usableGames;
    renderCategoryPills(getUniqueCategories(homeGamesCache));
    renderGamesGrid(applyFilters());

  } catch (err) {
    console.error('Unexpected System Error:', err);
    homeGameList.innerHTML = `<div class="empty-state">System Error: ${err.message || err}</div>`;
  }
}

function renderGamesGrid(games) {
  if (!homeGameList) return;

  if (!games || games.length === 0) {
    homeGameList.innerHTML = '<div class="empty-state">No games match your search or selected category. Please try a different keyword.</div>';
    if (catalogCount) catalogCount.textContent = `Showing 0 of ${homeGamesCache.length} games`;
    return;
  }

  homeGameList.innerHTML = games.map(game => `
    <a href="game.html?id=${encodeURIComponent(game.id)}" class="game-card">
      <img src="${game.hero_image || 'https://via.placeholder.com/200x250/0f172a/94a3b8?text=No+Image'}" alt="${game.title || 'Game Image'}" loading="lazy" />
      <div class="game-card-body">
        <div class="game-card-title">${game.title || 'Untitled Game'}</div>
        <span class="game-card-badge">${game.badge || game.category || 'PC Game'}</span>
      </div>
    </a>
  `).join('');

  if (catalogCount) catalogCount.textContent = `Showing ${games.length} of ${homeGamesCache.length} games`;
}

window.addEventListener('DOMContentLoaded', loadHomeGames);
