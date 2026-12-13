// main.js — Gloambound's entrypoint: canvas setup, input, screen flow,
// and turning engine events into floaters, particles and sound.

import {
  applyEventChoice, availableNodes, cardDef, cardNeedsTarget, combatRewards,
  encounterFor, endPlayerTurn, gainGold, generateShop, grantRelic, heal,
  newRun, pickEvent, playCard, rollCardRewards, rollRelic, scoreRun, startCombat, startPlayerTurn,
} from './state.js';
import { RELICS } from './data.js';
import { makeSky } from './art.js';
import {
  H, W, drawCombat, drawDeckOverlay, drawEndScreen, drawEvent, drawFloaters,
  drawHelpOverlay, drawMap, drawRest, drawReward, drawShop, drawTitle,
  drawToast, drawTooltip, drawTopBar, drawTreasure,
} from './render.js';
import { applyShot } from './shots.js';
import { isMuted, setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const shotName = params.get('shot');

const g = {
  seed: seedParam || (Date.now() % 900000) + 1000,
  run: null,
  screen: 'title',
  combat: null,
  reward: null,
  shop: null,
  event: null,
  eventResult: null,
  available: [],
  overlay: null,
  afterReward: 'map',
  finalScore: 0,
  busy: false,
};

const ui = {
  mouse: { x: -100, y: -100 },
  t: 0,
  sky: makeSky(7, 150, W, H),
  buttons: [],
  handRects: [],
  hoverCard: -1,
  selectedCard: -1,
  floaters: [],
  particles: [],
  toast: null,
  tooltip: null,
  muted: false,
  playerFlash: 0,
  frozen: false,
};

if (shotName) {
  ui.t = 2.35;
  ui.frozen = true;
  applyShot(g, ui, shotName, seedParam || 7);
}

// ------------------------------------------------------------------ helpers
function toast(text) {
  ui.toast = { text, age: 0, life: 2.6 };
}

function floater(x, y, text, color, size) {
  ui.floaters.push({ x, y, text, color, size: size || 30, age: 0, life: 1.5 });
}

function burst(x, y, color, count) {
  for (let i = 0; i < (count || 16); i++) {
    const ang = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 170;
    ui.particles.push({
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 60,
      r: 1.6 + Math.random() * 3,
      color,
      age: 0,
      life: 0.55 + Math.random() * 0.6,
    });
  }
}

function enemyPosition(enemy) {
  const enemies = g.combat ? g.combat.enemies : [];
  const i = enemies.indexOf(enemy);
  if (enemies.length === 1) return { x: 930, y: 360 };
  if (enemies.length === 2) return { x: i === 0 ? 800 : 1052, y: 370 };
  return { x: [716, 926, 1128][i] || 930, y: 378 };
}

function presentEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'damage') {
      if (ev.target === 'player') {
        ui.playerFlash = 1;
        if (ev.amount > 0) {
          floater(252, 330, '-' + ev.amount, ev.poison ? '#95d5b2' : '#ff8fab', 34);
          burst(252, 400, '#ff8fab', 12);
          sfx.hurt();
        } else if (ev.blocked) {
          floater(252, 330, 'Blocked', '#90e0ef', 24);
          sfx.block();
        }
      } else {
        const p = enemyPosition(ev.target);
        if (ev.amount > 0) {
          floater(p.x, p.y - 70, '-' + ev.amount, ev.poison ? '#95d5b2' : '#ffb35c', ev.amount >= 18 ? 42 : 34);
          burst(p.x, p.y, ev.poison ? '#95d5b2' : '#ffb35c', ev.amount >= 18 ? 26 : 15);
          if (ev.amount >= 18) sfx.bigHit(); else sfx.hit();
        } else if (ev.blocked) {
          floater(p.x, p.y - 70, 'Blocked', '#90e0ef', 24);
          sfx.block();
        }
      }
    } else if (ev.kind === 'block') {
      const p = ev.target === 'player' ? { x: 252, y: 330 } : enemyPosition(ev.target);
      floater(p.x, p.y - (ev.target === 'player' ? 0 : 70), '+' + ev.amount + ' Block', '#90e0ef', 25);
      sfx.block();
    } else if (ev.kind === 'heal') {
      floater(252, 330, '+' + ev.amount + ' HP', '#a7f3c9', 28);
      burst(252, 400, '#a7f3c9', 14);
      sfx.heal();
    } else if (ev.kind === 'status') {
      const p = ev.target === 'player' ? { x: 252, y: 310 } : enemyPosition(ev.target);
      floater(p.x, p.y - (ev.target === 'player' ? 0 : 96), ev.text, ev.color || '#c8b6ff', 23);
      sfx.poison();
    } else if (ev.kind === 'death') {
      const p = enemyPosition(ev.target);
      burst(p.x, p.y, '#e6d5ff', 34);
      floater(p.x, p.y - 90, 'Extinguished!', '#e6d5ff', 27);
      sfx.death();
    } else if (ev.kind === 'gold') {
      floater(430, 90, '+' + ev.amount + ' Gold', '#ffd166', 26);
      sfx.coin();
    } else if (ev.kind === 'play') {
      sfx.playCard();
    } else if (ev.kind === 'draw') {
      sfx.draw();
    }
  }
}

