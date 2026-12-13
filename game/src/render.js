// render.js — draws every screen of Gloambound and registers clickable
// regions into ui.buttons for main.js to dispatch. Pure presentation:
// this file never mutates game state.

import { CARD_TYPES, CARDS, NODE_TYPES, RARITY, RELICS, STATUS_INFO } from './data.js';
import { cardDef } from './state.js';
import { circle, drawBackdrop, drawEnemy, drawIcon, drawKeeper, drawLantern, ellipse, rr, shade, withAlpha } from './art.js';

export const W = 1280;
export const H = 720;

const FONT = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color || '#eef2f8';
  ctx.font = (weight || '') + ' ' + size + 'px ' + (font || FONT);
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align) {
  ctx.font = size + 'px ' + FONT;
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align || 'center'));
  return lines.length;
}

export function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = fill || 'rgba(16,24,44,0.92)';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 18);
  ctx.strokeStyle = stroke || 'rgba(255,200,110,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 13);
  ctx.strokeStyle = 'rgba(160,185,225,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function button(ctx, ui, id, x, y, w, h, label, opts) {
  const o = opts || {};
  const hovered = ui.mouse.x >= x && ui.mouse.x <= x + w && ui.mouse.y >= y && ui.mouse.y <= y + h;
  const disabled = !!o.disabled;
  ctx.save();
  if (hovered && !disabled) {
    ctx.shadowColor = o.glow || 'rgba(255,180,90,0.65)';
    ctx.shadowBlur = 18;
  }
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (disabled) {
    grad.addColorStop(0, '#3a4356');
    grad.addColorStop(1, '#262e3f');
  } else if (o.primary) {
    grad.addColorStop(0, hovered ? '#ffb35c' : '#f08c3c');
    grad.addColorStop(1, hovered ? '#e06a24' : '#c4531d');
  } else {
    grad.addColorStop(0, hovered ? '#3d5a86' : '#2c4468');
    grad.addColorStop(1, hovered ? '#2a4066' : '#1d2f4c');
  }
  rr(ctx, x, y, w, h, Math.min(12, h / 2.4));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, Math.min(12, h / 2.4));
  ctx.strokeStyle = disabled ? 'rgba(150,165,190,0.35)' : 'rgba(255,214,150,0.75)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (o.icon) drawIcon(ctx, o.icon, x + 26, y + h / 2, Math.min(15, h * 0.3), disabled ? '#8b98ad' : '#ffe2b0');
  text(ctx, label, x + w / 2 + (o.icon ? 10 : 0), y + h / 2 + 1, o.size || 19,
    disabled ? '#8b98ad' : '#fff7e8', 'center', 'bold');
  if (!disabled) ui.buttons.push({ id, x, y, w, h, data: o.data });
  return hovered;
}

// ------------------------------------------------------------------ cards
export function drawCard(ctx, inst, cx, cy, w, h, opts) {
  const o = opts || {};
  const def = cardDef(inst);
  const type = CARD_TYPES[def.type];
  const rarity = RARITY[def.rarity];
  ctx.save();
  ctx.translate(cx, cy);
  if (o.angle) ctx.rotate(o.angle);
  if (o.hover || o.selected) {
    ctx.shadowColor = o.selected ? 'rgba(255,210,110,0.95)' : 'rgba(140,200,255,0.8)';
    ctx.shadowBlur = 26;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
  }
  // frame
  const frame = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  frame.addColorStop(0, shade(type.hue, 18));
  frame.addColorStop(0.5, type.dark);
  frame.addColorStop(1, shade(type.dark, -28));
  rr(ctx, -w / 2, -h / 2, w, h, 13);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ctx, -w / 2, -h / 2, w, h, 13);
  ctx.strokeStyle = o.selected ? '#ffd76e' : rarity.color;
  ctx.lineWidth = o.selected ? 3.4 : 2.2;
  ctx.stroke();
  rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = 'rgba(255,235,200,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // name banner
  const banner = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  banner.addColorStop(0, 'rgba(10,14,28,0.88)');
  banner.addColorStop(0.5, 'rgba(28,38,66,0.92)');
  banner.addColorStop(1, 'rgba(10,14,28,0.88)');
  rr(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h * 0.145, 7);
  ctx.fillStyle = banner;
  ctx.fill();
  const nameSize = def.name.length > 16 ? w * 0.086 : def.name.length > 12 ? w * 0.098 : w * 0.108;
  text(ctx, def.name, w * 0.055, -h / 2 + 7 + h * 0.072, nameSize, inst.up ? '#a7f3c9' : '#fff3da', 'center', 'bold');

  // art window with painted scene
  const ax = -w / 2 + 10, ay = -h / 2 + h * 0.185, aw = w - 20, ah = h * 0.4;
  const artGrad = ctx.createLinearGradient(0, ay, 0, ay + ah);
  artGrad.addColorStop(0, shade(type.hue, -10));
  artGrad.addColorStop(0.65, shade(type.dark, 6));
  artGrad.addColorStop(1, '#10182e');
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.fillStyle = artGrad;
  ctx.fill();
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.clip();
  // moon + hills inside the art
  circle(ctx, ax + aw * 0.78, ay + ah * 0.26, aw * 0.13, 'rgba(240,246,255,0.9)');
  ctx.fillStyle = 'rgba(10,16,32,0.75)';
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah);
  ctx.quadraticCurveTo(ax + aw * 0.3, ay + ah * 0.58, ax + aw * 0.55, ay + ah * 0.82);
  ctx.quadraticCurveTo(ax + aw * 0.8, ay + ah * 0.62, ax + aw, ay + ah * 0.86);
  ctx.lineTo(ax + aw, ay + ah);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(0, ay + ah * 0.52, 2, 0, ay + ah * 0.52, aw * 0.55);
  glow.addColorStop(0, 'rgba(255,220,150,0.55)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(ax, ay, aw, ah);
  drawIcon(ctx, def.icon, 0, ay + ah * 0.52, Math.min(aw, ah) * 0.34, '#fff0d0');
  ctx.restore();
  rr(ctx, ax, ay, aw, ah, 8);
  ctx.strokeStyle = 'rgba(255,235,200,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // type ribbon
  const ribbonY = ay + ah - h * 0.028;
  rr(ctx, -w * 0.3, ribbonY, w * 0.6, h * 0.082, h * 0.04);
  ctx.fillStyle = '#141d33';
  ctx.fill();
  ctx.strokeStyle = rarity.color;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  text(ctx, type.label + (def.rarity !== 'starter' ? ' · ' + rarity.label : ''), 0, ribbonY + h * 0.043,
    w * 0.082, rarity.color, 'center', 'bold', SANS);

  // rules text
  const ty = h * 0.145;
  rr(ctx, -w / 2 + 9, ty, w - 18, h * 0.27, 8);
  ctx.fillStyle = 'rgba(240,232,214,0.96)';
  ctx.fill();
  wrapText(ctx, def.text, 0, ty + h * 0.062, w - 30, h * 0.082, Math.max(11, w * 0.094), '#2a2118');

  // cost orb
  const orbR = w * 0.155;
  const orbX = -w / 2 + orbR * 0.72, orbY = -h / 2 + orbR * 0.72;
  const orb = ctx.createRadialGradient(orbX - orbR * 0.3, orbY - orbR * 0.35, 2, orbX, orbY, orbR);
  orb.addColorStop(0, '#bfe9ff');
  orb.addColorStop(0.55, '#3d9bd6');
  orb.addColorStop(1, '#175a8a');
  circle(ctx, orbX, orbY, orbR, null);
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dff4ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(def.cost), orbX, orbY + 1, orbR * 1.15, '#ffffff', 'center', 'bold', SANS);

  if (o.disabled) {
    rr(ctx, -w / 2, -h / 2, w, h, 13);
    ctx.fillStyle = 'rgba(8,10,20,0.52)';
    ctx.fill();
  }
  if (o.price !== undefined) {
    // price tag handled by caller below the card
  }
  ctx.restore();
}

