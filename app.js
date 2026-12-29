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
  // l'API Spotify n'est chargée qu'au premier son Spotify lancé (aucune connexion à Spotify avant)
  const chargerApiSpotify = () => {
    if (chargerApiSpotify.fait) return; chargerApiSpotify.fait = true;
    const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.body.appendChild(s);
  };
  const loadSpotify = tr => {
    spTrack = tr;
    if (!spApi) { chargerApiSpotify(); // secours si l'API Spotify ne charge pas : lecteur simple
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
    else frame.src = 'https://www.youtube-nocookie.com/embed/' + tr.yt + '?autoplay=1&playsinline=1&rel=0&modestbranding=1&fs=0&start=' + tr.start + '&end=' + (tr.start + CLIP);
  };
  const onScroll = () => { if (!closed && mini.hidden && document.getElementById('stage').hidden && scrollY > 120) petal.hidden = false; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // personnage qui rappe : fichiers audio hébergés sur le site (/sons/…)
  // start = seconde où il commence à rapper ; chaque extrait dure CLIP secondes
  const SONGS = window.ODDYEL_SONGS || [
    { t: 'Mal au cœur', src: '/sons/mal-au-coeur.mp3', start: 0 },
    { t: 'On side (CCTF)', src: '/sons/on-side.mp3', start: 0 },
    { t: 'Ça paye', src: '/sons/oddyel.mp3', start: 0 },
    { t: 'Vaurien', src: '/sons/vaurien.mp3', start: 0 },
  ];
  const stage = document.getElementById('stage'), audio = document.getElementById('stage-audio'), sTitle = document.getElementById('stage-title'), sPlay = document.getElementById('stage-play'), rapperImg = document.getElementById('rapper-img'), notes = document.getElementById('notes');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let derniereNote = 0;
  let sCur = -1, actx = null, analyser = null, buf = null, raf = 0;
  const setPlaying = on => { stage.classList.toggle('playing', on); rapperImg.src = on && !calme ? '/perso/rappe.webp' : '/perso/repos.png'; sPlay.textContent = on ? '❚❚' : '▶'; sPlay.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); };
  const placeWaves = () => { const r = rapperImg.getBoundingClientRect(); stage.style.setProperty('--mx', (r.left + r.width * .435) + 'px'); stage.style.setProperty('--my', (r.top + r.height * .268) + 'px'); };
  const lips = () => {
    let lvl = 0;
    if (analyser) { analyser.getByteTimeDomainData(buf); let sum = 0; for (let k = 0; k < buf.length; k++) { const v = (buf[k] - 128) / 128; sum += v * v; } lvl = Math.min(1, Math.sqrt(sum / buf.length) * 4); }
    // une note de musique sort de la bouche / du micro quand le son tape
    const t = performance.now();
    if (!calme && t - derniereNote > (analyser ? 300 : 550) && (!analyser || lvl > .18)) {
      derniereNote = t;
      const n = document.createElement('span'), micro = Math.random() < .5;
      n.textContent = ['♪', '♫', '♪', '♬'][Math.floor(Math.random() * 4)];
      n.style.cssText = '--x:' + (micro ? 37 : 45) + '%;--y:' + (micro ? 23 : 27) + '%;--dx:' + Math.round(-30 + Math.random() * 46) + 'px;--r:' + Math.round(-30 + Math.random() * 60) + 'deg;--s:' + Math.round(13 + Math.random() * 9) + 'px';
      notes.appendChild(n); n.addEventListener('animationend', () => n.remove());
    }
    raf = requestAnimationFrame(lips);
  };
  const ensureAudio = () => {
    if (actx) return;
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); const srcNode = actx.createMediaElementSource(audio); analyser = actx.createAnalyser(); analyser.fftSize = 512; buf = new Uint8Array(analyser.fftSize); srcNode.connect(analyser); analyser.connect(actx.destination); } catch (e) { analyser = null; }
  };
  const playSong = i => {
    sCur = (i + SONGS.length) % SONGS.length; const sg = SONGS[sCur];
    sTitle.textContent = sg.t; audio.src = sg.src;
    audio.addEventListener('loadedmetadata', () => { audio.currentTime = sg.start || 0; }, { once: true });
    ensureAudio(); if (actx && actx.state === 'suspended') actx.resume();
    audio.play().catch(() => setPlaying(false));
  };
  audio.addEventListener('play', () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(lips); });
  audio.addEventListener('pause', () => { setPlaying(false); cancelAnimationFrame(raf); });
  audio.addEventListener('ended', () => playSong(sCur + 1));
  sPlay.addEventListener('click', () => { if (audio.paused) audio.play(); else audio.pause(); });
  document.getElementById('stage-prev').addEventListener('click', () => playSong(sCur - 1));
  document.getElementById('stage-next').addEventListener('click', () => playSong(sCur + 1));
  document.getElementById('stage-close').addEventListener('click', () => { audio.pause(); stage.hidden = true; petal.hidden = false; });
  addEventListener('resize', () => { if (!stage.hidden) placeWaves(); });

  petal.addEventListener('click', () => {
    petal.hidden = true;
    if (SONGS.length) { stage.hidden = false; placeWaves(); playSong(Math.floor(Math.random() * SONGS.length)); }
    else { mini.hidden = false; play(Math.floor(Math.random() * tracks.length)); }
  });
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
