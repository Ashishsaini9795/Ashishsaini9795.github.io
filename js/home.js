/* DrPhysioIQ — Minimal HomeScreen live counts updater */
(async function () {
  'use strict';
  try {
    const posts = await window.DrPhysio.loadPosts();
    const c1 = document.getElementById('statTotalPosts');
    const c2 = document.getElementById('statStudyNotes');
    const c3 = document.getElementById('statSpecialTests');
    if (c1) c1.textContent = String(posts.length);
    if (c2) c2.textContent = String(posts.filter(function (p) { return p.category === 'Study Notes'; }).length);
    if (c3) c3.textContent = String(posts.filter(function (p) { return p.category === 'Special Tests'; }).length);
  } catch (e) {}
})();