export function drawRelicIcon(ctx, id, x, y, r, hovered) {
  const relic = RELICS[id];
  ctx.save();
  if (hovered) {
    ctx.shadowColor = 'rgba(255,210,110,0.8)';
    ctx.shadowBlur = 14;
  }
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r);
  grad.addColorStop(0, '#33456e');
  grad.addColorStop(1, '#16223c');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = relic.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawIcon(ctx, relic.icon, x, y, r * 0.62, relic.color);
}

// ------------------------------------------------------------------ HUD
export function drawTopBar(ctx, g, ui) {
  const run = g.run;
  ctx.fillStyle = 'rgba(8,12,24,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(255,200,110,0.4)';
  ctx.fillRect(0, 53, W, 1.5);
  drawLantern(ctx, 34, 28, 0.52, ui.t);
  text(ctx, 'GLOAMBOUND', 64, 28, 21, '#ffd98a', 'left', 'bold');
  if (!run) return;
  // HP
  drawIcon(ctx, 'heart', 268, 27, 14, '#ff6b81');
  text(ctx, run.hp + ' / ' + run.maxHp, 290, 28, 19, run.hp <= run.maxHp * 0.3 ? '#ff8fab' : '#ffffff', 'left', 'bold', SANS);
  // gold
  drawIcon(ctx, 'coin', 408, 27, 14, '#ffd166');
  text(ctx, String(run.gold), 430, 28, 19, '#ffe2a8', 'left', 'bold', SANS);
  // floor
  text(ctx, 'Floor ' + Math.max(0, run.floor) + ' / 13', 512, 28, 17, '#b9cbe4', 'left', '', SANS);
  // relics
  run.relics.forEach((id, i) => {
    const x = 640 + i * 42;
    const hovered = Math.hypot(ui.mouse.x - x, ui.mouse.y - 27) < 19;
    drawRelicIcon(ctx, id, x, 27, 17, hovered);
    if (hovered) ui.tooltip = { title: RELICS[id].name, body: RELICS[id].text, x, y: 62 };
  });
  // deck / map / mute buttons
  button(ctx, ui, 'toggleDeck', W - 322, 9, 118, 36, 'Deck ' + run.deck.length, { size: 16 });
  if (g.screen !== 'map' && g.screen !== 'title') {
    button(ctx, ui, 'viewMap', W - 196, 9, 84, 36, 'Map', { size: 16 });
  }
  button(ctx, ui, 'toggleMute', W - 102, 9, 88, 36, ui.muted ? 'Unmute' : 'Mute', { size: 16 });
}

function hpBar(ctx, x, y, w, hp, maxHp, block) {
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  rr(ctx, x - w / 2, y, w, 17, 8);
  ctx.fillStyle = 'rgba(8,10,18,0.85)';
  ctx.fill();
  if (frac > 0) {
    const grad = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    grad.addColorStop(0, frac < 0.3 ? '#c92a42' : '#d64550');
    grad.addColorStop(1, frac < 0.3 ? '#ff6b81' : '#f2784b');
    rr(ctx, x - w / 2 + 2, y + 2, Math.max(10, (w - 4) * frac), 13, 6);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  rr(ctx, x - w / 2, y, w, 17, 8);
  ctx.strokeStyle = 'rgba(255,220,190,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, hp + ' / ' + maxHp, x, y + 9, 13.5, '#ffffff', 'center', 'bold', SANS);
  if (block > 0) {
    const bx = x - w / 2 - 4, by = y + 8;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.PI / 4);
    rr(ctx, -13, -13, 26, 26, 5);
    ctx.fillStyle = '#2e6da8';
    ctx.fill();
    ctx.strokeStyle = '#bfe3ff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    text(ctx, String(block), bx, by + 1, 15, '#ffffff', 'center', 'bold', SANS);
  }
}

function statusChips(ctx, ui, statuses, cx, y, align) {
  const entries = Object.entries(statuses).filter(([, v]) => v !== 0);
  if (!entries.length) return;
  const chipW = 64;
  let x = align === 'left' ? cx : cx - (entries.length * chipW) / 2;
  for (const [key, value] of entries) {
    const info = STATUS_INFO[key];
    if (!info) continue;
    const hovered = ui.mouse.x >= x && ui.mouse.x <= x + chipW - 6 && ui.mouse.y >= y && ui.mouse.y <= y + 24;
    rr(ctx, x, y, chipW - 6, 24, 12);
    ctx.fillStyle = 'rgba(10,14,26,0.88)';
    ctx.fill();
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    circle(ctx, x + 13, y + 12, 6, info.color);
    text(ctx, info.label.slice(0, 4) + ' ' + value, x + 23, y + 13, 12.5, '#f2f5fa', 'left', 'bold', SANS);
    if (hovered) ui.tooltip = { title: info.label + ' ' + value, body: info.text, x: x + chipW / 2, y: y - 8, above: true };
    x += chipW;
  }
}

