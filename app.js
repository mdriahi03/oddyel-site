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




  // bulle "Lancer un son" + mini lecteur (extraits de 30 s, à partir du début du chant)
  // start = seconde où il commence à chanter (à ajuster)
  const CLIP = 30;
  const tracks = [
    { t: 'Mal au cœur',    yt: '9F3dRooPpqg', start: 0 },
    { t: 'Vaurien',        yt: 'HgeK6044ZoQ', start: 0 },
    { t: 'Ça paye',        yt: 'nRnMbvtVCh8', start: 0 },
    { t: 'On side (CCTF)', sp: '6lZUo04QCjASWBTAAn7jfa', start: 0 },
  ];
  const petal = document.getElementById('petal'), mini = document.getElementById('mini'), frame = document.getElementById('mini-frame'), mTitle = document.getElementById('mini-title');
  let cur = -1, closed = false, spApi = null, spCtl = null, spTrack = null, spSought = false;
  window.onSpotifyIframeApiReady = api => { spApi = api; if (spTrack) loadSpotify(spTrack); };
  const loadSpotify = tr => {
    spTrack = tr;
    if (!spApi) { // secours si l'API Spotify ne charge pas : lecteur simple
      clearTimeout(loadSpotify.t); loadSpotify.t = setTimeout(() => { if (!spApi && spTrack === tr) document.getElementById('sp-host').innerHTML = '<iframe src="https://open.spotify.com/embed/track/' + tr.sp + '?utm_source=generator&theme=0" allow="autoplay; encrypted-media" title="' + tr.t + '"></iframe>'; }, 2500);
      return; }
    const uri = 'spotify:track:' + tr.sp; spSought = false;
    const go = () => { spCtl.loadUri(uri); spCtl.play(); };
    if (spCtl) return go();
    document.getElementById('sp-host').textContent = '';
    const host = document.getElementById('sp-host'), el = document.createElement('div'); host.appendChild(el);
    spApi.createController(el, { uri, width: '100%', height: 152 }, c => {
      spCtl = c;
      c.addListener('ready', () => c.play());
      c.addListener('playback_update', e => {
        const t = spTrack; if (!t || !e.data || e.data.isPaused) return;
        const pos = e.data.position / 1000;
        if (!spSought && t.start > 0 && pos < t.start - 1) { spSought = true; c.seek(t.start); return; }
        if (pos >= t.start + CLIP) c.pause();
      });
    });
  };
  const stopAll = () => { frame.src = 'about:blank'; if (spCtl) spCtl.pause(); spTrack = null; };
  const play = i => {
    cur = (i + tracks.length) % tracks.length; const tr = tracks[cur]; mTitle.textContent = tr.t;
    stopAll(); mini.classList.toggle('is-spotify', !!tr.sp);
    if (tr.sp) loadSpotify(tr);
    else frame.src = 'https://www.youtube.com/embed/' + tr.yt + '?autoplay=1&playsinline=1&rel=0&modestbranding=1&fs=0&start=' + tr.start + '&end=' + (tr.start + CLIP);
  };
  const onScroll = () => { if (!closed && mini.hidden && scrollY > 120) petal.hidden = false; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  petal.addEventListener('click', () => { petal.hidden = true; mini.hidden = false; play(Math.floor(Math.random() * tracks.length)); });
  document.getElementById('mini-prev').addEventListener('click', () => play(cur - 1));
  document.getElementById('mini-next').addEventListener('click', () => play(cur + 1));
  document.getElementById('mini-close').addEventListener('click', () => { stopAll(); mini.hidden = true; petal.hidden = false; });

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
