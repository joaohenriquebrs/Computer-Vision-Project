/**
 * simulation.js
 * Realidades Múltiplas — Motor de renderização Canvas 2D
 * Modos: AR | VR | XR | CV
 */

const canvas = document.getElementById('c');
const ctx    = canvas.getContext('2d');

let mode    = 'ar';
let opacity = 0.7;
let speed   = 5;
let t       = 0;
let frame   = 0;
let lastTS  = performance.now();
let fps     = 60;
let raf;

// Cache de partículas por modo (resetado ao trocar)
let stars = null;
let cvPts = null;

/* ─── RESIZE ──────────────────────────────────────────────────────────── */
function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  canvas.width  = r.width;
  canvas.height = r.height;
}
resize();
window.addEventListener('resize', resize);

/* ─── MODO AR ─────────────────────────────────────────────────────────── */
function drawAR(W, H) {
  ctx.fillStyle = '#0a0e1a';
  ctx.fillRect(0, 0, W, H);

  // Grade de perspectiva (chão)
  const vp = { x: W / 2, y: H * 0.55 };
  ctx.strokeStyle = 'rgba(29,158,117,0.25)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= 12; i++) {
    const xi = (i / 12) * W;
    ctx.beginPath(); ctx.moveTo(xi, H); ctx.lineTo(vp.x, vp.y); ctx.stroke();
  }
  for (let j = 1; j < 7; j++) {
    const yf = j / 7;
    const y  = vp.y + (H - vp.y) * yf;
    ctx.beginPath();
    ctx.moveTo(W * (0.5 - 0.5 * yf), y);
    ctx.lineTo(W * (0.5 + 0.5 * yf), y);
    ctx.stroke();
  }

  // Objetos AR flutuantes
  const objs = [
    { x: 0.25, y: 0.35, r: 22, col: 'rgba(29,158,117,'  },
    { x: 0.60, y: 0.28, r: 16, col: 'rgba(55,138,221,'  },
    { x: 0.75, y: 0.45, r: 14, col: 'rgba(216,90,48,'   },
  ];
  objs.forEach((o, i) => {
    const pulse = Math.sin(t * 0.04 * speed + i * 2) * 0.2;
    const px = o.x * W + Math.sin(t * 0.02 * speed + i) * 8;
    const py = o.y * H + Math.cos(t * 0.015 * speed + i) * 5;

    ctx.beginPath(); ctx.arc(px, py, o.r, 0, Math.PI * 2);
    ctx.fillStyle   = o.col + (opacity * (0.5 + pulse)) + ')'; ctx.fill();
    ctx.strokeStyle = o.col + '0.9)'; ctx.lineWidth = 1; ctx.stroke();

    // Crosshair
    ctx.strokeStyle = o.col + '0.5)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(px - o.r * 1.8, py); ctx.lineTo(px + o.r * 1.8, py); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, py - o.r * 1.8); ctx.lineTo(px, py + o.r * 1.8); ctx.stroke();

    // Linha de ancoragem ao chão
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = o.col + '0.3)';
    ctx.beginPath(); ctx.moveTo(px, py + o.r); ctx.lineTo(px, H * 0.75); ctx.stroke();
    ctx.setLineDash([]);
  });

  // Scan line
  const sy = ((t * speed * 0.5) % H);
  ctx.fillStyle = 'rgba(29,158,117,0.04)'; ctx.fillRect(0, sy - 2, W, 4);

  // Colchetes de rastreamento (cantos)
  const corners = [
    { x: 60, y: 50 }, { x: W - 60, y: 50 },
    { x: 60, y: H - 50 }, { x: W - 60, y: H - 50 },
  ];
  const sz = 14;
  corners.forEach(b => {
    const sx = b.x < W / 2 ? 1 : -1;
    const sy2 = b.y < H / 2 ? 1 : -1;
    ctx.strokeStyle = 'rgba(29,158,117,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + sy2 * sz);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x + sx * sz, b.y);
    ctx.stroke();
  });
}