function intentBadge(ctx, ui, enemy, x, y) {
  const move = enemy.intent;
  if (!move) return;
  let icon = 'question';
  let label = move.label;
  let color = '#ffd98a';
  if (move.kind === 'attack' || move.kind === 'attackMulti') {
    let dmg = move.dmg + (enemy.statuses.strength || 0);
    if (enemy.statuses.weak) dmg = Math.floor(dmg * 0.75);
    icon = 'swords';
    label = dmg + (move.hits ? ' × ' + move.hits : '');
    color = '#ff8c69';
  } else if (move.kind === 'block') {
    icon = 'shield';
    label = 'Block ' + move.amount;
    color = '#90e0ef';
  } else if (move.kind === 'buff') {
    icon = 'nova';
    label = move.label;
    color = '#ffc857';
  } else if (move.kind === 'debuff') {
    icon = 'veil';
    label = move.label;
    color = '#c8b6ff';
  } else if (move.kind === 'poison') {
    icon = 'venom';
    label = 'Poison ' + move.amount;
    color = '#95d5b2';
  }
  ctx.font = 'bold 17px ' + SANS;
  const w = Math.max(86, ctx.measureText(label).width + 52);
  const pulse = 1 + 0.03 * Math.sin(ui.t * 4);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  rr(ctx, -w / 2, -19, w, 38, 19);
  ctx.fillStyle = 'rgba(12,10,24,0.92)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawIcon(ctx, icon, -w / 2 + 22, 0, 13, color);
  text(ctx, label, 12, 1, 17, '#ffffff', 'center', 'bold', SANS);
  ctx.restore();
  if (Math.abs(ui.mouse.x - x) < w / 2 && Math.abs(ui.mouse.y - y) < 20) {
    ui.tooltip = { title: enemy.name + ' intends: ' + move.label, body: intentDescription(move), x, y: y - 26, above: true };
  }
}

function intentDescription(move) {
  if (move.kind === 'attack') return 'It will attack for ' + move.dmg + ' damage.';
  if (move.kind === 'attackMulti') return 'It will attack ' + move.hits + ' times for ' + move.dmg + ' each.';
  if (move.kind === 'block') return 'It will gain ' + move.amount + ' Block.';
  if (move.kind === 'buff') return 'It will strengthen itself.';
  if (move.kind === 'debuff') return 'It will weaken you.';
  if (move.kind === 'poison') return 'It will poison you for ' + move.amount + '.';
  return '';
}

// ------------------------------------------------------------------ screens
export function drawTitle(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'title');
  drawKeeper(ctx, 300, 452, 1.55, ui.t, 0);
  // lurking silhouettes on the right
  const ghost = { kind: 'devourer', color: '#845ec2', flash: 0, lunge: 0 };
  ctx.save();
  ctx.globalAlpha = 0.9;
  drawEnemy(ctx, ghost, 1020, 408, 1.35, ui.t);
  ctx.restore();
  drawEnemy(ctx, { kind: 'bat', color: '#b565d8', flash: 0, lunge: 0 }, 828, 238, 0.72, ui.t);
  drawEnemy(ctx, { kind: 'mite', color: '#7fb069', flash: 0, lunge: 0 }, 1150, 560, 0.8, ui.t);

  text(ctx, 'GLOAMBOUND', W / 2, 138, 92, '#ffd98a', 'center', 'bold');
  ctx.save();
  ctx.strokeStyle = 'rgba(255,200,110,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 300, 192);
  ctx.lineTo(W / 2 - 42, 192);
  ctx.moveTo(W / 2 + 42, 192);
  ctx.lineTo(W / 2 + 300, 192);
  ctx.stroke();
  ctx.restore();
  drawLantern(ctx, W / 2, 194, 0.62, ui.t);
  text(ctx, 'A lantern-lit roguelike deckbuilder descent', W / 2, 238, 25, '#d7e3f4', 'center', 'italic');
  wrapText(ctx,
    'The Gloam has swallowed the sun and every lantern it could catch. You are the last keeper. ' +
    'Climb thirteen floors of haunted rooms, build a deck of ember and venom, and relight the dawn — or be swallowed trying.',
    W / 2, 282, 640, 27, 18.5, '#aebfd9');

  button(ctx, ui, 'startRun', W / 2 - 150, 392, 300, 58, 'Begin the Descent', { primary: true, icon: 'flame', size: 23 });
  button(ctx, ui, 'toggleHelp', W / 2 - 150, 466, 300, 48, 'How to Play', { icon: 'book', size: 19 });
  text(ctx, 'Seed #' + g.seed + '  ·  every run is a new map, a new deck, a new dawn', W / 2, 552, 16, '#8fa3c0', 'center', '', SANS);
  const feats = ['33 cards · 12 relics', 'Branching map · elites & events', 'Intents, poison, thorns & combos'];
  feats.forEach((f, i) => {
    const x = W / 2 + (i - 1) * 330;
    rr(ctx, x - 148, 596, 296, 40, 20);
    ctx.fillStyle = 'rgba(14,22,40,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,185,225,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, f, x, 617, 15.5, '#c9d7ec', 'center', '', SANS);
  });
}

