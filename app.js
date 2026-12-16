(() => {
  /* ---------- Pixel renderer ---------- */
  function drawMap(ctx, map, pal, ox = 0, oy = 0) {
    map.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.' || !pal[ch]) return;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      });
    });
  }

  const DARUMA = ['..RRRR..', '.RRRRRR.', 'RRwwwwRR', 'RwLwwOwR', 'RwwwwwwR', 'RRRggRRR', '.RRggRR.', '..RRRR..'];

  /* ---------- Avatar (32×32) ---------- */
  const AVATAR = [
    '................................',
    '................................',
    '...........KKKKKKKKKK...........',
    '..........KHHHHHhhHHHK..........',
    '.........KHHHHHHhhhHHHK.........',
    '.........KHHHHHHHHhhHHK.........',
    '.........KHHHHHHHHHHHHK.........',
    '.........KHHSSSSSSSSHHK.........',
    '.........KHSSSSSSSSSSHK.........',
    '.........KSShHHSSHHhSSK.........',
    '........KSSSWESSSSEWSSSK........',
    '........KsSSSSSsSSmSSSsK........',
    '........KsSSMSSssSSMSSsK........',
    '.........KSSSwwwwwwSSSK.........',
    '.........KsSSSMMMMSSSsK.........',
    '..........KsSSSSSSSSsK..........',
    '...........KsSSSSSSsK...........',
    '...........KJnsSSSSsnJK.........',
    '....KJJJJJJJlJnSSnJlJJJJJJJK....',
    '...KJJJJJJJJJlJnnJlJJJJJJJJJK...',
    '..KJJJJJJJJJJJJJZjJJJJJJJJJJJK..',
    '..KJJJJJJJJJJnJJZjJnJJJJJJJJJK..',
    '..KJJJJJJJJJJJJJZjJJJJJJJJJJJK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KJlJJJjJJJJJJJZjJJJJJjJJJjjK..',
    '..KjjjjjjJJJJJJJZjJJJJJjjjjjjK..'
  ];
  const AV_PAL = {
    K: '#2a1712', H: '#3f261a', h: '#6e4430', S: '#f1c4a5', s: '#d49a7c', E: '#33475e', W: '#ffffff',
    M: '#a8443d', m: '#7a4a36', w: '#ffffff', J: '#bfc8b0', j: '#97a089', l: '#dde4d0', Z: '#5e6656', n: '#4a4f48'
  };
  const BG_DARUMA = { R: '#8a2a24', w: '#c9bcab', L: '#1a1414', O: '#1a1414', g: '#9c7a30' };

  const av = document.getElementById('avatar');
  const actx = av.getContext('2d');
  function drawAvatar(blinking) {
    actx.fillStyle = '#1a1220';
    actx.fillRect(0, 0, 32, 32);
    for (let ty = -1; ty < 4; ty++) {
      for (let tx = -1; tx < 4; tx++) {
        const ox = tx * 10 + (ty % 2 ? 5 : 0);
        drawMap(actx, DARUMA, BG_DARUMA, ox, ty * 10 - 1);
      }
    }
    drawMap(actx, AVATAR, AV_PAL);
    if (blinking) {
      actx.fillStyle = '#3f261a';
      actx.fillRect(12, 10, 2, 1); actx.fillRect(18, 10, 2, 1);
    }
  }
  drawAvatar(false);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    setInterval(() => { drawAvatar(true); setTimeout(() => drawAvatar(false), 140); }, 3600);
  }

  /* ---------- Trophy (12×12) ---------- */
  const TROPHY = [
    '............',
    '.GGGGGGGGGG.',
    'GGYYYYYYYYGG',
    'G.GYYYYYYG.G',
    'G.GYYYYYYG.G',
    '.GGYYYYYYGG.',
    '...GYYYYG...',
    '....GYYG....',
    '.....GG.....',
    '....GYYG....',
    '...GGGGGG...',
    '...DDDDDD...'
  ];
  drawMap(document.getElementById('trophy').getContext('2d'), TROPHY, { G: '#b07d1a', Y: '#f2b632', D: '#6e4430' });

  /* ---------- Quest darumas: one eye = in progress, two eyes = cleared ---------- */
  document.querySelectorAll('canvas[data-daruma]').forEach(c => {
    const both = c.dataset.daruma === 'two';
    drawMap(c.getContext('2d'), DARUMA, { R: '#e2372c', w: '#f6efe2', L: '#1a1414', O: both ? '#1a1414' : '#f6efe2', g: '#f2b632' });
  });

  /* ---------- 8-bit blip (plays only after a click) ---------- */
  let audio;
  function blip() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(660, audio.currentTime);
      o.frequency.setValueAtTime(990, audio.currentTime + 0.05);
      g.gain.setValueAtTime(0.05, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12);
      o.connect(g).connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.13);
    } catch (e) { /* no sound available */ }
  }
  document.querySelectorAll('[data-sfx]').forEach(el => el.addEventListener('click', blip));

  /* ---------- Copy buttons ---------- */
  const toast = document.getElementById('toast');
  function selectText(el) {
    const r = document.createRange(); r.selectNodeContents(el);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.copy);
      const text = el.textContent.trim();
      const done = () => { toast.textContent = 'Copied: ' + text; };
      const fallback = () => { selectText(el); toast.textContent = 'Selected · press Ctrl/Cmd+C'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
    });
  });
})();
