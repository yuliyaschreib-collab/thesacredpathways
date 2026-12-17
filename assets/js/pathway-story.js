(() => {
  const reader = document.querySelector('.pathway-story');
  if (!reader) return;

  function openChapter(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !reader.contains(target)) return;
    const chapter = target.closest('.story-chapter');
    if (!chapter) return;
    chapter.querySelector('.story-more').open = true;
    target.scrollIntoView({block:'start', behavior:'instant'});
  }

  // A link to the current fragment does not send a second hashchange.
  reader.querySelector('.story-index').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) openChapter(link.hash);
  });
  window.addEventListener('hashchange', () => openChapter(location.hash));
  openChapter(location.hash);
})();