export function drawMap(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'map');
  const run = g.run;
  text(ctx, 'The Thirteen Floors', 84, 100, 34, '#ffd98a', 'left', 'bold');
  text(ctx, 'Choose your path. Every lantern you pass is a room survived.', 86, 132, 17, '#aebfd9', 'left', 'italic');

  const mapX = 150, mapW = 700, topY = 118, rowH = 40;
  const nodePos = (node) => ({
    x: mapX + node.x * mapW,
    y: topY + (12 - node.row) * rowH + 34,
  });
  // paths
  for (const node of run.map.nodes) {
    const a = nodePos(node);
    for (const linkId of node.links) {
      const b = nodePos(run.map.byId[linkId]);
      const isAvailable = g.available.includes(linkId) && (!run.currentNodeId || node.id === run.currentNodeId);
      const travelled = node.visited && run.map.byId[linkId].visited;
      ctx.save();
      ctx.strokeStyle = travelled ? 'rgba(255,205,120,0.95)' : isAvailable ? 'rgba(255,180,90,0.85)' : 'rgba(140,165,205,0.34)';
      ctx.lineWidth = travelled || isAvailable ? 3.4 : 2.2;
      ctx.setLineDash(travelled || isAvailable ? [] : [5, 7]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2, b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }
  }
  // start marker
  const startY = topY + 13 * rowH + 34;
  drawLantern(ctx, mapX + mapW / 2, startY, 0.55, ui.t);
  text(ctx, 'You', mapX + mapW / 2 + 30, startY + 2, 15, '#ffd98a', 'left', 'bold', SANS);
  if (!run.currentNodeId) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,205,120,0.5)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 2;
    for (const id of g.available) {
      const p = nodePos(run.map.byId[id]);
      ctx.beginPath();
      ctx.moveTo(mapX + mapW / 2, startY - 14);
      ctx.lineTo(p.x, p.y + 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const node of run.map.nodes) {
    const p = nodePos(node);
    const info = NODE_TYPES[node.type];
    const isAvailable = g.available.includes(node.id);
    const isCurrent = run.currentNodeId === node.id;
    const r = node.type === 'boss' ? 30 : node.type === 'elite' ? 22 : 19;
    const hovered = Math.hypot(ui.mouse.x - p.x, ui.mouse.y - p.y) < r + 6;
    if (isAvailable) {
      const pulse = r + 7 + Math.sin(ui.t * 4) * 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,205,120,0.75)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.save();
    if (hovered && isAvailable) {
      ctx.shadowColor = 'rgba(255,205,120,0.9)';
      ctx.shadowBlur = 20;
    }
    const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.35, 2, p.x, p.y, r);
    grad.addColorStop(0, node.visited ? '#5a6c8c' : shade(info.color, 25));
    grad.addColorStop(1, node.visited ? '#2c3850' : shade(info.color, -55));
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = isCurrent ? '#ffffff' : node.visited ? 'rgba(190,205,230,0.5)' : 'rgba(255,240,210,0.85)';
    ctx.lineWidth = isCurrent ? 3.4 : 2;
    ctx.stroke();
    drawIcon(ctx, info.icon, p.x, p.y, r * 0.62, node.visited ? '#aebfd9' : '#fff6e0');
    if (node.type === 'boss') {
      text(ctx, 'THE GLOAM DEVOURER', p.x + 44, p.y + 1, 19, '#e6d5ff', 'left', 'bold');
    }
    if (hovered) {
      ui.tooltip = {
        title: info.label + ' · Floor ' + (node.row + 1),
        body: node.visited ? 'Already survived.' : isAvailable ? 'Click to enter.' : 'Not reachable from here.',
        x: p.x, y: p.y - r - 10, above: true,
      };
    }
    if (isAvailable) ui.buttons.push({ id: 'enterNode', x: p.x - r - 4, y: p.y - r - 4, w: (r + 4) * 2, h: (r + 4) * 2, data: node.id });
  }

  // legend + run summary
  const lx = 918;
  panel(ctx, lx, 96, 298, 300);
  text(ctx, 'Legend', lx + 26, 128, 23, '#ffd98a', 'left', 'bold');
  Object.entries(NODE_TYPES).forEach(([type, info], i) => {
    const y = 166 + i * 33;
    circle(ctx, lx + 40, y, 14, shade(info.color, -30));
    ctx.beginPath();
    ctx.arc(lx + 40, y, 14, 0, Math.PI * 2);
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawIcon(ctx, info.icon, lx + 40, y, 9, '#fff6e0');
    text(ctx, info.label, lx + 66, y + 1, 17, '#e6edf8', 'left');
  });
  panel(ctx, lx, 418, 298, 196);
  text(ctx, 'Your Run', lx + 26, 448, 23, '#ffd98a', 'left', 'bold');
  const lines = [
    'Deck: ' + run.deck.length + ' cards',
    'Relics: ' + run.relics.length,
    'Fights won: ' + run.stats.fightsWon,
    'Elites slain: ' + run.stats.elitesSlain,
    'Seed #' + run.seed,
  ];
  lines.forEach((l, i) => text(ctx, l, lx + 26, 484 + i * 27, 17, '#c9d7ec', 'left', '', SANS));
}

function enemySlots(count) {
  if (count === 1) return [{ x: 930, y: 376, scale: 1.42 }];
  if (count === 2) return [{ x: 800, y: 374, scale: 1.14 }, { x: 1052, y: 366, scale: 1.14 }];
  return [
    { x: 716, y: 384, scale: 0.98 },
    { x: 926, y: 368, scale: 1.04 },
    { x: 1128, y: 384, scale: 0.98 },
  ];
}

