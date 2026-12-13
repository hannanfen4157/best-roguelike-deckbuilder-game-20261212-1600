// shots.js — deterministic screenshot scenes (?shot=combat&seed=7).
// Each scene builds a fixed, rich mid-run state and renders it with no
// input, so the dossier screenshots always show the real game at its best.

import { addStatus, availableNodes, grantRelic, makeCard, newRun, startCombat } from './state.js';

function midRun(seed, floorsClimbed) {
  const run = newRun(seed);
  // a deck that has grown through rewards and a shop
  for (const [id, up] of [
    ['cinder_arc', false], ['moth_dust', true], ['flare_lance', false],
    ['briar_coat', false], ['twin_sparks', true], ['oil_slick', false],
    ['ricochet', false], ['wax_wall', false],
  ]) run.deck.push(makeCard(id, up));
  grantRelic(run, 'heart_locket');
  grantRelic(run, 'brass_key');
  grantRelic(run, 'moth_charm');
  grantRelic(run, 'thorn_crown');
  run.hp = 57;
  run.gold = 187;
  // walk a path up the map so visited rooms and choices both show
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  for (let i = 0; i < floorsClimbed && node; i++) {
    node.visited = true;
    run.currentNodeId = node.id;
    run.floor = node.row + 1;
    const nextId = node.links[Math.min(1, node.links.length - 1)];
    node = run.map.byId[nextId];
  }
  run.stats.fightsWon = 6;
  run.stats.elitesSlain = 1;
  run.stats.cardsPlayed = 84;
  run.stats.damageDealt = 612;
  return run;
}

function stageCombat(g, ui, run, enemyIds, nodeType, handSpec, tune) {
  const combat = startCombat(run, enemyIds, nodeType);
  combat.turn = 3;
  combat.hand = handSpec.map(([id, up]) => makeCard(id, up));
  combat.drawPile = run.deck.slice(0, 9);
  combat.discard = run.deck.slice(9, 15);
  combat.exhaust = [makeCard('kindle')];
  combat.energy = 2;
  combat.block = 11;
  addStatus(combat.statuses, 'strength', 2);
  addStatus(combat.statuses, 'thorns', 3);
  combat.log = [
    'Played Bell Toll.',
    'Dusk Owl takes 14 damage.',
    'Gained 11 Block.',
    'Mirror Wisp is poisoned.',
  ];
  if (tune) tune(combat);
  g.run = run;
  g.combat = combat;
  g.screen = 'combat';
  g.available = availableNodes(run);
  ui.floaters = [
    { x: 800, y: 300, text: '-14', color: '#ffb35c', age: 0.35, life: 1.6, size: 38 },
    { x: 1060, y: 330, text: 'Poison +5', color: '#95d5b2', age: 0.55, life: 1.6, size: 24 },
    { x: 252, y: 330, text: '+11 Block', color: '#90e0ef', age: 0.45, life: 1.6, size: 25 },
  ];
  ui.particles = [];
  for (let i = 0; i < 26; i++) {
    ui.particles.push({
      x: 760 + ((i * 53) % 180), y: 300 + ((i * 37) % 130),
      vx: 0, vy: 0, r: 2 + (i % 3), color: i % 2 ? '#ffb35c' : '#ffe9a8',
      age: 0.2, life: 1.4,
    });
  }
}

export function applyShot(g, ui, name, seed) {
  if (name === 'map') {
    const run = midRun(seed, 6);
    g.run = run;
    g.screen = 'map';
    g.available = availableNodes(run);
    return true;
  }
  if (name === 'combat') {
    const run = midRun(seed, 7);
    stageCombat(g, ui, run, ['dusk_owl', 'mirror_wisp'], 'fight', [
      ['flare_lance', true], ['cinder_arc', false], ['moth_dust', true],
      ['mirror_guard', false], ['grand_design', false],
    ], (combat) => {
      const [owl, wisp] = combat.enemies;
      owl.hp = Math.round(owl.maxHp * 0.58);
      addStatus(owl.statuses, 'vulnerable', 2);
      owl.intent = { kind: 'attack', dmg: 14, label: 'Talon Rake' };
      wisp.hp = Math.round(wisp.maxHp * 0.74);
      addStatus(wisp.statuses, 'poison', 5);
      wisp.intent = { kind: 'attackMulti', dmg: 4, hits: 3, label: 'Flicker Strikes' };
    });
    return true;
  }
  if (name === 'reward') {
    const run = midRun(seed, 8);
    g.run = run;
    g.screen = 'reward';
    g.reward = {
      title: 'Elite Slain!',
      gold: 58,
      relic: 'lucky_die',
      cards: [makeCard('supernova'), makeCard('eternal_flame', true), makeCard('swarm_of_moths')],
    };
    g.available = availableNodes(run);
    return true;
  }
  if (name === 'boss') {
    const run = midRun(seed, 12);
    run.floor = 13;
    run.hp = 41;
    run.deck.push(makeCard('supernova'), makeCard('comet_fall', true));
    stageCombat(g, ui, run, ['gloam_devourer'], 'boss', [
      ['comet_fall', true], ['supernova', false], ['phoenix_heart', false],
      ['ash_shield', true], ['executioner', false],
    ], (combat) => {
      combat.turn = 6;
      combat.energy = 3;
      combat.block = 16;
      const boss = combat.enemies[0];
      boss.hp = 118;
      addStatus(boss.statuses, 'vulnerable', 2);
      addStatus(boss.statuses, 'poison', 4);
      addStatus(boss.statuses, 'strength', 3);
      boss.intent = { kind: 'attack', dmg: 24, label: 'Umbral Slam' };
      combat.log = [
        'The Gloam Devourer uses Swallow the Light.',
        'Played Comet Fall+.',
        'The Gloam Devourer takes 33 damage.',
        'Your lantern flickers — hold on!',
      ];
    });
    ui.floaters = [
      { x: 930, y: 250, text: '-33', color: '#ffb35c', age: 0.3, life: 1.6, size: 44 },
      { x: 252, y: 330, text: '+16 Block', color: '#90e0ef', age: 0.5, life: 1.6, size: 25 },
    ];
    return true;
  }
  if (name === 'title') {
    g.screen = 'title';
    return true;
  }
  return false;
}
