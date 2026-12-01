(() => {
  // miniatures YouTube manquantes
  document.querySelectorAll('img.thumb').forEach(i => { if (i.complete && !i.naturalWidth) i.remove(); else i.addEventListener('error', () => i.remove()); });
  // même photo réutilisée pour le portrait
  const src = document.getElementById('photo').src;
  document.querySelectorAll('img[data-photo]').forEach(i => i.src = src);

  // menu mobile
  const tog = document.getElementById('menu-toggle'), nav = document.getElementById('site-nav');
  const mq = matchMedia('(max-width: 720px)');
  function setMenu(open) { tog.setAttribute('aria-expanded', open); tog.textContent = open ? 'Fermer' : 'Menu'; nav.hidden = mq.matches && !open; }
  setMenu(false);
  mq.addEventListener('change', () => setMenu(false));
  tog.addEventListener('click', () => setMenu(tog.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a') && mq.matches) setMenu(false); });




  // bulle "Lancer un son" + mini lecteur
  const tracks = [['Mal au cœur','sp:4CKScdzviHrxWQapW1T3oi'],['Vaurien','HgeK6044ZoQ'],['Ça paye','nRnMbvtVCh8'],['On side (CCTF)','sp:6lZUo04QCjASWBTAAn7jfa']];
  const petal = document.getElementById('petal'), mini = document.getElementById('mini'), frame = document.getElementById('mini-frame'), mTitle = document.getElementById('mini-title');
  let cur = -1, closed = false;
  const play = i => { cur = (i + tracks.length) % tracks.length; mTitle.textContent = tracks[cur][0];
    const id = tracks[cur][1], sp = id.startsWith('sp:');
    mini.classList.toggle('is-spotify', sp);
    frame.src = sp ? 'https://open.spotify.com/embed/track/' + id.slice(3) + '?utm_source=generator&theme=0'
                   : 'https://www.youtube.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&modestbranding=1&fs=0'; };
  const onScroll = () => { if (!closed && mini.hidden && scrollY > 120) petal.hidden = false; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  petal.addEventListener('click', () => { petal.hidden = true; mini.hidden = false; play(Math.floor(Math.random() * tracks.length)); });
  document.getElementById('mini-prev').addEventListener('click', () => play(cur - 1));
  document.getElementById('mini-next').addEventListener('click', () => play(cur + 1));
  document.getElementById('mini-close').addEventListener('click', () => { frame.src = 'about:blank'; mini.hidden = true; petal.hidden = false; });

  // prochaine date
  const dBtn = document.getElementById('date-btn'), ev = document.getElementById('event');
  if (dBtn) {
    if (Date.now() > Date.parse(dBtn.dataset.until)) { dBtn.hidden = true; document.getElementById('listen-hero').hidden = false; }
    dBtn.addEventListener('click', () => { ev.hidden = false; document.getElementById('event-close').focus(); });
    document.getElementById('event-close').addEventListener('click', () => { ev.hidden = true; });
    ev.addEventListener('click', e => { if (e.target === ev) ev.hidden = true; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') ev.hidden = true; });
  }
  // panneau écouter
  const dlg = document.getElementById('listen');
  document.querySelectorAll('[data-listen]').forEach(b => b.addEventListener('click', () => { dlg.hidden = false; document.getElementById('listen-close').focus(); }));
  const close = () => { dlg.hidden = true; };
  document.getElementById('listen-close').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