export function drawCombat(ctx, g, ui) {
  const bossFight = g.combat.enemies.some((e) => e.boss);
  drawBackdrop(ctx, W, H, ui.sky, ui.t, bossFight ? 'boss' : 'combat');
  const run = g.run;
  const combat = g.combat;

  // turn banner
  const nodeLabel = combat.nodeType === 'boss' ? 'THE FINAL FLOOR' : combat.nodeType === 'elite' ? 'ELITE BATTLE' : 'BATTLE';
  text(ctx, nodeLabel + '  ·  Turn ' + combat.turn, W / 2, 82, 19, bossFight ? '#e6d5ff' : '#aebfd9', 'center', 'bold', SANS);

  // keeper
  drawKeeper(ctx, 252, 398, 1.28, ui.t, ui.playerFlash);
  text(ctx, 'The Keeper', 252, 514, 18, '#ffe2b0', 'center', 'bold');
  hpBar(ctx, 252, 526, 190, run.hp, run.maxHp, combat.block);
  statusChips(ctx, ui, combat.statuses, 252, 550);

  // enemies
  const slots = enemySlots(combat.enemies.length);
  combat.enemies.forEach((enemy, i) => {
    const slot = slots[i];
    const scale = enemy.boss ? 1.55 : slot.scale;
    const ey = enemy.boss ? 344 : slot.y;
    if (enemy.hp <= 0) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      drawEnemy(ctx, enemy, slot.x, ey + 26, scale, ui.t);
      ctx.restore();
      text(ctx, 'extinguished', slot.x, ey + 118, 16, '#8fa3c0', 'center', 'italic');
      return;
    }
    intentBadge(ctx, ui, enemy, slot.x, ey - 128 * scale - 18);
    const hovered = Math.abs(ui.mouse.x - slot.x) < 78 * scale && Math.abs(ui.mouse.y - ey) < 96 * scale;
    if (ui.selectedCard >= 0 && hovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,110,90,0.95)';
      ctx.lineWidth = 3.4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.ellipse(slot.x, ey, 86 * scale, 104 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawEnemy(ctx, enemy, slot.x, ey, scale, ui.t);
    text(ctx, enemy.name, slot.x, ey + 104 * scale, enemy.boss ? 24 : 19, enemy.elite || enemy.boss ? '#ffb3c8' : '#eef2f8', 'center', 'bold');
    hpBar(ctx, slot.x, ey + 104 * scale + 14, enemy.boss ? 280 : 196, enemy.hp, enemy.maxHp, enemy.block);
    statusChips(ctx, ui, enemy.statuses, slot.x, ey + 104 * scale + 40);
    ui.buttons.push({ id: 'targetEnemy', x: slot.x - 84 * scale, y: ey - 104 * scale, w: 168 * scale, h: 208 * scale, data: i });
  });

  // combat log
  panel(ctx, 36, 92, 330, 128, 'rgba(12,18,34,0.78)', 'rgba(140,165,205,0.3)');
  text(ctx, 'Battle Log', 56, 114, 16, '#ffd98a', 'left', 'bold', SANS);
  combat.log.slice(-4).forEach((line, i) => {
    text(ctx, line, 56, 140 + i * 20, 14.5, i === combat.log.length - 1 ? '#eef2f8' : '#93a7c4', 'left', '', SANS);
  });

  // energy orb
  const ex = 104, ey2 = 634;
  const orbGrad = ctx.createRadialGradient(ex - 12, ey2 - 14, 4, ex, ey2, 46);
  orbGrad.addColorStop(0, '#c9f2ff');
  orbGrad.addColorStop(0.5, '#3d9bd6');
  orbGrad.addColorStop(1, '#124a78');
  ctx.save();
  ctx.shadowColor = 'rgba(90,190,255,0.75)';
  ctx.shadowBlur = 22;
  circle(ctx, ex, ey2, 44, null);
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(ex, ey2, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(ex, ey2, 44, 0, Math.PI * 2);
  ctx.strokeStyle = '#dff4ff';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  text(ctx, combat.energy + '/' + (combat.maxEnergy + combat.energyPerTurn), ex, ey2 + 1, 27, '#ffffff', 'center', 'bold', SANS);
  text(ctx, 'ENERGY', ex, ey2 + 58, 13, '#9fd8ff', 'center', 'bold', SANS);

  // piles
  drawPile(ctx, 196, 634, combat.drawPile.length, 'Draw', '#2c4468');
  drawPile(ctx, 1086, 634, combat.discard.length, 'Discard', '#4a3a5e');
  if (combat.exhaust.length) {
    text(ctx, 'Exhausted: ' + combat.exhaust.length, 1086, 562, 13, '#8fa3c0', 'center', '', SANS);
  }

  // hand of cards, fanned
  const hand = combat.hand;
  const cardW = 140, cardH = 196;
  const spread = Math.min(126, hand.length > 1 ? 700 / (hand.length - 1) : 0);
  const startX = W / 2 - (spread * (hand.length - 1)) / 2;
  ui.handRects = [];
  hand.forEach((inst, i) => {
    const def = cardDef(inst);
    const cx = hand.length === 1 ? W / 2 : startX + i * spread;
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    const baseY = 622 + Math.abs(i - (hand.length - 1) / 2) * 7;
    ui.handRects.push({ x: cx - cardW / 2, y: baseY - cardH / 2, w: cardW, h: cardH, index: i });
  });
  // draw in order, hovered/selected last so they sit on top
  const order = hand.map((_, i) => i).sort((a, b) => {
    const rank = (i) => (i === ui.selectedCard ? 2 : i === ui.hoverCard ? 1 : 0);
    return rank(a) - rank(b);
  });
  for (const i of order) {
    const inst = hand[i];
    const def = cardDef(inst);
    const rect = ui.handRects[i];
    const lifted = i === ui.hoverCard || i === ui.selectedCard;
    const cx = rect.x + cardW / 2;
    const cy = rect.y + cardH / 2 - (lifted ? 44 : 0);
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    drawCard(ctx, inst, cx, cy, lifted ? cardW * 1.14 : cardW, lifted ? cardH * 1.14 : cardH, {
      angle: lifted ? 0 : angle,
      hover: i === ui.hoverCard,
      selected: i === ui.selectedCard,
      disabled: def.cost > combat.energy,
    });
    // keyboard hint
    circle(ctx, cx - cardW / 2 + 14, cy + cardH / 2 - 14, 11, 'rgba(10,14,26,0.9)');
    text(ctx, String(i + 1), cx - cardW / 2 + 14, cy + cardH / 2 - 13, 13, '#ffd98a', 'center', 'bold', SANS);
  }
  if (!hand.length) {
    text(ctx, 'Your hand is empty — end your turn.', W / 2, 624, 20, '#aebfd9', 'center', 'italic');
  }
  if (ui.selectedCard >= 0) {
    text(ctx, 'Choose a target  ·  right-click or Esc to cancel', W / 2, 492, 18, '#ffd98a', 'center', 'bold', SANS);
  }

  button(ctx, ui, 'endTurn', W - 196, 424, 160, 54, 'End Turn', { primary: true, size: 21 });
  text(ctx, 'Space / E', W - 116, 494, 13, '#8fa3c0', 'center', '', SANS);
}

function drawPile(ctx, x, y, count, label, color) {
  for (let i = 2; i >= 0; i--) {
    rr(ctx, x - 34 + i * 3, y - 48 - i * 3, 68, 96, 8);
    ctx.fillStyle = shade(color, i * -12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,235,200,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  drawLantern(ctx, x + 3, y - 8, 0.62, 0);
  circle(ctx, x + 34, y + 40, 17, '#141d33');
  ctx.beginPath();
  ctx.arc(x + 34, y + 40, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  text(ctx, String(count), x + 34, y + 41, 16, '#ffffff', 'center', 'bold', SANS);
  text(ctx, label, x, y + 66, 14, '#b9cbe4', 'center', 'bold', SANS);
}

export function drawReward(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'combat');
  drawKeeper(ctx, 168, 470, 1.05, ui.t, 0);
  const reward = g.reward;
  panel(ctx, 268, 84, 880, 540);
  text(ctx, reward.title || 'Victory!', W / 2 + 68, 138, 44, '#ffd98a', 'center', 'bold');
  const spoils = [];
  if (reward.gold) spoils.push('+' + reward.gold + ' Gold');
  if (reward.relic) spoils.push('Relic: ' + RELICS[reward.relic].name);
  text(ctx, spoils.join('   ·   ') || 'The way onward is clear.', W / 2 + 68, 184, 21, '#ffe2a8', 'center', '', SANS);
  if (reward.relic) {
    drawRelicIcon(ctx, reward.relic, W / 2 + 68, 232, 26, false);
    text(ctx, RELICS[reward.relic].text, W / 2 + 68, 274, 17, '#c9d7ec', 'center', 'italic');
  }
  text(ctx, 'Choose a card to add to your deck', W / 2 + 68, reward.relic ? 312 : 248, 22, '#eef2f8', 'center', 'bold');
  const cards = reward.cards;
  const cardW = 176, cardH = 246;
  const gap = 28;
  const totalW = cards.length * cardW + (cards.length - 1) * gap;
  const startX = W / 2 + 68 - totalW / 2 + cardW / 2;
  const cy = reward.relic ? 452 : 418;
  cards.forEach((inst, i) => {
    const cx = startX + i * (cardW + gap);
    const hovered = Math.abs(ui.mouse.x - cx) < cardW / 2 && Math.abs(ui.mouse.y - cy) < cardH / 2;
    drawCard(ctx, inst, cx, cy - (hovered ? 12 : 0), hovered ? cardW * 1.06 : cardW, hovered ? cardH * 1.06 : cardH, { hover: hovered });
    ui.buttons.push({ id: 'takeRewardCard', x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH, data: i });
    text(ctx, 'Press ' + (i + 1), cx, cy + cardH / 2 + 22, 14, '#8fa3c0', 'center', '', SANS);
  });
  button(ctx, ui, 'skipReward', W / 2 + 68 - 110, 656, 220, 44, 'Skip Card', { size: 18 });
}

export function drawRest(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'map');
  drawKeeper(ctx, 330, 452, 1.3, ui.t, 0);
  // campfire
  const fx = 560, fy = 560;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 52, fy + 26); ctx.lineTo(fx + 44, fy + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 52, fy + 26); ctx.lineTo(fx - 44, fy + 6); ctx.stroke();
  const fireGlow = ctx.createRadialGradient(fx, fy - 16, 4, fx, fy - 16, 130);
  fireGlow.addColorStop(0, 'rgba(255,190,100,0.55)');
  fireGlow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(fx - 130, fy - 146, 260, 260);
  drawIcon(ctx, 'flame', fx, fy - 24, 46 + Math.sin(ui.t * 9) * 4, '#ff9d45');
  drawIcon(ctx, 'flame', fx, fy - 14, 28, '#ffd98a');
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    ellipse(ctx, fx + Math.cos(ang) * 78, fy + 30 + Math.sin(ang) * 14, 17, 11, '#3c4a66');
  }
  panel(ctx, 720, 150, 440, 400);
  text(ctx, 'Rest Site', 940, 204, 40, '#ffd98a', 'center', 'bold');
  wrapText(ctx, 'A ring of old stones, a fire that remembers being lit. The Gloam cannot quite reach here. Breathe.',
    940, 252, 380, 26, 18, '#c9d7ec');
  const healAmt = Math.round(g.run.maxHp * 0.3);
  button(ctx, ui, 'restHeal', 770, 330, 340, 62, 'Rest — heal ' + healAmt + ' HP', { primary: true, icon: 'heart', size: 20 });
  button(ctx, ui, 'restUpgrade', 770, 410, 340, 62, 'Smith — upgrade a card', { icon: 'nova', size: 20 });
  text(ctx, 'Current HP: ' + g.run.hp + ' / ' + g.run.maxHp, 940, 510, 17, '#aebfd9', 'center', '', SANS);
}

