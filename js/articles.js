/* =========================================================================
   DrPhysioIQ — Full Articles Directory (Search, Filter, Sort, Pagination)
   ========================================================================= */

(async function () {
  'use strict';
  const DP = window.DrPhysio;
  const grid = document.getElementById('articlesGrid');
  const searchInput = document.getElementById('articlesSearchInput');
  const searchClear = document.getElementById('articlesSearchClear');
  const yearSelect = document.getElementById('yearFilter');
  const sortSelect = document.getElementById('sortSelect');
  const chipRow = document.getElementById('articlesCategoryChips');
  const metaEl = document.getElementById('articlesResultsMeta');
  const pagerEl = document.getElementById('articlesPagination');

  if (!grid) return;

  const PER_PAGE = 12;
  const params = new URLSearchParams(location.search);
  let activeCategory = params.get('cat') || 'All';
  let activeYear = params.get('year') || 'All';
  let activeSort = params.get('sort') || 'newest';
  let currentPage = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);

  if (searchInput && params.get('q')) searchInput.value = params.get('q');
  if (yearSelect) yearSelect.value = activeYear;
  if (sortSelect) sortSelect.value = activeSort;

  let posts = [];
  try {
    posts = await DP.loadPosts();
  } catch (err) {
    grid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><h3>Could not load articles</h3><p>Please try reloading the page.</p></div>';
    return;
  }

  const cats = ['All', 'Study Notes', 'Special Tests', 'Orthopedics', 'Sports Injury', 'Neurology', 'Rehabilitation'];
  if (chipRow) {
    chipRow.innerHTML = cats.map(function (cat) {
      const count = cat === 'All' ? posts.length : posts.filter(function (p) { return p.category === cat; }).length;
      return '<button type="button" class="chip' + (cat === activeCategory ? ' active' : '') + '" data-cat="' + DP.escapeHtml(cat) + '">' +
        DP.escapeHtml(cat) + ' (' + count + ')</button>';
    }).join('');

    chipRow.addEventListener('click', function (e) {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-cat');
      currentPage = 1;
      chipRow.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
      btn.classList.add('active');
      render();
    });
  }

  function syncUrl(q) {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (activeCategory !== 'All') p.set('cat', activeCategory);
    if (activeYear !== 'All') p.set('year', activeYear);
    if (activeSort !== 'newest') p.set('sort', activeSort);
    if (currentPage > 1) p.set('page', String(currentPage));
    const qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }

  function sortPosts(list) {
    const arr = list.slice();
    if (activeSort === 'oldest') arr.sort(function (a, b) { return a.date.localeCompare(b.date); });
    else if (activeSort === 'short') arr.sort(function (a, b) { return a.readingTime - b.readingTime; });
    else if (activeSort === 'long') arr.sort(function (a, b) { return b.readingTime - a.readingTime; });
    else if (activeSort === 'az') arr.sort(function (a, b) { return a.title.localeCompare(b.title); });
    else arr.sort(function (a, b) { return b.date.localeCompare(a.date); });
    return arr;
  }

  function renderPagination(totalPages) {
    if (!pagerEl) return;
    if (totalPages <= 1) {
      pagerEl.innerHTML = '';
      return;
    }
    let html = '<button type="button" class="page-btn" data-page="' + (currentPage - 1) + '"' + (currentPage === 1 ? ' disabled' : '') + '>&larr; Prev</button>';
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        html += '<button type="button" class="page-btn' + (i === currentPage ? ' active' : '') + '" data-page="' + i + '">' + i + '</button>';
      } else if (Math.abs(i - currentPage) === 2) {
        html += '<span style="color:var(--ink-subtle);padding:0 4px;">…</span>';
      }
    }
    html += '<button type="button" class="page-btn" data-page="' + (currentPage + 1) + '"' + (currentPage === totalPages ? ' disabled' : '') + '>Next &rarr;</button>';
    pagerEl.innerHTML = html;
  }

  function render() {
    const q = searchInput ? searchInput.value.trim() : '';
    if (searchClear) searchClear.classList.toggle('visible', q.length > 0);
    const filtered = sortPosts(DP.filterPosts(posts, q, activeCategory, activeYear));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PER_PAGE;
    const slice = filtered.slice(start, start + PER_PAGE);

    if (metaEl) {
      metaEl.textContent = filtered.length
        ? 'Showing ' + (start + 1) + '–' + (start + slice.length) + ' of ' + filtered.length + ' articles'
        : '0 matching articles';
    }

    syncUrl(q);

    if (!slice.length) {
      grid.innerHTML = '<div class="empty-state">' +
        '<i class="fa-solid fa-magnifying-glass"></i>' +
        '<h3>No matching articles</h3>' +
        '<p>Try clearing filters or searching for another physiotherapy condition or special test.</p>' +
        '<button type="button" class="btn btn-outline" id="articlesResetBtn">Clear All Filters</button>' +
      '</div>';
      const rb = document.getElementById('articlesResetBtn');
      if (rb) {
        rb.addEventListener('click', function () {
          if (searchInput) searchInput.value = '';
          activeCategory = 'All';
          activeYear = 'All';
          activeSort = 'newest';
          currentPage = 1;
          if (yearSelect) yearSelect.value = 'All';
          if (sortSelect) sortSelect.value = 'newest';
          if (chipRow) chipRow.querySelectorAll('.chip').forEach(function (c, i) { c.classList.toggle('active', i === 0); });
          render();
        });
      }
      renderPagination(0);
      return;
    }

    grid.innerHTML = slice.map(DP.renderPostCard).join('');
    renderPagination(totalPages);
  }

  let debounce;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        currentPage = 1;
        render();
      }, 120);
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', function () {
      if (searchInput) { searchInput.value = ''; searchInput.focus(); }
      currentPage = 1;
      render();
    });
  }
  if (yearSelect) {
    yearSelect.addEventListener('change', function () {
      activeYear = yearSelect.value;
      currentPage = 1;
      render();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      activeSort = sortSelect.value;
      currentPage = 1;
      render();
    });
  }
  if (pagerEl) {
    pagerEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.page-btn');
      if (!btn || btn.disabled) return;
      currentPage = parseInt(btn.getAttribute('data-page'), 10);
      render();
      window.scrollTo({ top: 140, behavior: 'smooth' });
    });
  }

  render();
})();
