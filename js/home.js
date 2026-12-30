/* =========================================================================
   DrPhysioIQ — Homepage Live Search, Category Filter & Exercise Strip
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
  const exStrip = document.getElementById('homeExerciseStrip');

  // Render 3 compact interactive animated exercise explanation cards
  if (exStrip && window.DrExerciseAnim) {
    exStrip.innerHTML = ['chin-tuck', 'sciatic-glide', 'shoulder-pendulum']
      .map(function (k) { return window.DrExerciseAnim.renderCard(k, false); })
      .join('');
  }

  if (!grid) return;

  let posts = [];
  let activeCategory = 'All';

  try {
    posts = await DP.loadPosts();
  } catch (err) {
    grid.innerHTML = '<div class="empty-state"><h3>Unable to load articles</h3><p>Please refresh the page.</p></div>';
    return;
  }

  if (statCount) statCount.textContent = String(posts.length);
  if (statNotes) statNotes.textContent = String(posts.filter(function (p) { return p.category === 'Study Notes'; }).length);
  if (statTests) statTests.textContent = String(posts.filter(function (p) { return p.category === 'Special Tests'; }).length);

  const cats = ['All', 'Study Notes', 'Special Tests', 'Orthopedics', 'Sports Injury', 'Neurology', 'Rehabilitation'];
  if (chipRow) {
    chipRow.innerHTML = cats.map(function (cat) {
      return '<button type="button" class="chip' + (cat === 'All' ? ' active' : '') + '" data-cat="' + DP.escapeHtml(cat) + '">' +
        DP.escapeHtml(cat) + '</button>';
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
    const toShow = isDefault ? filtered.slice(0, 6) : filtered.slice(0, 12);

    if (metaEl) {
      metaEl.textContent = isDefault
        ? 'Latest 6 of ' + posts.length + ' guides'
        : filtered.length + ' result' + (filtered.length === 1 ? '' : 's') + (q ? ' for "' + q + '"' : '');
    }

    if (viewAllBtn) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (activeCategory !== 'All') params.set('cat', activeCategory);
      viewAllBtn.href = 'articles.html' + (params.toString() ? '?' + params.toString() : '');
      viewAllBtn.innerHTML = (isDefault ? 'All ' + posts.length : 'See all ' + filtered.length) + ' ' + DP.ICONS.arrowRight;
    }

    if (!toShow.length) {
      grid.innerHTML = '<div class="empty-state">' +
        '<h3>No matches found</h3>' +
        '<p>Try "ACL", "SLR", "stroke", "sciatica", or "shoulder".</p>' +
        '<button type="button" class="btn btn-outline" id="homeResetFilter">Clear</button>' +
      '</div>';
      const resetBtn = document.getElementById('homeResetFilter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          if (searchInput) searchInput.value = '';
          activeCategory = 'All';
          if (chipRow) chipRow.querySelectorAll('.chip').forEach(function (c, i) { c.classList.toggle('active', i === 0); });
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
      debounce = setTimeout(render, 110);
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', function () {
      if (searchInput) { searchInput.value = ''; searchInput.focus(); }
      render();
    });
  }

  render();
})();