export function drawShop(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'map');
  const shop = g.shop;
  text(ctx, 'The Merchant of Embers', W / 2, 98, 40, '#ffd98a', 'center', 'bold');
  text(ctx, '\u201CCoins for candles, keeper. Everything here burns a little.\u201D', W / 2, 136, 18, '#aebfd9', 'center', 'italic');
  drawIcon(ctx, 'coin', W / 2 - 70, 172, 15, '#ffd166');
  text(ctx, 'Your gold: ' + g.run.gold, W / 2 - 46, 173, 20, '#ffe2a8', 'left', 'bold', SANS);

  const cardW = 168, cardH = 235, gap = 22;
  const totalW = shop.cards.length * cardW + (shop.cards.length - 1) * gap;
  const startX = W / 2 - totalW / 2 + cardW / 2;
  shop.cards.forEach((item, i) => {
    const cx = startX + i * (cardW + gap);
    const cy = 330;
    const afford = g.run.gold >= item.price && !item.sold;
    const hovered = afford && Math.abs(ui.mouse.x - cx) < cardW / 2 && Math.abs(ui.mouse.y - cy) < cardH / 2;
    drawCard(ctx, item.inst, cx, cy - (hovered ? 10 : 0), cardW, cardH, { hover: hovered, disabled: item.sold });
    if (item.sold) {
      text(ctx, 'SOLD', cx, cy, 30, '#ff8fab', 'center', 'bold');
    } else {
      drawIcon(ctx, 'coin', cx - 34, cy + cardH / 2 + 26, 13, '#ffd166');
      text(ctx, String(item.price), cx - 14, cy + cardH / 2 + 27, 20, afford ? '#ffe2a8' : '#ff8fab', 'left', 'bold', SANS);
      if (afford) ui.buttons.push({ id: 'buyCard', x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH, data: i });
    }
  });

  const by = 540;
  if (shop.relic) {
    const afford = g.run.gold >= shop.relic.price && !shop.relic.sold;
    panel(ctx, 120, by, 430, 104, 'rgba(16,24,44,0.92)', afford ? 'rgba(255,200,110,0.6)' : 'rgba(140,165,205,0.3)');
    drawRelicIcon(ctx, shop.relic.id, 172, by + 52, 30, false);
    text(ctx, RELICS[shop.relic.id].name, 218, by + 32, 21, '#ffe2b0', 'left', 'bold');
    wrapText(ctx, RELICS[shop.relic.id].text, 218, by + 60, 300, 20, 15.5, '#c9d7ec', 'left');
    if (shop.relic.sold) text(ctx, 'SOLD', 500, by + 52, 20, '#ff8fab', 'center', 'bold');
    else {
      drawIcon(ctx, 'coin', 452, by + 80, 12, '#ffd166');
      text(ctx, String(shop.relic.price), 470, by + 81, 19, afford ? '#ffe2a8' : '#ff8fab', 'left', 'bold', SANS);
      if (afford) ui.buttons.push({ id: 'buyRelic', x: 120, y: by, w: 430, h: 104 });
    }
  }
  button(ctx, ui, 'shopRemove', 590, by, 300, 48,
    shop.removed ? 'Card removed' : 'Remove a card — ' + shop.removePrice + 'g',
    { size: 17, disabled: shop.removed || g.run.gold < shop.removePrice });
  button(ctx, ui, 'shopHeal', 590, by + 58, 300, 48,
    shop.healed ? 'Tonic drunk' : 'Ember tonic: heal 20 — ' + shop.healPrice + 'g',
    { size: 17, disabled: shop.healed || g.run.gold < shop.healPrice || g.run.hp >= g.run.maxHp });
  button(ctx, ui, 'leaveShop', 930, by, 230, 104, 'Leave Shop', { primary: true, size: 21 });
}

