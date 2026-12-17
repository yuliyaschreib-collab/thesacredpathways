(() => {
  const menu = document.querySelector('.jm-toggle');
  if (menu) {
    document.documentElement.classList.add('jm-ready');
    menu.addEventListener('click', () => {
      menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
    });
  }

  const entrance = document.getElementById('pathway-entrance');
  const panels = [...document.querySelectorAll('[data-jm-panel]')];
  if (!entrance || !panels.length) return;

  const main = entrance.closest('main');
  const back = main.querySelector('.jm-reader-back');
  const links = [...entrance.querySelectorAll('a[href^="#"]')];
  const destinations = new Set(links.map(link => link.hash.slice(1)));
  let opener;

  function render(navigating = false) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); }
    catch { id = ''; }

    const target = document.getElementById(id);
    // The Books map fetches its town data and creates its part-N anchors asynchronously.
    const mapPart = /^part-\d+$/.test(id) ? document.getElementById('journey') : null;
    const panel = (target || mapPart)?.closest('[data-jm-panel]');
    panels.forEach(item => { item.hidden = item !== panel; });
    entrance.hidden = Boolean(panel);
    back.hidden = !panel;
    main.toggleAttribute('data-jm-reading', Boolean(panel));

    if (!panel) {
      if (navigating && (!id || id === entrance.id || target === main || entrance.contains(target))) {
        const restore = target && target !== entrance && entrance.contains(target) ? target : (opener || entrance);
        restore.focus({preventScroll:true});
        window.scrollTo({top:0, behavior:'instant'});
      }
      return;
    }

    opener = links.find(link => panel.contains(document.getElementById(link.hash.slice(1))));
    if (destinations.has(id)) {
      // Present the start of this article along with its return navigation.
      if (target && navigating) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
      }
      window.scrollTo({top:0, behavior:'instant'});
    } else if (target) {
      target.scrollIntoView({block:'start',behavior:'instant'});
    } else if (mapPart) {
      const observer = new MutationObserver(() => {
        const part = document.getElementById(id);
        if (part || mapPart.querySelector('.journey__fallback') || location.hash.slice(1) !== id) {
          observer.disconnect();
          if (part && location.hash.slice(1) === id) part.scrollIntoView({block:'start'});
        }
      });
      observer.observe(mapPart,{childList:true,subtree:true});
    }
  }
  window.addEventListener('hashchange', () => render(true));
  render();
})();