/* ─── MODO VR ─────────────────────────────────────────────────────────── */
function drawVR(W, H) {
  ctx.fillStyle = '#060412'; ctx.fillRect(0, 0, W, H);

  // Campo estelar
  if (!stars) {
    stars = Array.from({ length: 180 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.5 + 0.2,
      v: Math.random() * 0.3 + 0.05,
    }));
  }
  stars.forEach(s => {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + s.r * 0.3})`;
    ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
    s.y += s.v * speed * 0.003;
    if (s.y > 1) s.y = 0;
  });

  // Anéis do túnel (perspectiva)
  for (let i = 8; i >= 0; i--) {
    const prog = ((i / 8) + t * speed * 0.002) % 1;
    const R  = prog * W * 0.45;
    const al = prog * opacity * 0.8;
    ctx.strokeStyle = `rgba(127,119,221,${al})`;
    ctx.lineWidth   = 1.5 - prog;
    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.48, R, R * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Brilho central
  const grd = ctx.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, 90);
  grd.addColorStop(0, `rgba(127,119,221,${opacity * 0.4})`);
  grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.48, 90, 50, 0, 0, Math.PI * 2); ctx.fill();
}

/* ─── MODO XR ─────────────────────────────────────────────────────────── */
function drawXR(W, H) {
  ctx.fillStyle = '#08060f'; ctx.fillRect(0, 0, W, H);

  // Divisor dinâmico real/virtual
  const split = W * 0.5 + Math.sin(t * 0.02 * speed) * W * 0.12;

  // Grade lado real (coral)
  ctx.strokeStyle = 'rgba(216,90,48,0.2)'; ctx.lineWidth = 0.5;
  for (let xi = 0; xi < split; xi += 32) {
    ctx.beginPath(); ctx.moveTo(xi, 0); ctx.lineTo(xi, H); ctx.stroke();
  }
  for (let yi = 0; yi < H; yi += 32) {
    ctx.beginPath(); ctx.moveTo(0, yi); ctx.lineTo(split, yi); ctx.stroke();
  }

  // Grade lado virtual (azul)
  ctx.strokeStyle = 'rgba(55,138,221,0.2)';
  for (let xi = split; xi < W; xi += 32) {
    ctx.beginPath(); ctx.moveTo(xi, 0); ctx.lineTo(xi, H); ctx.stroke();
  }
  for (let yi = 0; yi < H; yi += 32) {
    ctx.beginPath(); ctx.moveTo(split, yi); ctx.lineTo(W, yi); ctx.stroke();
  }

  // Feixe divisório
  const beamAl = 0.6 + Math.sin(t * 0.05) * 0.2;
  ctx.strokeStyle = `rgba(255,220,180,${beamAl})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(split, 0); ctx.lineTo(split, H); ctx.stroke();
  ctx.strokeStyle = `rgba(255,220,180,0.12)`; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(split, 0); ctx.lineTo(split, H); ctx.stroke();

  // Objetos que transitam entre os dois mundos
  const positions = [
    { rx: 0.20, ry: 0.30 }, { rx: 0.40, ry: 0.55 },
    { rx: 0.60, ry: 0.40 }, { rx: 0.80, ry: 0.62 },
  ];
  positions.forEach((pos, i) => {
    const bx = W * pos.rx + Math.sin(t * 0.02 * speed + i) * 10;
    const by = H * pos.ry + Math.cos(t * 0.018 * speed + i) * 6;
    const rr = 18 + i * 4;
    const frac = Math.max(0, Math.min(1, (bx - split) / rr));

    ctx.beginPath(); ctx.arc(bx, by, rr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(216,90,48,${opacity * 0.5 * (1 - frac)})`; ctx.fill();

    ctx.beginPath(); ctx.arc(bx, by, rr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(55,138,221,${opacity * 0.5 * frac})`; ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(bx, by, rr, 0, Math.PI * 2); ctx.stroke();
  });
}

