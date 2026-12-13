// art.js — all of Gloambound's illustration, drawn in code on canvas.
// No image assets: the keeper, every creature, every card icon and the
// haunted backdrop are vector shapes painted fresh each frame.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

export function withAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 0xff) + ',' + (n & 0xff) + ',' + alpha + ')';
}

// Deterministic starfield / ember positions so screenshots are stable.
export function makeSky(seed, count, w, h) {
  let a = seed >>> 0 || 7;
  const rnd = () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({ x: rnd() * w, y: rnd() * h * 0.62, r: 0.6 + rnd() * 1.7, tw: rnd() * Math.PI * 2 });
  }
  const embers = [];
  for (let i = 0; i < 42; i++) {
    embers.push({ x: rnd() * w, y: rnd() * h, r: 1 + rnd() * 2.4, sp: 6 + rnd() * 16, ph: rnd() * Math.PI * 2 });
  }
  return { stars, embers };
}

export function drawBackdrop(ctx, W, H, sky, t, mood) {
  const top = mood === 'boss' ? '#160a24' : mood === 'map' ? '#0d1626' : '#101a30';
  const mid = mood === 'boss' ? '#33133d' : '#1d2c4a';
  const low = mood === 'boss' ? '#4a1630' : '#2c3a57';
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // stars
  for (const s of sky.stars) {
    const a = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.tw));
    ctx.fillStyle = 'rgba(230,238,255,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // the pale moon, half-eaten by the gloam
  const mx = W * 0.8, my = H * 0.16, mr = 52;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
  halo.addColorStop(0, mood === 'boss' ? 'rgba(200,140,255,0.30)' : 'rgba(210,225,255,0.28)');
  halo.addColorStop(1, 'rgba(210,225,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
  circle(ctx, mx, my, mr, mood === 'boss' ? '#e6d5ff' : '#eef3ff');
  circle(ctx, mx - 14, my - 8, 9, 'rgba(160,175,205,0.5)');
  circle(ctx, mx + 16, my + 14, 6, 'rgba(160,175,205,0.45)');
  circle(ctx, mx + 26, my - 20, mr * 0.86, top);

  // far ridge + ruined towers
  ctx.fillStyle = 'rgba(16,24,44,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  const ridge = [0.5, 0.42, 0.55, 0.38, 0.5, 0.44, 0.58, 0.46, 0.54, 0.6];
  ridge.forEach((v, i) => ctx.lineTo((W / (ridge.length - 1)) * i, H * v));
  ctx.lineTo(W, H * 0.72);
  ctx.lineTo(0, H * 0.72);
  ctx.closePath();
  ctx.fill();
  drawTower(ctx, W * 0.1, H * 0.66, 44, 150, 'rgba(12,18,36,0.9)');
  drawTower(ctx, W * 0.9, H * 0.68, 56, 190, 'rgba(12,18,36,0.9)');
  drawTower(ctx, W * 0.62, H * 0.64, 34, 105, 'rgba(14,20,40,0.8)');

  // near ground
  const ground = ctx.createLinearGradient(0, H * 0.68, 0, H);
  ground.addColorStop(0, '#1a2440');
  ground.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.72);
  ctx.quadraticCurveTo(W * 0.3, H * 0.66, W * 0.55, H * 0.71);
  ctx.quadraticCurveTo(W * 0.8, H * 0.76, W, H * 0.7);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // broken flagstones catching lantern light
  ctx.strokeStyle = 'rgba(140,165,210,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = H * (0.78 + i * 0.028);
    ctx.beginPath();
    ctx.moveTo(W * (0.04 + (i % 3) * 0.05), y);
    ctx.quadraticCurveTo(W * 0.5, y - 14, W * (0.96 - (i % 2) * 0.06), y);
    ctx.stroke();
  }

  // drifting embers
  for (const e of sky.embers) {
    const y = ((e.y - t * e.sp) % H + H) % H;
    const x = e.x + Math.sin(t * 0.8 + e.ph) * 14;
    const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + e.ph));
    ctx.fillStyle = 'rgba(255,180,90,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, y, e.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,4,10,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

function drawTower(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, baseY - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 6, baseY - h);
  ctx.lineTo(x, baseY - h - w * 0.9);
  ctx.lineTo(x + w / 2 + 6, baseY - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,100,0.75)';
  ctx.fillRect(x - 3, baseY - h * 0.72, 6, 9);
  ctx.fillRect(x - 3, baseY - h * 0.42, 6, 9);
}