export function drawEvent(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'map');
  const ev = g.event;
  drawKeeper(ctx, 250, 462, 1.2, ui.t, 0);
  panel(ctx, 430, 110, 660, 500);
  drawIcon(ctx, ev.icon, 760, 196, 44, '#c8b6ff');
  text(ctx, ev.title, 760, 268, 38, '#ffd98a', 'center', 'bold');
  const used = wrapText(ctx, ev.body, 760, 316, 560, 27, 19, '#d7e3f4');
  let y = 316 + used * 27 + 34;
  if (g.eventResult) {
    panel(ctx, 490, y - 16, 540, 86, 'rgba(24,40,34,0.95)', 'rgba(149,213,178,0.6)');
    wrapText(ctx, g.eventResult, 760, y + 12, 500, 24, 18.5, '#d8f3dc');
    button(ctx, ui, 'eventDone', 640, y + 96, 240, 52, 'Continue', { primary: true, size: 20 });
    return;
  }
  ev.choices.forEach((choice, i) => {
    const need = choice.needGold || (choice.fx && choice.fx.needGold) || 0;
    const disabled = need > 0 && g.run.gold < need;
    button(ctx, ui, 'eventChoice', 510, y, 500, 56,
      choice.label + '  —  ' + choice.detail, { size: 17.5, disabled, data: i });
    y += 70;
  });
}

export function drawTreasure(ctx, g, ui) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, 'map');
  drawKeeper(ctx, 340, 462, 1.25, ui.t, 0);
  const cx = 760, cy = 420;
  const glow = ctx.createRadialGradient(cx, cy - 30, 6, cx, cy - 30, 210);
  glow.addColorStop(0, 'rgba(255,210,120,0.6)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 210, cy - 240, 420, 420);
  drawIcon(ctx, 'chest', cx, cy, 120, '#c98a3d');
  drawIcon(ctx, 'coin', cx - 90, cy + 92, 26, '#ffd166');
  drawIcon(ctx, 'coin', cx + 96, cy + 98, 22, '#ffd166');
  drawIcon(ctx, 'nova', cx + 30, cy - 118, 26, '#ffe9a8');
  text(ctx, 'A Forgotten Cache', cx, 176, 42, '#ffd98a', 'center', 'bold');
  wrapText(ctx, 'Some keeper before you buried their hopes here, wrapped in oilcloth. The lantern-light finds gold, and something that hums.',
    cx, 226, 560, 27, 19, '#d7e3f4');
  button(ctx, ui, 'openTreasure', cx - 140, 596, 280, 56, 'Open the Cache', { primary: true, icon: 'key', size: 21 });
}

export function drawEndScreen(ctx, g, ui, won) {
  drawBackdrop(ctx, W, H, ui.sky, ui.t, won ? 'title' : 'boss');
  if (won) {
    drawKeeper(ctx, W / 2, 330, 1.5, ui.t, 0);
    drawLantern(ctx, W / 2 + 150, 300, 1.5, ui.t);
    text(ctx, 'DAWN RETURNS', W / 2, 128, 68, '#ffd98a', 'center', 'bold');
    wrapText(ctx, 'The Devourer bursts into a thousand moths, and every swallowed lantern rises at once. ' +
      'The sun, embarrassed, comes back. You hang your lantern on the highest tower and finally, finally sleep.',
      W / 2, 500, 760, 28, 19, '#d7e3f4');
  } else {
    ctx.save();
    ctx.globalAlpha = 0.85;
    drawEnemy(ctx, { kind: 'devourer', color: '#845ec2', flash: 0, lunge: 0 }, W / 2, 320, 1.5, ui.t);
    ctx.restore();
    text(ctx, 'THE GLOAM CLAIMS YOU', W / 2, 122, 58, '#e6d5ff', 'center', 'bold');
    wrapText(ctx, 'Your lantern gutters, sighs, and goes out. Somewhere above, another keeper is already lighting theirs. The climb remembers you.',
      W / 2, 500, 720, 28, 19, '#c9d7ec');
  }
  const s = g.run.stats;
  const stats = [
    ['Floor reached', Math.max(0, g.run.floor) + ' / 13'],
    ['Fights won', s.fightsWon],
    ['Elites slain', s.elitesSlain],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Biggest hit', s.biggestHit],
    ['Deck size', g.run.deck.length],
    ['Relics held', g.run.relics.length],
    ['Score', g.finalScore],
  ];
  panel(ctx, W / 2 - 430, 552, 860, 104, 'rgba(12,18,34,0.88)');
  stats.forEach(([label, value], i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = W / 2 - 344 + col * 172;
    const y = 584 + row * 44;
    text(ctx, String(value), x, y, 24, '#ffd98a', 'center', 'bold', SANS);
    text(ctx, label, x, y + 22, 13.5, '#93a7c4', 'center', '', SANS);
  });
  button(ctx, ui, 'playAgain', W / 2 - 150, 672, 300, 44, 'Climb Again', { primary: true, icon: 'flame', size: 20 });
}