// ------------------------------------------------------------------ flow
function toMap() {
  g.screen = 'map';
  g.combat = null;
  g.reward = null;
  g.shop = null;
  g.event = null;
  g.eventResult = null;
  g.overlay = null;
  ui.selectedCard = -1;
  g.available = availableNodes(g.run);
}

function startRun() {
  g.run = newRun(g.seed);
  g.finalScore = 0;
  toMap();
  toast('Floor 1 — choose a glowing room');
  sfx.reward();
}

function beginCombat(nodeType) {
  const enemyIds = encounterFor(g.run, nodeType);
  g.combat = startCombat(g.run, enemyIds, nodeType);
  g.screen = 'combat';
  ui.selectedCard = -1;
  const events = [];
  startPlayerTurn(g.run, g.combat, events);
  presentEvents(events);
  if (nodeType === 'boss') toast('The Gloam Devourer stirs…');
  else if (nodeType === 'elite') toast('An elite blocks the way!');
}

function finishCombatIfOver() {
  const combat = g.combat;
  if (!combat || !combat.over || g.busy) return;
  g.busy = true;
  ui.selectedCard = -1;
  setTimeout(() => {
    g.busy = false;
    if (!combat.won) {
      g.run.over = true;
      g.run.won = false;
      g.finalScore = scoreRun(g.run);
      g.screen = 'gameover';
      sfx.defeat();
      return;
    }
    g.run.stats.fightsWon += 1;
    if (combat.nodeType === 'elite') g.run.stats.elitesSlain += 1;
    if (hasEmberVial()) heal(g.run, 4);
    const reward = combatRewards(g.run, combat);
    reward.title = combat.nodeType === 'boss' ? 'The Devourer Falls!'
      : combat.nodeType === 'elite' ? 'Elite Slain!' : 'Victory!';
    if (reward.gold) reward.gold = gainGold(g.run, reward.gold);
    if (reward.relic) grantRelic(g.run, reward.relic);
    g.reward = reward;
    g.afterReward = combat.nodeType === 'boss' ? 'victory' : 'map';
    g.screen = 'reward';
    sfx.reward();
  }, 950);
}

function hasEmberVial() {
  return g.run && g.run.relics.includes('ember_vial');
}

function enterNode(nodeId) {
  const node = g.run.map.byId[nodeId];
  if (!node || !g.available.includes(nodeId)) return;
  node.visited = true;
  g.run.currentNodeId = nodeId;
  g.run.floor = node.row + 1;
  g.available = [];
  sfx.click();
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    beginCombat(node.type);
  } else if (node.type === 'rest') {
    g.screen = 'rest';
  } else if (node.type === 'shop') {
    g.shop = generateShop(g.run);
    g.screen = 'shop';
  } else if (node.type === 'event') {
    g.event = pickEvent(g.run);
    g.eventResult = null;
    g.screen = 'event';
  } else if (node.type === 'treasure') {
    g.screen = 'treasure';
  }
}

function afterReward() {
  if (g.afterReward === 'victory') {
    g.run.over = true;
    g.run.won = true;
    g.finalScore = scoreRun(g.run);
    g.screen = 'victory';
    sfx.victory();
  } else {
    toMap();
  }
}

function tryPlayCard(handIndex, targetIndex) {
  const combat = g.combat;
  if (!combat || combat.over || g.busy) return;
  const inst = combat.hand[handIndex];
  if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > combat.energy) {
    toast('Not enough Energy for ' + def.name);
    sfx.error();
    return;
  }
  if (cardNeedsTarget(inst) && targetIndex === undefined) {
    ui.selectedCard = ui.selectedCard === handIndex ? -1 : handIndex;
    sfx.click();
    return;
  }
  const events = [];
  if (playCard(g.run, combat, handIndex, targetIndex, events)) {
    ui.selectedCard = -1;
    presentEvents(events);
    finishCombatIfOver();
  }
}

function doEndTurn() {
  const combat = g.combat;
  if (!combat || combat.over || g.busy) return;
  ui.selectedCard = -1;
  const events = [];
  endPlayerTurn(g.run, combat, events);
  presentEvents(events);
  sfx.turn();
  finishCombatIfOver();
}