/* ─── MODO CV ─────────────────────────────────────────────────────────── */
function drawCV(W, H) {
  ctx.fillStyle = '#070b12'; ctx.fillRect(0, 0, W, H);

  // Pontos de feature (grafo)
  if (!cvPts) {
    cvPts = Array.from({ length: 120 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.002,
      vy: (Math.random() - 0.5) * 0.002,
      r: Math.random() * 2 + 1,
    }));
  }
  const thresh = (opacity * 0.5 + 0.1) * 0.22;
  cvPts.forEach(p => {
    p.x += p.vx * speed; p.y += p.vy * speed;
    if (p.x < 0 || p.x > 1) p.vx *= -1;
    if (p.y < 0 || p.y > 1) p.vy *= -1;
  });

  // Arestas do grafo
  for (let i = 0; i < cvPts.length; i++) {
    for (let j = i + 1; j < cvPts.length; j++) {
      const dx = cvPts[i].x - cvPts[j].x;
      const dy = cvPts[i].y - cvPts[j].y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < thresh) {
        ctx.strokeStyle = `rgba(55,138,221,${(1 - d / thresh) * 0.45})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(cvPts[i].x * W, cvPts[i].y * H);
        ctx.lineTo(cvPts[j].x * W, cvPts[j].y * H);
        ctx.stroke();
      }
    }
  }

  // Pontos
  cvPts.forEach(p => {
    ctx.fillStyle = `rgba(55,138,221,${0.6 + Math.sin(t * 0.04 + p.x) * 0.3})`;
    ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2); ctx.fill();
  });

  // Bounding boxes de detecção
  const boxes = [
    { x: 0.15, y: 0.20, w: 0.22, h: 0.35, lbl: 'pessoa 97%', col: 'rgba(29,158,117,' },
    { x: 0.55, y: 0.30, w: 0.18, h: 0.25, lbl: 'objeto 89%',  col: 'rgba(216,90,48,' },
    { x: 0.75, y: 0.15, w: 0.15, h: 0.20, lbl: 'face 94%',    col: 'rgba(127,119,221,' },
  ];
  boxes.forEach(b => {
    const blink = (Math.sin(t * 0.06 * speed) + 1) / 2;
    const al    = 0.4 + blink * 0.4;
    ctx.strokeStyle = b.col + al + ')'; ctx.lineWidth = 1.2;
    ctx.strokeRect(b.x * W, b.y * H, b.w * W, b.h * H);

    ctx.fillStyle = b.col + '0.85)';
    ctx.fillRect(b.x * W, b.y * H - 18, b.lbl.length * 6.5 + 8, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.fillText(b.lbl, b.x * W + 4, b.y * H - 5);
  });
}

/* ─── CONFIG DE CADA MODO ─────────────────────────────────────────────── */
const MODES = {
  ar: {
    badge: 'AR · LIVE', badgeClass: 'ar',
    s1: 'Opacidade', s2: 'Velocidade',
    m1: 'Obj. detectados', m2: 'Latência (ms)', m3: 'Confiança (%)', m4: 'Camadas',
    info: '<strong>Realidade Aumentada (AR)</strong> — sobreposição de elementos digitais ao mundo físico em tempo real. O pipeline processa o vídeo capturado, detecta superfícies planas e âncoras espaciais, e renderiza geometrias virtuais registradas no espaço 3D real.',
    draw: drawAR,
    metrics: () => ({ m1: rnd(10, 15), m2: rnd(14, 22), m3: rnd(90, 98), m4: 3 }),
  },
  vr: {
    badge: 'VR · IMERSIVO', badgeClass: 'vr',
    s1: 'Imersão', s2: 'Paralaxe',
    m1: 'Polígonos/k', m2: 'Draw calls', m3: 'FOV (graus)', m4: 'Profundidade',
    info: '<strong>Realidade Virtual (VR)</strong> — ambiente completamente sintético que substitui o mundo real. A computação gráfica renderiza cenas estereoscópicas a ≥90 fps para evitar enjoo de movimento. Técnicas de rasterização e ray-tracing definem qualidade visual e custo computacional.',
    draw: drawVR,
    metrics: () => ({ m1: rnd(800, 1200), m2: rnd(18, 30), m3: rnd(110, 120), m4: rnd(4, 7) }),
  },
  xr: {
    badge: 'XR · EXTENDED', badgeClass: 'xr',
    s1: 'Fusão', s2: 'Densidade',
    m1: 'Nós na cena', m2: 'Raycasts/s', m3: 'Alinhamento', m4: 'Dimensões',
    info: '<strong>Realidade Estendida (XR)</strong> — termo guarda-chuva que engloba AR, VR e Mixed Reality (MR). O contínuo de virtualidade de Milgram descreve o espectro entre mundo totalmente real e ambiente totalmente virtual. Dispositivos XR executam fusão sensorial de câmeras, IMU e profundidade.',
    draw: drawXR,
    metrics: () => ({ m1: rnd(200, 300), m2: rnd(5000, 7000), m3: rnd(91, 99), m4: 4 }),
  },
  cv: {
    badge: 'CV · INFERENCE', badgeClass: 'cv',
    s1: 'Limiar', s2: 'Resolução',
    m1: 'Features', m2: 'Inferência (ms)', m3: 'Precisão (%)', m4: 'Classes',
    info: '<strong>Visão Computacional</strong> — capacita máquinas a extrair informações de imagens e vídeos. Pipeline clássico: aquisição → pré-processamento → extração de features → classificação/detecção. Redes convolucionais (CNNs) aprenderam representações hierárquicas substituindo descritores manuais.',
    draw: drawCV,
    metrics: () => ({ m1: rnd(60, 90), m2: rnd(8, 20), m3: rnd(88, 98), m4: 80 }),
  },
};

function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

/* ─── LOOP PRINCIPAL ──────────────────────────────────────────────────── */
function loop(now) {
  const dt = now - lastTS; lastTS = now;
  fps = Math.round(0.9 * fps + 0.1 * (1000 / dt));
  t++; frame++;

  MODES[mode].draw(canvas.width, canvas.height);

  if (frame % 30 === 0) {
    document.getElementById('fps-badge').textContent = fps + ' fps';
    const m = MODES[mode].metrics();
    document.getElementById('m1').textContent = m.m1;
    document.getElementById('m2').textContent = m.m2;
    document.getElementById('m3').textContent = m.m3;
    document.getElementById('m4').textContent = m.m4;
  }

  raf = requestAnimationFrame(loop);
}
raf = requestAnimationFrame(loop);

/* ─── EVENTOS DE UI ───────────────────────────────────────────────────── */
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mode  = btn.dataset.mode;
    stars = null; cvPts = null;   // reseta partículas

    const m = MODES[mode];
    document.getElementById('mode-badge').textContent  = m.badge;
    document.getElementById('mode-badge').className    = 'badge ' + m.badgeClass;
    document.getElementById('s1-label').textContent    = m.s1;
    document.getElementById('s2-label').textContent    = m.s2;
    document.getElementById('m1-l').textContent        = m.m1;
    document.getElementById('m2-l').textContent        = m.m2;
    document.getElementById('m3-l').textContent        = m.m3;
    document.getElementById('m4-l').textContent        = m.m4;
    document.getElementById('info-text').innerHTML     = m.info;
  });
});

document.getElementById('s1').addEventListener('input', function () {
  opacity = this.value / 100;
  document.getElementById('s1-val').textContent = this.value;
});
document.getElementById('s2').addEventListener('input', function () {
  speed = +this.value;
  document.getElementById('s2-val').textContent = this.value;
});
