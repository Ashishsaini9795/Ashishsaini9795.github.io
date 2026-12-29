/* =========================================================================
   DrPhysioIQ — Homepage Live Search, Category Filter & Featured Articles
   ========================================================================= */

(async function () {
  'use strict';
  const DP = window.DrPhysio;
  const grid = document.getElementById('homePostsGrid');
  const searchInput = document.getElementById('homeSearchInput');
  const searchClear = document.getElementById('homeSearchClear');
  const chipRow = document.getElementById('homeCategoryChips');
  const metaEl = document.getElementById('homeResultsMeta');
  const viewAllBtn = document.getElementById('homeViewAllBtn');
  const statCount = document.getElementById('statTotalPosts');
  const statNotes = document.getElementById('statStudyNotes');
  const statTests = document.getElementById('statSpecialTests');

  if (!grid) return;

  let posts = [];
  let activeCategory = 'All';

  try {
    posts = await DP.loadPosts();
  } catch (err) {
    grid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h3>Unable to load articles</h3><p>Please refresh the page or check your connection.</p></div>';
    return;
  }

  // Populate live counts
  if (statCount) statCount.textContent = String(posts.length);
  if (statNotes) statNotes.textContent = String(posts.filter(function (p) { return p.category === 'Study Notes'; }).length);
  if (statTests) statTests.textContent = String(posts.filter(function (p) { return p.category === 'Special Tests'; }).length);

  // Build dynamic category chips
  const cats = ['All', 'Study Notes', 'Special Tests', 'Orthopedics', 'Sports Injury', 'Neurology', 'Rehabilitation'];
  if (chipRow) {
    chipRow.innerHTML = cats.map(function (cat) {
      const count = cat === 'All' ? posts.length : posts.filter(function (p) { return p.category === cat; }).length;
      return '<button type="button" class="chip' + (cat === 'All' ? ' active' : '') + '" data-cat="' + DP.escapeHtml(cat) + '">' +
        DP.escapeHtml(cat) + ' (' + count + ')</button>';
    }).join('');

    chipRow.addEventListener('click', function (e) {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-cat');
      chipRow.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
      btn.classList.add('active');
      render();
    });
  }

  function render() {
    const q = searchInput ? searchInput.value.trim() : '';
    if (searchClear) searchClear.classList.toggle('visible', q.length > 0);

    const filtered = DP.filterPosts(posts, q, activeCategory, 'All');
    const isDefault = !q && activeCategory === 'All';

    // On default view show 9 curated/latest articles for snappy homepage balance
    const toShow = isDefault ? filtered.slice(0, 9) : filtered.slice(0, 12);

    if (metaEl) {
      if (isDefault) {
        metaEl.textContent = 'Showing 9 latest & featured articles out of ' + posts.length + ' total';
      } else {
        metaEl.textContent = filtered.length + ' matching article' + (filtered.length === 1 ? '' : 's') +
          (q ? ' for "' + q + '"' : '') +
          (activeCategory !== 'All' ? ' in ' + activeCategory : '');
      }
    }

    if (viewAllBtn) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (activeCategory !== 'All') params.set('cat', activeCategory);
      viewAllBtn.href = 'articles.html' + (params.toString() ? '?' + params.toString() : '');
      viewAllBtn.innerHTML = (isDefault ? 'View All ' + posts.length + ' Articles' : 'Open All ' + filtered.length + ' Results') + ' <i class="fa-solid fa-arrow-right"></i>';
    }

    if (!toShow.length) {
      grid.innerHTML = '<div class="empty-state">' +
        '<i class="fa-solid fa-magnifying-glass"></i>' +
        '<h3>No articles found</h3>' +
        '<p>Try a broader keyword like "knee", "stroke", "SLR", "sciatica", or "shoulder".</p>' +
        '<button type="button" class="btn btn-outline" id="homeResetFilter">Reset Filters</button>' +
      '</div>';
      const resetBtn = document.getElementById('homeResetFilter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          if (searchInput) searchInput.value = '';
          activeCategory = 'All';
          if (chipRow) {
            chipRow.querySelectorAll('.chip').forEach(function (c, i) { c.classList.toggle('active', i === 0); });
          }
          render();
        });
      }
      return;
    }

    grid.innerHTML = toShow.map(DP.renderPostCard).join('');
  }

  let debounce;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(render, 120);
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', function () {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      render();
    });
  }

  // Hero quick search jump
  const heroSearchJump = document.getElementById('heroSearchBtn');
  if (heroSearchJump && searchInput) {
    heroSearchJump.addEventListener('click', function (e) {
      e.preventDefault();
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { searchInput.focus(); }, 350);
    });
  }

  render();
})();