// ------------------------------------------------------------------ actions
const actions = {
  startRun() { startRun(); },
  playAgain() {
    g.seed = (Date.now() % 900000) + 1000;
    startRun();
  },
  toggleHelp() { g.overlay = g.overlay === 'help' ? null : 'help'; sfx.click(); },
  toggleDeck() {
    if (!g.run) return;
    g.overlay = g.overlay === 'deck' ? null : 'deck';
    sfx.click();
  },
  toggleMute() {
    setMuted(!isMuted());
    ui.muted = isMuted();
    toast(ui.muted ? 'Sound off' : 'Sound on');
  },
  viewMap() {
    if (g.screen === 'combat') {
      toast('No retreat — finish the fight!');
      sfx.error();
      return;
    }
    g.overlay = g.overlay === 'mapPeek' ? null : 'mapPeek';
  },
  closeOverlay() {
    g.overlay = null;
    sfx.click();
  },
  enterNode(id) { enterNode(id); },
  targetEnemy(index) {
    if (ui.selectedCard >= 0) tryPlayCard(ui.selectedCard, index);
  },
  endTurn() { doEndTurn(); },
  takeRewardCard(index) {
    const card = g.reward.cards[index];
    if (!card) return;
    g.run.deck.push(card);
    toast('Added ' + cardDef(card).name + ' to your deck');
    sfx.reward();
    afterReward();
  },
  skipReward() {
    toast('You travel light. A lean deck draws true.');
    afterReward();
  },
  restHeal() {
    const amount = Math.round(g.run.maxHp * 0.3);
    const healed = heal(g.run, amount);
    toast('Rested. Healed ' + healed + ' HP.');
    sfx.heal();
    toMap();
  },
  restUpgrade() {
    g.overlay = 'upgrade';
    sfx.click();
  },
  buyCard(index) {
    const item = g.shop.cards[index];
    if (!item || item.sold || g.run.gold < item.price) return;
    g.run.gold -= item.price;
    item.sold = true;
    g.run.deck.push(item.inst);
    toast('Bought ' + cardDef(item.inst).name);
    sfx.coin();
  },
  buyRelic() {
    const item = g.shop.relic;
    if (!item || item.sold || g.run.gold < item.price) return;
    g.run.gold -= item.price;
    item.sold = true;
    grantRelic(g.run, item.id);
    toast('Relic gained: ' + RELICS[item.id].name);
    sfx.reward();
  },
  shopRemove() {
    if (g.shop.removed || g.run.gold < g.shop.removePrice) return;
    g.overlay = 'remove';
  },
  shopHeal() {
    if (g.shop.healed || g.run.gold < g.shop.healPrice) return;
    g.run.gold -= g.shop.healPrice;
    g.shop.healed = true;
    const healed = heal(g.run, 20);
    toast('Ember tonic: healed ' + healed + ' HP');
    sfx.heal();
  },
  leaveShop() { toMap(); },
  eventChoice(index) {
    const choice = g.event.choices[index];
    const result = applyEventChoice(g.run, choice);
    if (result === null) {
      toast('You cannot afford that.');
      sfx.error();
      return;
    }
    g.eventResult = result;
    sfx.coin();
    if (g.run.hp <= 0) {
      g.run.hp = 0;
      setTimeout(() => {
        g.run.over = true;
        g.finalScore = scoreRun(g.run);
        g.screen = 'gameover';
        sfx.defeat();
      }, 1400);
    }
  },
  eventDone() { toMap(); },
  openTreasure() {
    const relic = rollRelic(g.run);
    const gold = gainGold(g.run, g.run.rng.int(55, 85));
    if (relic) grantRelic(g.run, relic);
    g.reward = {
      title: 'Cache Opened!',
      gold,
      relic,
      cards: [],
    };
    // treasure also offers a card choice
    g.reward.cards = rollCardRewards(g.run, 3, true);
    g.afterReward = 'map';
    g.screen = 'reward';
    sfx.reward();
  },
  pickDeckCard(index) {
    const card = g.run.deck[index];
    if (!card) return;
    if (g.overlay === 'upgrade') {
      card.up = true;
      toast(cardDef(card).name + ' — upgraded!');
      sfx.reward();
      g.overlay = null;
      toMap();
    } else if (g.overlay === 'remove') {
      if (g.run.gold < g.shop.removePrice) return;
      g.run.gold -= g.shop.removePrice;
      g.shop.removed = true;
      g.run.deck.splice(index, 1);
      toast('Removed ' + cardDef(card).name + ' from your deck');
      sfx.coin();
      g.overlay = null;
    }
  },
};

