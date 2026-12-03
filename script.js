/* Proposta James & Daiane — JS puro, sem dependências. */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = innerWidth < 700;
  const cv = $('#fx'), ctx = cv.getContext('2d');
  const roseColors = ['#c1273f', '#F4A6C1', '#e0527a', '#d63b5f'];
  let W, H, dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr,0,0,dpr,0,0); };
  addEventListener('resize', resize); resize();

  /* ---------- Pétalas, corações e pontos de luz (canvas) ---------- */
  const parts = []; let limit = reduce ? 6 : mobile ? 22 : 40;
  const cols = ['#F4A6C1', '#e0527a', '#c1273f', '#ff8fb3'];
  const make = (kind, y) => ({
    kind, x: Math.random() * W, y: y ?? -20, s: 6 + Math.random() * 10 * (kind === 'dot' ? .3 : 1),
    vy: .5 + Math.random() * 1.1, vx: (Math.random() - .5) * .6, r: Math.random() * 6, vr: (Math.random() - .5) * .05,
    ph: Math.random() * 6, c: cols[Math.random() * 4 | 0], life: kind === 'heart' ? 1 : null
  });
  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.kind === 'petal') { ctx.globalAlpha = .85; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * .55, 0, 0, 7); ctx.fill(); }
    else if (p.kind === 'heart') { ctx.globalAlpha = p.life; ctx.font = p.s * 2 + 'px serif'; ctx.fillText('❤', 0, 0); }
    else { ctx.globalAlpha = .4 + Math.sin(p.ph) * .4; ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    const petals = parts.filter(p => p.kind === 'petal').length;
    if (petals < limit && Math.random() < .25) parts.push(make('petal'));
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.ph += .04; p.r += p.vr;
      if (p.kind === 'petal') { p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * .8; }
      else if (p.kind === 'heart') { p.y -= 1.2; p.life -= .006; }
      else { p.y -= .15; p.x += Math.sin(p.ph) * .2; }
      if (p.y > H + 30 || p.y < -40 || (p.life !== null && p.life <= 0)) parts.splice(i, 1); else draw(p);
    }
    requestAnimationFrame(loop);
  })();
  for (let i = 0; i < (mobile ? 12 : 25); i++) parts.push(make('dot', Math.random() * H));

  /* ---------- Cenas ---------- */
  const go = id => { document.querySelectorAll('.scene').forEach(s => s.classList.toggle('active', s.id === id)); };
  const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 300) : ms));

  /* ---------- Música (opcional; só após clique) ---------- */
  const audio = $('#audio'), mBtn = $('#music');
  fetch('assets/musica.mp3', { method: 'HEAD' }).then(r => { if (r.ok) mBtn.hidden = false; }).catch(() => {});
  mBtn.onclick = () => { if (audio.paused) { audio.play(); mBtn.classList.remove('off'); } else { audio.pause(); mBtn.classList.add('off'); } };

  /* ---------- Carta com escrita gradual ---------- */
  const msg = `Existem encontros que parecem acontecer por acaso, mas que fazem a gente acreditar que algumas pessoas chegam à nossa vida por um motivo especial.

Eu poderia tentar encontrar as palavras mais bonitas do mundo, mas nenhuma delas seria suficiente para explicar o carinho que sinto por você.

Quero construir momentos, compartilhar sonhos, enfrentar desafios, sorrir nas conquistas e estar presente também nos dias difíceis.

Não quero prometer uma vida perfeita. Quero oferecer meu amor, minha parceria, meu respeito e a vontade de escolher você todos os dias.

E hoje eu tenho uma pergunta que vem do fundo do meu coração...`;
  let skipped = false, started = false;
  async function writeLetter() {
    if (started) return; started = true;
    const box = $('#text'); box.innerHTML = '';
    const spans = [...msg].map(ch => { const s = document.createElement('span'); s.className = 'c'; s.textContent = ch; box.appendChild(s); return s; });
    for (const s of spans) {
      if (skipped) { s.classList.add('on'); continue; }
      s.classList.add('on'); await wait(/[.,]/.test(s.textContent) ? 140 : 32);
    }
    await wait(2800); /* pausa dramática */
    go('ask');
  }
  $('#skip').onclick = () => { skipped = true; };

  $('#open').onclick = async () => {
    for (let i = 0; i < 14; i++) setTimeout(() => { const h = make('heart', H + 10); h.x = W / 2 + (Math.random() - .5) * W * .6; parts.push(h); }, i * 90);
    limit += 10;
    audio.play().catch(() => {}); /* só roda se o arquivo existir e o navegador permitir */
    await wait(1600); go('letter'); writeLetter();
  };

  /* ---------- Botão NÃO: nenhum evento é ligado de propósito ---------- */

  /* ---------- SIM: o grande final ---------- */
  function rose(color, size) {
    const petals = [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="50" cy="50" rx="${36 - i * 5}" ry="${30 - i * 4}" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="1" transform="rotate(${i * 47} 50 50)"/>`).join('');
    return `<svg viewBox="0 0 100 160" width="${size}" height="${size * 1.6}">
      <path d="M50 90 Q46 125 50 160" stroke="#183D2B" stroke-width="5" fill="none"/>
      <path d="M48 120 Q18 100 12 120 Q30 135 48 120Z" fill="#1f5a3d"/><path d="M52 135 Q82 115 90 135 Q70 150 52 135Z" fill="#183D2B"/>
      ${petals}<circle cx="50" cy="50" r="4" fill="rgba(0,0,0,.3)"/></svg>`;
  }
  const backdrop = $('#rose-background');
  for (let i = 0, count = mobile ? 10 : 16; i < count; i++) {
    const flower = document.createElement('div');
    flower.innerHTML = rose(roseColors[i % roseColors.length], 36 + Math.random() * 28);
    const svg = flower.firstChild;
    svg.style.left = (i % 4) * 27 + Math.random() * 8 + '%';
    svg.style.top = Math.floor(i / 4) * 34 + Math.random() * 8 + '%';
    svg.style.transform = 'rotate(' + (Math.random() * 50 - 25) + 'deg)';
    backdrop.appendChild(svg);
  }
  $('#yes').onclick = async () => {
    $('#yes').disabled = true;
    limit = reduce ? 20 : mobile ? 70 : 140; /* centenas de pétalas */
    for (let i = 0; i < limit; i++) parts.push(make('petal', -Math.random() * H));
    document.body.style.transition = 'filter 2s'; /* escurece suavemente */
    await wait(1800);
    const g = $('#garden'), n = mobile ? 22 : 36;
    g.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const flower = document.createElement('div');
      flower.className = 'garden-rose';
      flower.innerHTML = rose(roseColors[i % roseColors.length], 42 + Math.random() * 38);
      flower.style.left = Math.random() * 94 + '%';
      flower.style.top = Math.random() * 88 + '%';
      flower.style.setProperty('--turn', (Math.random() * 50 - 25) + 'deg');
      flower.style.transitionDelay = (Math.random() * 1.2) + 's';
      g.appendChild(flower);
    }
    go('final');
    /* contador de corações */
    let c = 0; const el = $('#n');
    setTimeout(() => setInterval(() => { c += 1 + (Math.random() * 3 | 0); el.textContent = c; if (!reduce && c % 4 === 0) { const h = make('heart', H); parts.push(h); } }, 420), 7000);
  };
})();
