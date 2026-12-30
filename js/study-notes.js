/* =========================================================================
   DrPhysioIQ — Interactive BPT Study Notes & Syllabus Explorer
   Includes student progress checklist saved in localStorage
   ========================================================================= */

(async function () {
  'use strict';
  const DP = window.DrPhysio;
  const tabsEl = document.getElementById('yearTabs');
  const containerEl = document.getElementById('syllabusContainer');
  const searchInput = document.getElementById('syllabusSearch');
  const progressText = document.getElementById('studyProgressText');
  const progressFill = document.getElementById('studyProgressFill');
  const resetProgressBtn = document.getElementById('resetProgressBtn');
  const relatedNotesGrid = document.getElementById('studyRelatedGrid');

  if (!containerEl) return;

  const STORAGE_KEY = 'dp_syllabus_done_v1';
  let doneMap = {};
  try { doneMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { doneMap = {}; }

  const params = new URLSearchParams(location.search);
  let activeYear = params.get('year') || 'Final Year';
  if (['First Year', 'Second Year', 'Third Year', 'Final Year'].indexOf(activeYear) === -1) {
    activeYear = 'Final Year';
  }

  let syllabus = null;
  let posts = [];
  try {
    const [sylRes, loadedPosts] = await Promise.all([
      fetch('data/syllabus.json'),
      DP.loadPosts()
    ]);
    syllabus = await sylRes.json();
    posts = loadedPosts;
  } catch (err) {
    containerEl.innerHTML = '<div class="empty-state"><h3>Unable to load syllabus</h3><p>Please refresh the page.</p></div>';
    return;
  }

  function saveDone() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(doneMap)); } catch (e) {}
  }

  function updateProgress(totalTopics, doneCount) {
    const pct = totalTopics > 0 ? Math.round((doneCount / totalTopics) * 100) : 0;
    if (progressText) progressText.textContent = doneCount + ' of ' + totalTopics + ' topics completed (' + pct + '%)';
    if (progressFill) progressFill.style.width = pct + '%';
  }

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.querySelectorAll('.year-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-year') === activeYear);
    });
  }

  function renderYear() {
    renderTabs();
    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let totalTopics = 0;
    let doneCount = 0;
    let html = '';

    if (activeYear === 'Final Year') {
      const subjects = syllabus.year4 || [];
      subjects.forEach(function (subj, sIdx) {
        const filteredModules = subj.modules.map(function (mod) {
          const topics = mod.topics.filter(function (t) {
            return !q || t.title.toLowerCase().indexOf(q) !== -1 || mod.title.toLowerCase().indexOf(q) !== -1 || subj.title.toLowerCase().indexOf(q) !== -1;
          });
          return { label: mod.label, title: mod.title, topics: topics };
        }).filter(function (m) { return m.topics.length > 0; });

        if (!filteredModules.length) return;
        const isOpen = sIdx === 0 || !!q;

        html += '<div class="subject-block">' +
          '<button type="button" class="subject-header" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
            '<h3>' + DP.escapeHtml(subj.title) + '</h3>' +
            '<span class="acc-chev">' + (isOpen ? DP.ICONS.chevronUp : DP.ICONS.chevronDown) + '</span>' +
          '</button>' +
          '<div class="subject-content"' + (isOpen ? '' : ' hidden') + '>';

        filteredModules.forEach(function (mod, mIdx) {
          html += '<div class="module-group">' +
            '<div class="module-heading">' + DP.escapeHtml((mod.label ? mod.label + ': ' : '') + mod.title) + '</div>' +
            '<div class="topic-list">';
          mod.topics.forEach(function (t, tIdx) {
            const key = 'y4-' + sIdx + '-' + mod.label + '-' + t.title.slice(0, 32);
            const checked = !!doneMap[key];
            totalTopics++;
            if (checked) doneCount++;
            html += '<div class="topic-row' + (checked ? ' done' : '') + '">' +
              '<input type="checkbox" id="chk-' + sIdx + '-' + mIdx + '-' + tIdx + '" data-key="' + DP.escapeHtml(key) + '"' + (checked ? ' checked' : '') + ' aria-label="Mark completed"/>' +
              '<span class="topic-title">' + DP.escapeHtml(t.title) + '</span>' +
              (t.published
                ? '<a class="topic-link" href="' + DP.escapeHtml(t.url) + '">Read Notes</a>'
                : '<span class="topic-soon">Coming Soon</span>') +
            '</div>';
          });
          html += '</div></div>';
        });

        html += '</div></div>';
      });
    } else {
      const yrObj = (syllabus.otherYears || []).find(function (y) { return y.year === activeYear; });
      if (yrObj) {
        html += '<div class="section-head" style="margin-bottom:18px;"><div><h2 class="section-title">' + DP.escapeHtml(yrObj.title) + '</h2><p class="section-desc">' + DP.escapeHtml(yrObj.subtitle) + '</p></div></div>';
        yrObj.subjects.forEach(function (subj, sIdx) {
          const topics = subj.topics.filter(function (t) {
            const label = typeof t === 'string' ? t : t.title;
            return !q || label.toLowerCase().indexOf(q) !== -1 || subj.name.toLowerCase().indexOf(q) !== -1;
          });
          if (!topics.length) return;
          html += '<div class="subject-block">' +
            '<button type="button" class="subject-header" aria-expanded="true">' +
              '<h3>' + DP.escapeHtml(subj.name) + '</h3>' +
              '<span class="acc-chev">' + DP.ICONS.chevronUp + '</span>' +
            '</button>' +
            '<div class="subject-content"><div class="topic-list" style="margin-top:14px;">';
          topics.forEach(function (t, tIdx) {
            const label = typeof t === 'string' ? t : t.title;
            const url = (typeof t === 'object' && t.url) ? t.url : 'articles.html?q=' + encodeURIComponent(label.split(':')[0].split(' ')[0]);
            const btnTxt = (typeof t === 'object' && t.published) ? 'Open Notes' : 'Search';
            const key = activeYear + '-' + sIdx + '-' + tIdx;
            const checked = !!doneMap[key];
            totalTopics++;
            if (checked) doneCount++;
            html += '<div class="topic-row' + (checked ? ' done' : '') + '">' +
              '<input type="checkbox" data-key="' + DP.escapeHtml(key) + '"' + (checked ? ' checked' : '') + ' aria-label="Mark completed"/>' +
              '<span class="topic-title">' + DP.escapeHtml(label) + '</span>' +
              '<a class="topic-link" href="' + DP.escapeHtml(url) + '">' + btnTxt + '</a>' +
            '</div>';
          });
          html += '</div></div></div>';
        });
      }
    }

    if (!html) {
      html = '<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><h3>No syllabus topics match</h3><p>Try another keyword or switch BPT year tabs.</p></div>';
    }

    containerEl.innerHTML = html;
    updateProgress(totalTopics, doneCount);

    // Related published articles for this year
    if (relatedNotesGrid) {
      const rel = posts.filter(function (p) {
        if (activeYear === 'First Year') return p.bptYear === 'First Year';
        if (activeYear === 'Final Year') return p.category === 'Study Notes' && p.bptYear === 'Final Year';
        if (activeYear === 'Third Year') return p.category === 'Special Tests' || p.bptYear === 'Third Year';
        return p.bptYear === 'Second Year';
      }).slice(0, 6);
      relatedNotesGrid.innerHTML = rel.map(DP.renderPostCard).join('');
    }
  }

  // Event delegation for accordion toggle & checklist tracking
  containerEl.addEventListener('click', function (e) {
    const hdr = e.target.closest('.subject-header');
    if (hdr) {
      const content = hdr.nextElementSibling;
      const expanded = hdr.getAttribute('aria-expanded') === 'true';
      hdr.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      content.hidden = expanded;
      const icon = hdr.querySelector('.acc-chev');
      if (icon) icon.innerHTML = expanded ? DP.ICONS.chevronDown : DP.ICONS.chevronUp;
    }
  });

  containerEl.addEventListener('change', function (e) {
    const chk = e.target;
    if (chk.type !== 'checkbox') return;
    const key = chk.getAttribute('data-key');
    if (chk.checked) doneMap[key] = 1;
    else delete doneMap[key];
    saveDone();
    chk.closest('.topic-row').classList.toggle('done', chk.checked);
    const all = containerEl.querySelectorAll('input[type="checkbox"]');
    const done = containerEl.querySelectorAll('input[type="checkbox"]:checked');
    updateProgress(all.length, done.length);
  });

  if (tabsEl) {
    tabsEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.year-tab');
      if (!btn) return;
      activeYear = btn.getAttribute('data-year');
      history.replaceState(null, '', 'study-notes.html?year=' + encodeURIComponent(activeYear));
      renderYear();
    });
  }

  if (searchInput) {
    let debounce;
    searchInput.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(renderYear, 120);
    });
  }

  if (resetProgressBtn) {
    resetProgressBtn.addEventListener('click', function () {
      doneMap = {};
      saveDone();
      renderYear();
      DP.showToast('Study checklist reset');
    });
  }

  renderYear();
})();