// ------------------------------------------------------------------ icons
// One small painter per icon name; (x, y) is the centre, s the half-size.
export function drawIcon(ctx, name, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.16);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const u = s / 10; // unit
  switch (name) {
    case 'flame': case 'kindle': case 'eternal': case 'core': case 'wick': {
      ctx.beginPath();
      ctx.moveTo(0, -9 * u);
      ctx.bezierCurveTo(5 * u, -3 * u, 7 * u, 1 * u, 6 * u, 5 * u);
      ctx.bezierCurveTo(5 * u, 9 * u, -5 * u, 9 * u, -6 * u, 5 * u);
      ctx.bezierCurveTo(-7 * u, 1 * u, -4 * u, -2 * u, -2 * u, -5 * u);
      ctx.bezierCurveTo(-1 * u, -2 * u, 0, -1 * u, 1.5 * u, -2 * u);
      ctx.bezierCurveTo(1 * u, -5 * u, 0, -7 * u, 0, -9 * u);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 4.5 * u, 2.6 * u, 3.6 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'shield': case 'aegis': case 'mirror': case 'mantle': {
      ctx.beginPath();
      ctx.moveTo(0, -9 * u);
      ctx.lineTo(7 * u, -6 * u);
      ctx.lineTo(7 * u, 1 * u);
      ctx.bezierCurveTo(7 * u, 6 * u, 3 * u, 8.5 * u, 0, 10 * u);
      ctx.bezierCurveTo(-3 * u, 8.5 * u, -7 * u, 6 * u, -7 * u, 1 * u);
      ctx.lineTo(-7 * u, -6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(0, -6.5 * u);
      ctx.lineTo(4.5 * u, -4.5 * u);
      ctx.lineTo(4.5 * u, 1 * u);
      ctx.bezierCurveTo(4.5 * u, 4.5 * u, 2 * u, 6.5 * u, 0, 7.5 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bell': case 'cracked_bell': {
      ctx.beginPath();
      ctx.arc(0, -7.5 * u, 1.8 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6 * u, 5 * u);
      ctx.bezierCurveTo(-5 * u, -4 * u, -2.5 * u, -6 * u, 0, -6 * u);
      ctx.bezierCurveTo(2.5 * u, -6 * u, 5 * u, -4 * u, 6 * u, 5 * u);
      ctx.lineTo(7.5 * u, 7 * u);
      ctx.lineTo(-7.5 * u, 7 * u);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 8.6 * u, 1.7 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, 8 * u);
      ctx.bezierCurveTo(-10 * u, 0, -7 * u, -8 * u, -3 * u, -8 * u);
      ctx.bezierCurveTo(-1 * u, -8 * u, 0, -6 * u, 0, -4.5 * u);
      ctx.bezierCurveTo(0, -6 * u, 1 * u, -8 * u, 3 * u, -8 * u);
      ctx.bezierCurveTo(7 * u, -8 * u, 10 * u, 0, 0, 8 * u);
      ctx.fill();
      break;
    }
    case 'coin': case 'purse': {
      ctx.beginPath();
      ctx.arc(0, 0, 8 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,0,0.55)';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 5.4 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,80,0,0.8)';
      ctx.font = 'bold ' + Math.round(9 * u) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, 0.5 * u);
      break;
    }
    case 'skull': case 'devourer': {
      ctx.beginPath();
      ctx.ellipse(0, -1.5 * u, 7 * u, 6.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-4 * u, 3 * u, 8 * u, 5 * u);
      ctx.fillStyle = 'rgba(10,10,20,0.9)';
      ctx.beginPath(); ctx.arc(-2.8 * u, -1 * u, 1.9 * u, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2.8 * u, -1 * u, 1.9 * u, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 1.5 * u); ctx.lineTo(-1.2 * u, 4 * u); ctx.lineTo(1.2 * u, 4 * u);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-3.4 * u, 5.6 * u, 1.4 * u, 2.4 * u);
      ctx.fillRect(-0.7 * u, 5.6 * u, 1.4 * u, 2.4 * u);
      ctx.fillRect(2 * u, 5.6 * u, 1.4 * u, 2.4 * u);
      break;
    }
    case 'swords': {
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * 0.7);
        ctx.fillRect(-1.1 * u, -9 * u, 2.2 * u, 12 * u);
        ctx.beginPath();
        ctx.moveTo(-1.1 * u, -9 * u); ctx.lineTo(0, -11.5 * u); ctx.lineTo(1.1 * u, -9 * u);
        ctx.closePath(); ctx.fill();
        ctx.fillRect(-3.6 * u, 3 * u, 7.2 * u, 1.8 * u);
        ctx.fillRect(-1 * u, 4.8 * u, 2 * u, 4 * u);
        ctx.restore();
      }
      break;
    }
    case 'camp': {
      ctx.beginPath();
      ctx.moveTo(0, -8 * u); ctx.lineTo(9 * u, 7 * u); ctx.lineTo(-9 * u, 7 * u);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(10,20,16,0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -2 * u); ctx.lineTo(4 * u, 7 * u); ctx.lineTo(-4 * u, 7 * u);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'chest': {
      rr(ctx, -8.5 * u, -2 * u, 17 * u, 9 * u, 1.5 * u); ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -2 * u, 8.5 * u, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(60,35,0,0.85)';
      ctx.fillRect(-1.6 * u, -3.5 * u, 3.2 * u, 5 * u);
      break;
    }
    case 'question': {
      ctx.font = 'bold ' + Math.round(19 * u) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
      break;
    }
    case 'moth': case 'swarm': {
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * 5 * u, -3 * u, 5.5 * u, 3.4 * u, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(dir * 4.4 * u, 3.6 * u, 4.2 * u, 2.8 * u, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(dir * 1 * u, -6 * u);
        ctx.quadraticCurveTo(dir * 4 * u, -10 * u, dir * 6.5 * u, -9 * u);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.9 * u, 6 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'drop': case 'venom': case 'oil': case 'vial': case 'flask': {
      ctx.beginPath();
      ctx.moveTo(0, -9 * u);
      ctx.bezierCurveTo(4.5 * u, -2 * u, 6.5 * u, 1.5 * u, 6.5 * u, 4 * u);
      ctx.bezierCurveTo(6.5 * u, 8.5 * u, -6.5 * u, 8.5 * u, -6.5 * u, 4 * u);
      ctx.bezierCurveTo(-6.5 * u, 1.5 * u, -4.5 * u, -2 * u, 0, -9 * u);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-2.2 * u, 3.4 * u, 1.5 * u, 2.6 * u, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'key': {
      ctx.beginPath();
      ctx.arc(-3.5 * u, -3.5 * u, 4.6 * u, 0, Math.PI * 2);
      ctx.lineWidth = 2.6 * u;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.5 * u, -0.5 * u);
      ctx.lineTo(7.5 * u, 7.5 * u);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4.5 * u, 4.5 * u); ctx.lineTo(7.5 * u, 2.5 * u);
      ctx.moveTo(7 * u, 7 * u); ctx.lineTo(9.5 * u, 5 * u);
      ctx.stroke();
      break;
    }
    case 'die': {
      rr(ctx, -7.5 * u, -7.5 * u, 15 * u, 15 * u, 3 * u);
      ctx.fill();
      ctx.fillStyle = 'rgba(20,16,40,0.9)';
      for (const [dx, dy] of [[-3.6, -3.6], [3.6, -3.6], [0, 0], [-3.6, 3.6], [3.6, 3.6]]) {
        ctx.beginPath();
        ctx.arc(dx * u, dy * u, 1.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'crown': case 'briar': {
      ctx.beginPath();
      ctx.moveTo(-8 * u, 6 * u);
      ctx.lineTo(-8 * u, -4 * u); ctx.lineTo(-4 * u, 1 * u);
      ctx.lineTo(0, -8 * u); ctx.lineTo(4 * u, 1 * u);
      ctx.lineTo(8 * u, -4 * u); ctx.lineTo(8 * u, 6 * u);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-8 * u, 6.8 * u, 16 * u, 2.2 * u);
      break;
    }
    case 'book': case 'design': {
      ctx.beginPath();
      ctx.moveTo(0, -7 * u);
      ctx.bezierCurveTo(-3 * u, -9 * u, -7 * u, -9 * u, -8.5 * u, -8 * u);
      ctx.lineTo(-8.5 * u, 7 * u);
      ctx.bezierCurveTo(-6 * u, 6 * u, -2.5 * u, 6 * u, 0, 8 * u);
      ctx.bezierCurveTo(2.5 * u, 6 * u, 6 * u, 6 * u, 8.5 * u, 7 * u);
      ctx.lineTo(8.5 * u, -8 * u);
      ctx.bezierCurveTo(7 * u, -9 * u, 3 * u, -9 * u, 0, -7 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(30,20,50,0.5)';
      ctx.beginPath(); ctx.moveTo(0, -7 * u); ctx.lineTo(0, 8 * u); ctx.stroke();
      break;
    }
    case 'lance': case 'shard': case 'brand': {
      ctx.beginPath();
      ctx.moveTo(0, -10 * u); ctx.lineTo(2.6 * u, 2 * u); ctx.lineTo(0, 0.5 * u); ctx.lineTo(-2.6 * u, 2 * u);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-1 * u, 2 * u, 2 * u, 7 * u);
      ctx.fillRect(-4 * u, 1.4 * u, 8 * u, 1.8 * u);
      break;
    }
    case 'nova': case 'spark': case 'burst': case 'comet': {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const r1 = i % 2 ? 3.4 * u : 9.5 * u;
        const px = Math.cos(ang) * r1, py = Math.sin(ang) * r1;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(0, 0, 2.2 * u, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'wall': case 'stone': {
      for (let row = 0; row < 3; row++) {
        const y0 = (-7 + row * 5) * u;
        const off = row % 2 ? 3.5 * u : 0;
        for (let col = -1; col < 2; col++) {
          rr(ctx, (col * 7 + off - 3.2) * u, y0, 6.4 * u, 4.2 * u, 0.8 * u);
          ctx.fill();
        }
      }
      break;
    }
    case 'wind': case 'breath': case 'veil': case 'arc': case 'bounce': {
      for (let i = 0; i < 3; i++) {
        const y0 = (-4.5 + i * 4.5) * u;
        ctx.beginPath();
        ctx.moveTo(-8 * u, y0);
        ctx.bezierCurveTo(-2 * u, y0 - 3 * u, 4 * u, y0 + 3 * u, 8 * u, y0 - 1.5 * u);
        ctx.stroke();
      }
      break;
    }
    case 'steps': case 'hand': case 'glove': {
      ctx.beginPath();
      ctx.ellipse(-3.4 * u, 3 * u, 3 * u, 5.4 * u, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(3.6 * u, -3.4 * u, 3 * u, 5.4 * u, 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'twin': {
      for (const dx of [-4, 4]) {
        ctx.beginPath();
        ctx.moveTo(dx * u, -8 * u);
        ctx.bezierCurveTo((dx + 3.4) * u, -2 * u, (dx + 3) * u, 5 * u, dx * u, 8 * u);
        ctx.bezierCurveTo((dx - 3) * u, 5 * u, (dx - 3.4) * u, -2 * u, dx * u, -8 * u);
        ctx.fill();
      }
      break;
    }
    case 'fountain': case 'shrine': {
      ctx.fillRect(-1.4 * u, -6 * u, 2.8 * u, 9 * u);
      ctx.beginPath();
      ctx.ellipse(0, 6 * u, 8.5 * u, 3 * u, 0, 0, Math.PI);
      ctx.fill();
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(0, -8 * u);
        ctx.quadraticCurveTo(dx * 1.3 * u, -4 * u, dx * 1.5 * u, 3.5 * u);
        ctx.stroke();
      }
      break;
    }
    default: {
      // lantern glyph fallback
      ctx.strokeRect(-4.5 * u, -6 * u, 9 * u, 12 * u);
      ctx.beginPath();
      ctx.arc(0, -8 * u, 2.6 * u, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 2.6 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------------ keeper
export function drawKeeper(ctx, x, y, scale, t, hurtFlash) {
  const bob = Math.sin(t * 2.1) * 3 * scale;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  // ground shadow
  ellipse(ctx, 0, 86, 52, 12, 'rgba(0,0,0,0.4)');
  // cloak
  const cloak = ctx.createLinearGradient(0, -80, 0, 88);
  cloak.addColorStop(0, hurtFlash > 0.3 ? '#a33b4e' : '#31517d');
  cloak.addColorStop(1, '#16263f');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(34, -70, 44, -20, 50, 84);
  ctx.quadraticCurveTo(26, 72, 12, 86);
  ctx.quadraticCurveTo(0, 74, -12, 86);
  ctx.quadraticCurveTo(-28, 72, -50, 84);
  ctx.bezierCurveTo(-44, -20, -34, -70, 0, -78);
  ctx.fill();
  // cloak trim + sash
  ctx.strokeStyle = 'rgba(255,200,110,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, 66);
  ctx.quadraticCurveTo(0, 80, 38, 66);
  ctx.stroke();
  ctx.strokeStyle = '#c9563c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.lineTo(26, 26);
  ctx.stroke();
  // hood + face shadow
  ctx.fillStyle = '#243d61';
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.bezierCurveTo(30, -88, 36, -52, 28, -34);
  ctx.quadraticCurveTo(0, -24, -28, -34);
  ctx.bezierCurveTo(-36, -52, -30, -88, 0, -92);
  ctx.fill();
  ellipse(ctx, 0, -56, 19, 23, '#0c1424');
  // glowing eyes
  const blink = Math.sin(t * 0.7) > 0.985 ? 0.15 : 1;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.ellipse(-7, -56, 3, 3.6 * blink, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, -56, 3, 3.6 * blink, 0, 0, Math.PI * 2); ctx.fill();
  // scarf
  ctx.fillStyle = '#e0a458';
  rr(ctx, -20, -36, 40, 11, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -28);
  ctx.quadraticCurveTo(30 + Math.sin(t * 3) * 4, -6, 22, 16);
  ctx.lineTo(10, 10);
  ctx.quadraticCurveTo(14, -8, 8, -26);
  ctx.closePath();
  ctx.fill();
  // arm holding the lantern out
  ctx.strokeStyle = '#243d61';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.quadraticCurveTo(52, -8, 64, 8);
  ctx.stroke();
  drawLantern(ctx, 68, 26, 1, t);
  // other arm
  ctx.beginPath();
  ctx.moveTo(-26, -16);
  ctx.quadraticCurveTo(-44, 8, -40, 34);
  ctx.stroke();
  ctx.restore();
}

export function drawLantern(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const flicker = 0.9 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 86 * flicker);
  glow.addColorStop(0, 'rgba(255,205,110,0.55)');
  glow.addColorStop(0.4, 'rgba(255,170,80,0.20)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-90, -90, 180, 180);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -24, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(9, -24); ctx.lineTo(-9, -24);
  ctx.closePath(); ctx.fill();
  const glass = ctx.createLinearGradient(0, -16, 0, 18);
  glass.addColorStop(0, '#ffe9b0');
  glass.addColorStop(1, '#ff9d45');
  ctx.fillStyle = glass;
  rr(ctx, -12, -16, 24, 34, 5);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2.5;
  rr(ctx, -12, -16, 24, 34, 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, -16); ctx.lineTo(-4, 18);
  ctx.moveTo(4, -16); ctx.lineTo(4, 18);
  ctx.stroke();
  drawIcon(ctx, 'flame', 0, 1, 9 * flicker, '#fff3d6');
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-13, 18, 26, 5);
  ctx.restore();
}

// ------------------------------------------------------------------ enemies
export function drawEnemy(ctx, enemy, x, y, scale, t) {
  const kind = enemy.kind;
  const bob = Math.sin(t * 2.4 + x * 0.01) * 4;
  const lunge = enemy.lunge > 0 ? -Math.sin(Math.min(1, enemy.lunge) * Math.PI) * 34 : 0;
  ctx.save();
  ctx.translate(x + lunge, y + bob);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 74, 54, 12, 'rgba(0,0,0,0.42)');
  const body = enemy.flash > 0.25 ? '#ffffff' : enemy.color;
  const dark = shade(enemy.color, -55);
  const light = shade(enemy.color, 45);

  const eyes = (ex, ey, gap, r, color) => {
    ctx.fillStyle = color || '#ffe9a8';
    ctx.beginPath(); ctx.arc(ex - gap, ey, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + gap, ey, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(10,8,20,0.9)';
    ctx.beginPath(); ctx.arc(ex - gap, ey, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + gap, ey, r * 0.45, 0, Math.PI * 2); ctx.fill();
  };
  const teeth = (tx, ty, w, n, len) => {
    ctx.fillStyle = '#f5efe0';
    for (let i = 0; i < n; i++) {
      const px = tx - w / 2 + (w / Math.max(1, n - 1)) * i;
      ctx.beginPath();
      ctx.moveTo(px - 3.4, ty);
      ctx.lineTo(px + 3.4, ty);
      ctx.lineTo(px, ty + len);
      ctx.closePath();
      ctx.fill();
    }
  };

  switch (kind) {
    case 'mite': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(dir * 26, 18 + i * 14);
          ctx.quadraticCurveTo(dir * 52, 26 + i * 14, dir * 58, 58 + i * 6);
          ctx.stroke();
        }
      }
      ellipse(ctx, 0, 8, 46, 52, body);
      ellipse(ctx, 0, 26, 34, 32, light);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, -6 + i * 20, 34 - i * 3, 0.25, Math.PI - 0.25);
        ctx.stroke();
      }
      eyes(-6, -26, 13, 6.5);
      teeth(-6, -6, 26, 4, 10);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 4;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 12, -44);
        ctx.quadraticCurveTo(dir * 30, -66, dir * 44, -58);
        ctx.stroke();
        circle(ctx, dir * 44, -58, 5, light);
      }
      break;
    }
    case 'bat': {
      const flap = Math.sin(t * 7 + x) * 16;
      for (const dir of [-1, 1]) {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(dir * 14, -12);
        ctx.quadraticCurveTo(dir * 58, -44 - flap, dir * 82, -18 - flap);
        ctx.quadraticCurveTo(dir * 62, -6 - flap * 0.5, dir * 66, 14);
        ctx.quadraticCurveTo(dir * 44, 2, dir * 40, 26);
        ctx.quadraticCurveTo(dir * 24, 12, dir * 14, 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = withAlpha(enemy.color, 0.55);
        ctx.beginPath();
        ctx.moveTo(dir * 16, -8);
        ctx.quadraticCurveTo(dir * 50, -32 - flap, dir * 70, -14 - flap);
        ctx.quadraticCurveTo(dir * 46, -2, dir * 40, 16);
        ctx.quadraticCurveTo(dir * 24, 6, dir * 16, 14);
        ctx.closePath();
        ctx.fill();
      }
      ellipse(ctx, 0, 2, 27, 38, body);
      ellipse(ctx, 0, 16, 17, 22, light);
      for (const dir of [-1, 1]) {
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(dir * 10, -30);
        ctx.lineTo(dir * 20, -56);
        ctx.lineTo(dir * 26, -26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffb3c8';
        ctx.beginPath();
        ctx.moveTo(dir * 14, -32);
        ctx.lineTo(dir * 19, -48);
        ctx.lineTo(dir * 22, -30);
        ctx.closePath();
        ctx.fill();
      }
      eyes(0, -16, 10, 5.5, '#ffd6ff');
      teeth(0, 0, 16, 2, 11);
      // tiny candle on its head
      ctx.fillStyle = '#f5efe0';
      ctx.fillRect(-4, -52, 8, 14);
      drawIcon(ctx, 'flame', 0, -60, 8, '#ffb347');
      break;
    }
    case 'snail': {
      ellipse(ctx, 6, 52, 62, 20, shade(enemy.color, -25));
      ellipse(ctx, -38, 8, 20, 42, light, 0.25);
      circle(ctx, -50, -34, 15, light);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-50 + dir * 6, -44);
        ctx.quadraticCurveTo(-56 + dir * 12, -66, -50 + dir * 18, -70);
        ctx.stroke();
        circle(ctx, -50 + dir * 18, -71, 6, '#ffe9a8');
        circle(ctx, -50 + dir * 18, -71, 2.6, '#1a1428');
      }
      const shell = ctx.createRadialGradient(22, -6, 8, 22, 6, 62);
      shell.addColorStop(0, light);
      shell.addColorStop(1, dark);
      ctx.fillStyle = shell;
      ctx.beginPath();
      ctx.arc(22, 4, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,35,10,0.55)';
      ctx.lineWidth = 6;
      for (const r of [42, 30, 18]) {
        ctx.beginPath();
        ctx.arc(22, 4, r, 0.4, Math.PI * 1.75);
        ctx.stroke();
      }
      circle(ctx, 22, 4, 8, dark);
      ctx.fillStyle = 'rgba(40,20,10,0.7)';
      ctx.beginPath();
      ctx.ellipse(-52, -22, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'golem': {
      ctx.fillStyle = dark;
      rr(ctx, -52, 30, 34, 44, 10); ctx.fill();
      rr(ctx, 18, 30, 34, 44, 10); ctx.fill();
      const torso = ctx.createLinearGradient(0, -60, 0, 50);
      torso.addColorStop(0, light);
      torso.addColorStop(1, body);
      ctx.fillStyle = torso;
      rr(ctx, -46, -46, 92, 96, 26); ctx.fill();
      // dripping wax
      ctx.fillStyle = light;
      for (const [dx, len] of [[-34, 26], [-12, 38], [16, 22], [34, 32]]) {
        ctx.beginPath();
        ctx.moveTo(dx - 7, -44);
        ctx.lineTo(dx + 7, -44);
        ctx.quadraticCurveTo(dx + 5, -44 + len, dx, -40 + len);
        ctx.quadraticCurveTo(dx - 5, -44 + len, dx - 7, -44);
        ctx.fill();
      }
      // arms
      ctx.strokeStyle = body;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-44, -24); ctx.quadraticCurveTo(-70, 8, -62, 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(44, -24); ctx.quadraticCurveTo(70, 8, 62, 44); ctx.stroke();
      circle(ctx, -62, 50, 17, dark);
      circle(ctx, 62, 50, 17, dark);
      // head sunk into torso, wick flame
      ellipse(ctx, 0, -34, 26, 22, shade(enemy.color, -15));
      eyes(0, -36, 10, 4.6, '#ffdf8a');
      ctx.fillStyle = 'rgba(60,35,5,0.8)';
      rr(ctx, -10, -20, 20, 5, 2.5); ctx.fill();
      ctx.strokeStyle = '#3a2c1c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(0, -64); ctx.stroke();
      drawIcon(ctx, 'flame', 0, -78, 13, '#ffb347');
      break;
    }
    case 'shroom': {
      ctx.fillStyle = '#f2e4c9';
      ctx.beginPath();
      ctx.moveTo(-20, 70);
      ctx.quadraticCurveTo(-24, 6, -14, -16);
      ctx.lineTo(14, -16);
      ctx.quadraticCurveTo(24, 6, 20, 70);
      ctx.closePath(); ctx.fill();
      const cap = ctx.createRadialGradient(-16, -52, 10, 0, -34, 78);
      cap.addColorStop(0, light);
      cap.addColorStop(1, dark);
      ctx.fillStyle = cap;
      ctx.beginPath();
      ctx.moveTo(-72, -18);
      ctx.quadraticCurveTo(-66, -76, 0, -80);
      ctx.quadraticCurveTo(66, -76, 72, -18);
      ctx.quadraticCurveTo(36, -4, 0, -8);
      ctx.quadraticCurveTo(-36, -4, -72, -18);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,244,220,0.85)';
      for (const [dx, dy, r] of [[-38, -44, 9], [-8, -62, 7], [26, -48, 11], [48, -30, 6], [-54, -26, 5]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      eyes(0, 8, 11, 5.4, '#c8ffd8');
      ctx.strokeStyle = 'rgba(80,50,30,0.8)';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(0, 24, 9, 0.25, Math.PI - 0.25); ctx.stroke();
      // staff with glowing spore orb
      ctx.strokeStyle = '#6b4a2b';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(40, 66); ctx.lineTo(58, -34); ctx.stroke();
      const orbGlow = ctx.createRadialGradient(60, -44, 2, 60, -44, 30);
      orbGlow.addColorStop(0, 'rgba(150,255,170,0.85)');
      orbGlow.addColorStop(1, 'rgba(150,255,170,0)');
      ctx.fillStyle = orbGlow;
      ctx.fillRect(28, -76, 64, 64);
      circle(ctx, 60, -44, 11, '#9fe8a8');
      break;
    }
    case 'wisp': {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 78);
      aura.addColorStop(0, withAlpha(enemy.color, 0.75));
      aura.addColorStop(1, withAlpha(enemy.color, 0));
      ctx.fillStyle = aura;
      ctx.fillRect(-80, -80, 160, 160);
      const bodyGrad = ctx.createLinearGradient(0, -62, 0, 66);
      bodyGrad.addColorStop(0, '#eafcff');
      bodyGrad.addColorStop(0.5, body);
      bodyGrad.addColorStop(1, 'rgba(70,140,190,0.25)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.bezierCurveTo(36, -56, 44, -8, 34, 34);
      ctx.quadraticCurveTo(24, 22, 16, 52);
      ctx.quadraticCurveTo(8, 30, 0, 62);
      ctx.quadraticCurveTo(-8, 30, -16, 52);
      ctx.quadraticCurveTo(-24, 22, -34, 34);
      ctx.bezierCurveTo(-44, -8, -36, -56, 0, -64);
      ctx.fill();
      eyes(0, -18, 13, 6.4, '#ffffff');
      ctx.fillStyle = 'rgba(16,40,70,0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // orbiting mirror shards
      for (let i = 0; i < 3; i++) {
        const ang = t * 1.6 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * 56;
        const sy = Math.sin(ang) * 26 - 6;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang + 0.6);
        ctx.fillStyle = 'rgba(210,245,255,0.9)';
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(6, 6); ctx.lineTo(-6, 6);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'crab': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(dir * 44, 34 + i * 10);
          ctx.quadraticCurveTo(dir * 74, 44 + i * 10, dir * 80, 72);
          ctx.stroke();
        }
        // claw arms
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(dir * 42, 6);
        ctx.quadraticCurveTo(dir * 74, -8, dir * 78, -34);
        ctx.stroke();
        ctx.lineWidth = 8;
        // pincer
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(dir * 82, -46, 15, 22, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(dir * 94, -58, 9, 17, dir * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      const shell = ctx.createRadialGradient(-18, -22, 10, 0, 10, 78);
      shell.addColorStop(0, light);
      shell.addColorStop(1, dark);
      ctx.fillStyle = shell;
      ctx.beginPath();
      ctx.ellipse(0, 12, 62, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,30,15,0.5)';
      ctx.lineWidth = 4;
      for (const r of [46, 32]) {
        ctx.beginPath();
        ctx.ellipse(0, 12, r, r * 0.66, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      }
      // rivets + eye stalks
      ctx.fillStyle = 'rgba(255,220,180,0.8)';
      for (const dx of [-40, -20, 0, 20, 40]) circle(ctx, dx, -22 + Math.abs(dx) * 0.22, 3.2, 'rgba(255,220,180,0.8)');
      ctx.strokeStyle = dark;
      ctx.lineWidth = 5;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 12, -26);
        ctx.quadraticCurveTo(dir * 16, -48, dir * 18, -54);
        ctx.stroke();
        circle(ctx, dir * 18, -57, 7.5, '#ffe9a8');
        circle(ctx, dir * 18 - 2, -57, 3.2, '#1a1428');
      }
      teeth(0, 34, 34, 5, 9);
      break;
    }
    case 'owl': {
      for (const dir of [-1, 1]) {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(dir * 30, -34);
        ctx.quadraticCurveTo(dir * 66, -6, dir * 58, 52);
        ctx.quadraticCurveTo(dir * 40, 30, dir * 32, 40);
        ctx.closePath();
        ctx.fill();
      }
      ellipse(ctx, 0, 8, 44, 58, body);
      ellipse(ctx, 0, 30, 29, 36, light);
      ctx.strokeStyle = 'rgba(70,50,110,0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 16 + i * 16, 20 - i * 2, 0.3, Math.PI - 0.3);
        ctx.stroke();
      }
      // facial discs + huge eyes
      circle(ctx, -17, -30, 19, '#efe9ff');
      circle(ctx, 17, -30, 19, '#efe9ff');
      circle(ctx, -17, -30, 10, '#2a1e4a');
      circle(ctx, 17, -30, 10, '#2a1e4a');
      circle(ctx, -20, -34, 3.4, '#ffffff');
      circle(ctx, 14, -34, 3.4, '#ffffff');
      ctx.fillStyle = '#f4a261';
      ctx.beginPath();
      ctx.moveTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(0, -4);
      ctx.closePath(); ctx.fill();
      for (const dir of [-1, 1]) {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(dir * 22, -52);
        ctx.lineTo(dir * 34, -78);
        ctx.lineTo(dir * 42, -48);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#f4a261';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        for (const toe of [-8, 0, 8]) {
          ctx.beginPath();
          ctx.moveTo(dir * 16, 64);
          ctx.lineTo(dir * 16 + toe, 76);
          ctx.stroke();
        }
      }
      break;
    }
    case 'wraith': {
      const aura = ctx.createRadialGradient(0, -6, 8, 0, -6, 92);
      aura.addColorStop(0, withAlpha(enemy.color, 0.5));
      aura.addColorStop(1, withAlpha(enemy.color, 0));
      ctx.fillStyle = aura;
      ctx.fillRect(-94, -100, 188, 188);
      const robe = ctx.createLinearGradient(0, -70, 0, 76);
      robe.addColorStop(0, light);
      robe.addColorStop(1, 'rgba(60,110,130,0.3)');
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(0, -72);
      ctx.bezierCurveTo(38, -64, 46, -6, 40, 58);
      ctx.quadraticCurveTo(28, 42, 20, 72);
      ctx.quadraticCurveTo(10, 46, 0, 76);
      ctx.quadraticCurveTo(-10, 46, -20, 72);
      ctx.quadraticCurveTo(-28, 42, -40, 58);
      ctx.bezierCurveTo(-46, -6, -38, -64, 0, -72);
      ctx.fill();
      ellipse(ctx, 0, -42, 21, 25, '#10222e');
      eyes(0, -46, 8.5, 4.4, '#b8fff2');
      ctx.fillStyle = 'rgba(184,255,242,0.85)';
      ctx.beginPath();
      ctx.ellipse(0, -28, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // bell crown
      drawIcon(ctx, 'bell', 0, -86, 17, '#e9c46a');
      // skeletal arms
      ctx.strokeStyle = light;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 32, -14);
        ctx.quadraticCurveTo(dir * 58, 2, dir * 62, 28);
        ctx.stroke();
        for (let f = 0; f < 3; f++) {
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(dir * 62, 28);
          ctx.lineTo(dir * (58 + f * 6), 44);
          ctx.stroke();
        }
        ctx.lineWidth = 8;
      }
      break;
    }
    case 'matriarch': {
      // vine gown
      const gown = ctx.createLinearGradient(0, -30, 0, 78);
      gown.addColorStop(0, body);
      gown.addColorStop(1, dark);
      ctx.fillStyle = gown;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.bezierCurveTo(30, -26, 40, 30, 56, 76);
      ctx.quadraticCurveTo(28, 62, 14, 78);
      ctx.quadraticCurveTo(0, 62, -14, 78);
      ctx.quadraticCurveTo(-28, 62, -56, 76);
      ctx.bezierCurveTo(-40, 30, -30, -26, 0, -34);
      ctx.fill();
      // thorn vines
      ctx.strokeStyle = dark;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 18, 70);
        ctx.bezierCurveTo(dir * 66, 40, dir * 44, -16, dir * 70, -52);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const px = dir * (52 - i * 2), py = 34 - i * 24;
          ctx.fillStyle = '#e8f5d8';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + dir * 13, py - 5);
          ctx.lineTo(px + dir * 2, py + 6);
          ctx.closePath();
          ctx.fill();
        }
        // leaves
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.ellipse(dir * 66, -56, 13, 6.5, dir * -0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // torso + head
      ellipse(ctx, 0, -34, 22, 26, light);
      circle(ctx, 0, -68, 19, '#f2e8d5');
      // hair of leaves
      ctx.fillStyle = dark;
      for (let i = 0; i < 7; i++) {
        const ang = Math.PI + (i / 6) * Math.PI;
        const hx = Math.cos(ang) * 17, hy = -68 + Math.sin(ang) * 15;
        ctx.beginPath();
        ctx.ellipse(hx, hy - 4, 9, 15, ang + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // rose crown
      for (const dx of [-13, 0, 13]) {
        circle(ctx, dx, -88 + Math.abs(dx) * 0.3, 6.5, '#ef476f');
        circle(ctx, dx, -88 + Math.abs(dx) * 0.3, 2.8, '#ff8fab');
      }
      eyes(0, -68, 7, 3.4, '#2d5a3d');
      ctx.fillStyle = '#b23a5b';
      ctx.beginPath();
      ctx.ellipse(0, -56, 4.6, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // arms
      ctx.strokeStyle = light;
      ctx.lineWidth = 10;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 18, -40);
        ctx.quadraticCurveTo(dir * 44, -24, dir * 50, 2);
        ctx.stroke();
      }
      break;
    }
    case 'knight': {
      // legs + sabatons
      ctx.fillStyle = dark;
      rr(ctx, -34, 34, 24, 40, 7); ctx.fill();
      rr(ctx, 10, 34, 24, 40, 7); ctx.fill();
      // cuirass with furnace grate
      const armor = ctx.createLinearGradient(0, -52, 0, 44);
      armor.addColorStop(0, light);
      armor.addColorStop(1, dark);
      ctx.fillStyle = armor;
      rr(ctx, -42, -40, 84, 84, 18); ctx.fill();
      ctx.fillStyle = '#2b1408';
      rr(ctx, -20, -12, 40, 38, 8); ctx.fill();
      const furnace = ctx.createRadialGradient(0, 8, 2, 0, 8, 26);
      furnace.addColorStop(0, '#ffe9a8');
      furnace.addColorStop(0.55, '#ff8c42');
      furnace.addColorStop(1, 'rgba(200,60,10,0.15)');
      ctx.fillStyle = furnace;
      rr(ctx, -17, -9, 34, 32, 7); ctx.fill();
      ctx.strokeStyle = '#2b1408';
      ctx.lineWidth = 4;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath(); ctx.moveTo(dx, -10); ctx.lineTo(dx, 24); ctx.stroke();
      }
      // pauldrons + arms
      circle(ctx, -46, -32, 21, dark);
      circle(ctx, 46, -32, 21, dark);
      ctx.strokeStyle = body;
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-48, -20); ctx.quadraticCurveTo(-64, 10, -58, 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -20); ctx.quadraticCurveTo(66, 4, 72, 22); ctx.stroke();
      // shield
      ctx.save();
      ctx.translate(-66, 22);
      ctx.rotate(0.12);
      const shieldGrad = ctx.createLinearGradient(0, -38, 0, 44);
      shieldGrad.addColorStop(0, '#8a5a44');
      shieldGrad.addColorStop(1, '#4a2c1e');
      ctx.fillStyle = shieldGrad;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(26, -32);
      ctx.lineTo(26, 8);
      ctx.bezierCurveTo(26, 30, 12, 40, 0, 46);
      ctx.bezierCurveTo(-12, 40, -26, 30, -26, 8);
      ctx.lineTo(-26, -32);
      ctx.closePath();
      ctx.fill();
      drawIcon(ctx, 'flame', 0, 2, 17, '#ffb347');
      ctx.restore();
      // brand sword
      ctx.save();
      ctx.translate(74, 20);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#d9dee6';
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.lineTo(0, -74); ctx.lineTo(4, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,150,60,0.8)';
      ctx.fillRect(-1.4, -66, 2.8, 60);
      ctx.fillStyle = '#3a2c1c';
      ctx.fillRect(-13, 0, 26, 5);
      ctx.fillRect(-3, 5, 6, 15);
      circle(ctx, 0, 23, 5, '#e9c46a');
      ctx.restore();
      // helm with plume
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.moveTo(-21, -38);
      ctx.quadraticCurveTo(-23, -78, 0, -82);
      ctx.quadraticCurveTo(23, -78, 21, -38);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c0f08';
      rr(ctx, -15, -64, 30, 7, 3.5); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(-7, -60.5, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -60.5, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,10,0.7)';
      ctx.lineWidth = 3;
      for (const dx of [-9, -3, 3, 9]) {
        ctx.beginPath(); ctx.moveTo(dx, -52); ctx.lineTo(dx, -42); ctx.stroke();
      }
      drawIcon(ctx, 'flame', 0, -98, 16, '#ff8c42');
      break;
    }
    case 'devourer': {
      const aura = ctx.createRadialGradient(0, -10, 10, 0, -10, 150);
      aura.addColorStop(0, 'rgba(140,90,220,0.5)');
      aura.addColorStop(1, 'rgba(140,90,220,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(-155, -165, 310, 310);
      // tattered wings of darkness
      for (const dir of [-1, 1]) {
        const wing = ctx.createLinearGradient(dir * 30, -60, dir * 140, 40);
        wing.addColorStop(0, '#3d2566');
        wing.addColorStop(1, 'rgba(30,16,56,0.35)');
        ctx.fillStyle = wing;
        ctx.beginPath();
        ctx.moveTo(dir * 34, -52);
        ctx.quadraticCurveTo(dir * 118, -104, dir * 148, -44);
        ctx.quadraticCurveTo(dir * 118, -40, dir * 126, 2);
        ctx.quadraticCurveTo(dir * 96, -12, dir * 98, 34);
        ctx.quadraticCurveTo(dir * 70, 8, dir * 58, 44);
        ctx.quadraticCurveTo(dir * 44, 0, dir * 34, -10);
        ctx.closePath();
        ctx.fill();
      }
      // hunched body
      const torso = ctx.createRadialGradient(-24, -56, 14, 0, 0, 118);
      torso.addColorStop(0, light);
      torso.addColorStop(0.6, body);
      torso.addColorStop(1, dark);
      ctx.fillStyle = torso;
      ctx.beginPath();
      ctx.moveTo(0, -96);
      ctx.bezierCurveTo(64, -88, 84, -10, 66, 72);
      ctx.quadraticCurveTo(34, 56, 18, 80);
      ctx.quadraticCurveTo(0, 58, -18, 80);
      ctx.quadraticCurveTo(-34, 56, -66, 72);
      ctx.bezierCurveTo(-84, -10, -64, -88, 0, -96);
      ctx.fill();
      // arms with claws
      ctx.strokeStyle = dark;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 58, -30);
        ctx.quadraticCurveTo(dir * 96, 12, dir * 88, 58);
        ctx.stroke();
        ctx.strokeStyle = '#e8e2f5';
        ctx.lineWidth = 5;
        for (let f = 0; f < 3; f++) {
          ctx.beginPath();
          ctx.moveTo(dir * 88, 58);
          ctx.quadraticCurveTo(dir * (92 + f * 7), 76, dir * (84 + f * 9), 88);
          ctx.stroke();
        }
        ctx.strokeStyle = dark;
        ctx.lineWidth = 22;
      }
      // horns
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#d9d2ee';
        ctx.beginPath();
        ctx.moveTo(dir * 34, -84);
        ctx.quadraticCurveTo(dir * 74, -112, dir * 66, -148);
        ctx.quadraticCurveTo(dir * 48, -118, dir * 22, -100);
        ctx.closePath();
        ctx.fill();
      }
      // the great maw
      const mawOpen = 0.82 + 0.18 * Math.sin(t * 1.7);
      ellipse(ctx, 0, -34, 42, 34 * mawOpen, '#160a26');
      ellipse(ctx, 0, -22, 30, 16 * mawOpen, '#5b1e4a');
      teeth(0, -62, 66, 7, 17);
      ctx.save();
      ctx.translate(0, -8);
      ctx.scale(1, -1);
      teeth(0, 0, 56, 6, 14);
      ctx.restore();
      // swallowed lanterns glowing in its belly
      for (const [dx, dy] of [[-26, 34], [4, 48], [30, 28]]) {
        const g = ctx.createRadialGradient(dx, dy, 1, dx, dy, 22);
        g.addColorStop(0, 'rgba(255,210,120,0.95)');
        g.addColorStop(1, 'rgba(255,170,70,0)');
        ctx.fillStyle = g;
        ctx.fillRect(dx - 22, dy - 22, 44, 44);
        drawLantern(ctx, dx, dy, 0.42, t);
      }
      // three eyes
      eyes(0, -86, 22, 6, '#ffd6ff');
      circle(ctx, 0, -100, 7.5, '#ffd6ff');
      circle(ctx, 0, -100, 3.4, '#160a26');
      break;
    }
    default: {
      ellipse(ctx, 0, 0, 44, 54, body);
      eyes(0, -16, 13, 6);
      teeth(0, 8, 30, 4, 11);
    }
  }
  ctx.restore();
}