// ------------------------------------------------------------------ overlays
export function drawDeckOverlay(ctx, g, ui, mode) {
  ctx.fillStyle = 'rgba(4,6,14,0.78)';
  ctx.fillRect(0, 0, W, H);
  const title = mode === 'upgrade' ? 'Choose a card to upgrade'
    : mode === 'remove' ? 'Choose a card to remove forever'
    : 'Your Deck (' + g.run.deck.length + ' cards)';
  text(ctx, title, W / 2, 86, 36, '#ffd98a', 'center', 'bold');
  if (mode === 'view') {
    const counts = {};
    for (const c of g.run.deck) counts[c.id + (c.up ? '+' : '')] = (counts[c.id + (c.up ? '+' : '')] || 0) + 1;
    const summary = Object.entries(counts).map(([k, v]) => CARDS[k.replace('+', '')].name + (k.endsWith('+') ? '+' : '') + ' ×' + v).join('   ·   ');
    wrapText(ctx, summary, W / 2, 124, 1080, 22, 15, '#93a7c4');
  }
  const deck = g.run.deck;
  const cols = Math.min(7, Math.max(1, deck.length));
  const rows = Math.ceil(deck.length / cols);
  // shrink cards as the deck grows so every row stays on screen
  const scale = rows <= 2 ? 1 : rows === 3 ? 0.78 : 0.6;
  const cardW = 138 * scale, cardH = 193 * scale, gapX = 16, gapY = 14;
  const totalW = cols * cardW + (cols - 1) * gapX;
  const startY = rows <= 2 ? 330 : 232;
  deck.forEach((inst, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = W / 2 - totalW / 2 + col * (cardW + gapX) + cardW / 2;
    const cy = startY + row * (cardH + gapY);
    const selectable = mode === 'remove' || (mode === 'upgrade' && !inst.up);
    const hovered = selectable && Math.abs(ui.mouse.x - cx) < cardW / 2 && Math.abs(ui.mouse.y - cy) < cardH / 2;
    drawCard(ctx, inst, cx, cy - (hovered ? 8 : 0), cardW, cardH, {
      hover: hovered,
      disabled: mode === 'upgrade' && inst.up,
    });
    if (selectable) {
      ui.buttons.push({ id: 'pickDeckCard', x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH, data: i });
    }
  });
  button(ctx, ui, 'closeOverlay', W / 2 - 100, H - 56, 200, 42, mode === 'view' ? 'Close' : 'Cancel', { size: 17 });
}

export function drawHelpOverlay(ctx, g, ui) {
  ctx.fillStyle = 'rgba(4,6,14,0.8)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 430, 70, 860, 580);
  text(ctx, 'How to Play', W / 2, 122, 40, '#ffd98a', 'center', 'bold');
  const lines = [
    ['The climb', 'Pick a glowing room on the map. Fight, rest, shop, gamble — then face the Gloam Devourer on floor 13. Die, and the run ends.'],
    ['Combat', 'Each turn you draw 5 cards and gain 3 Energy. Click a card to play it; attacks ask you to click a target. Number keys 1–9 select cards, Space ends the turn.'],
    ['Intents', 'The badge above each enemy shows exactly what it will do next. Block fades at the start of your turn, so time your Guards.'],
    ['Statuses', 'Vulnerable: +50% damage taken. Weak: −25% damage dealt. Poison ticks every turn. Strength and Dexterity make every card bigger. Thorns punish attackers.'],
    ['Deckbuilding', 'After each fight, add 1 of 3 cards (or skip — a lean deck draws its best cards more often). Elites drop relics. Rest sites heal or upgrade.'],
    ['Relics', 'Permanent passives that bend the rules: extra Block, extra cards, thorns, gold. Stack them into a plan.'],
  ];
  let y = 176;
  for (const [head, body] of lines) {
    text(ctx, head, W / 2 - 380, y, 20, '#ffd98a', 'left', 'bold');
    const used = wrapText(ctx, body, W / 2 - 380, y + 28, 760, 23, 17, '#d7e3f4', 'left');
    y += 34 + used * 23 + 12;
  }
  button(ctx, ui, 'closeOverlay', W / 2 - 110, 588, 220, 46, 'Back', { primary: true, size: 19 });
}

export function drawTooltip(ctx, ui) {
  const tip = ui.tooltip;
  if (!tip) return;
  ctx.font = '15px ' + FONT;
  const w = Math.min(340, Math.max(ctx.measureText(tip.title).width, ctx.measureText(tip.body).width) + 36);
  const x = Math.max(12, Math.min(W - w - 12, tip.x - w / 2));
  const y = tip.above ? tip.y - 74 : tip.y;
  panel(ctx, x, y, w, 66, 'rgba(10,14,28,0.96)', 'rgba(255,200,110,0.65)');
  text(ctx, tip.title, x + w / 2, y + 20, 16.5, '#ffd98a', 'center', 'bold');
  wrapText(ctx, tip.body, x + w / 2, y + 44, w - 28, 18, 14.5, '#d7e3f4');
}

export function drawFloaters(ctx, ui) {
  for (const f of ui.floaters) {
    const a = Math.max(0, 1 - f.age / f.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 6;
    text(ctx, f.text, f.x, f.y - f.age * 56, f.size || 30, f.color, 'center', 'bold', SANS);
    ctx.restore();
  }
  for (const p of ui.particles) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = a;
    circle(ctx, p.x, p.y, p.r, p.color);
    ctx.restore();
  }
}

export function drawToast(ctx, ui) {
  if (!ui.toast || ui.toast.age > ui.toast.life) return;
  const a = Math.min(1, (ui.toast.life - ui.toast.age) / 0.5, ui.toast.age / 0.25 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.font = 'bold 19px ' + SANS;
  const w = ctx.measureText(ui.toast.text).width + 56;
  rr(ctx, W / 2 - w / 2, 64, w, 44, 22);
  ctx.fillStyle = 'rgba(12,18,34,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,110,0.7)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, ui.toast.text, W / 2, 87, 19, '#ffe2b0', 'center', 'bold', SANS);
  ctx.restore();
}