// ------------------------------------------------------------------ input
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  ui.mouse = toGameCoords(event);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  ui.selectedCard = -1;
});

canvas.addEventListener('click', (event) => {
  const p = toGameCoords(event);
  ui.mouse = p;
  // hand cards first (they overlap the battlefield)
  if (g.screen === 'combat' && !g.overlay) {
    for (let i = ui.handRects.length - 1; i >= 0; i--) {
      const r = ui.handRects[i];
      const lift = i === ui.hoverCard || i === ui.selectedCard ? 44 : 0;
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - lift && p.y <= r.y + r.h - lift) {
        tryPlayCard(i);
        return;
      }
    }
  }
  for (let i = ui.buttons.length - 1; i >= 0; i--) {
    const b = ui.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      const fn = actions[b.id];
      if (fn) fn(b.data);
      return;
    }
  }
  if (ui.selectedCard >= 0) ui.selectedCard = -1;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (ui.selectedCard >= 0) ui.selectedCard = -1;
    else g.overlay = null;
    return;
  }
  if (key === 'm') { actions.toggleMute(); return; }
  if (key === 'd' && g.run) { actions.toggleDeck(); return; }
  if (key === 'h') { actions.toggleHelp(); return; }
  if (g.overlay) return;
  if (g.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    startRun();
    return;
  }
  if (g.screen === 'combat') {
    if (key === ' ' || key === 'e') {
      event.preventDefault();
      doEndTurn();
      return;
    }
    const n = Number(key);
    if (n >= 1 && n <= 9 && g.combat.hand[n - 1]) {
      tryPlayCard(n - 1);
    }
    return;
  }
  if (g.screen === 'reward') {
    const n = Number(key);
    if (n >= 1 && g.reward.cards[n - 1]) actions.takeRewardCard(n - 1);
    if (key === 's') actions.skipReward();
  }
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ------------------------------------------------------------------ loop
let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!ui.frozen) {
    ui.t += dt;
    ui.playerFlash = Math.max(0, ui.playerFlash - dt * 2.4);
    if (g.combat) {
      for (const enemy of g.combat.enemies) {
        enemy.flash = Math.max(0, enemy.flash - dt * 2.6);
        enemy.lunge = Math.max(0, enemy.lunge - dt * 2.2);
      }
    }
    for (const f of ui.floaters) f.age += dt;
    ui.floaters = ui.floaters.filter((f) => f.age < f.life);
    for (const p of ui.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    ui.particles = ui.particles.filter((p) => p.age < p.life);
    if (ui.toast) ui.toast.age += dt;
  }

  // hover card from last frame's rects
  ui.hoverCard = -1;
  if (g.screen === 'combat' && !g.overlay) {
    for (let i = ui.handRects.length - 1; i >= 0; i--) {
      const r = ui.handRects[i];
      if (ui.mouse.x >= r.x && ui.mouse.x <= r.x + r.w && ui.mouse.y >= r.y - 20 && ui.mouse.y <= r.y + r.h) {
        ui.hoverCard = i;
        break;
      }
    }
  }
  canvas.style.cursor = ui.hoverCard >= 0 || ui.selectedCard >= 0 ? 'pointer' : 'default';

  ui.buttons = [];
  ui.tooltip = null;

  if (g.screen === 'title') drawTitle(ctx, g, ui);
  else if (g.screen === 'map' || g.overlay === 'mapPeek') drawMap(ctx, g, ui);
  else if (g.screen === 'combat') drawCombat(ctx, g, ui);
  else if (g.screen === 'reward') drawReward(ctx, g, ui);
  else if (g.screen === 'rest') drawRest(ctx, g, ui);
  else if (g.screen === 'shop') drawShop(ctx, g, ui);
  else if (g.screen === 'event') drawEvent(ctx, g, ui);
  else if (g.screen === 'treasure') drawTreasure(ctx, g, ui);
  else if (g.screen === 'victory') drawEndScreen(ctx, g, ui, true);
  else if (g.screen === 'gameover') drawEndScreen(ctx, g, ui, false);

  if (g.screen !== 'title') drawTopBar(ctx, g, ui);
  drawFloaters(ctx, ui);
  drawToast(ctx, ui);

  if (g.overlay === 'deck' || g.overlay === 'upgrade' || g.overlay === 'remove') {
    // overlay buttons must win clicks: redraw registers them last
    const mode = g.overlay === 'deck' ? 'view' : g.overlay;
    drawDeckOverlay(ctx, g, ui, mode);
  } else if (g.overlay === 'help') {
    drawHelpOverlay(ctx, g, ui);
  }
  drawTooltip(ctx, ui);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
