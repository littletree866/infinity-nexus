const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const TILE = 40;
const COLS = Math.floor(canvas.width / TILE);
const ROWS = Math.floor(canvas.height / TILE);

const settings = {
  glow: true,
  particles: true,
  autoNext: false,
  damageNumbers: true,
  screenShake: true
};

function applySettings() {
  document.body.classList.toggle('no-glow', !settings.glow);
  document.body.classList.toggle('no-particles', !settings.particles);
  const autoNextEl = document.getElementById('autoNext');
  if (autoNextEl) autoNextEl.checked = settings.autoNext;
  game.autoNext = settings.autoNext;
}
function loadSettings() {
  try {
    const raw = localStorage.getItem('td_settings');
    if (raw) Object.assign(settings, JSON.parse(raw));
  } catch(e) {}
  applySettings();
}
function saveSettings() {
  try { localStorage.setItem('td_settings', JSON.stringify(settings)); } catch(e) {}
}

const MAPS = {
  forest: {
    name: 'Forest',
    desc: 'Lush canopy · balanced lanes',
    difficulty: 'Easy',
    bg: ['#1a3a1a', '#2a5a2a'],
    grass: [['#2f6a3a', '#3f7a4a', '#4f8a5a'], ['#2a5a32', '#3a6a42', '#4a7a52']],
    path: ['#6a5a3a', '#7a6a4a', '#8a7a5a', '#9a8a6a'],
    outline: '#5a4a2a88',
    ambient: 'leaves',
    paths: [
      [{x:0,y:2},{x:1,y:2},{x:2,y:2},{x:3,y:2},{x:4,y:2},{x:5,y:2},{x:6,y:2},{x:7,y:2},{x:8,y:2},{x:9,y:2},{x:10,y:2},{x:11,y:2},{x:12,y:2},{x:13,y:2},{x:13,y:3},{x:13,y:4},{x:14,y:4},{x:15,y:4},{x:16,y:4},{x:17,y:4},{x:18,y:4},{x:19,y:4},{x:20,y:4},{x:21,y:4},{x:22,y:4},{x:23,y:4},{x:24,y:4},{x:25,y:4},{x:26,y:4},{x:27,y:4},{x:28,y:4},{x:29,y:4},{x:30,y:4}],
      [{x:0,y:12},{x:1,y:12},{x:2,y:12},{x:3,y:12},{x:4,y:12},{x:5,y:12},{x:6,y:12},{x:7,y:12},{x:8,y:12},{x:9,y:12},{x:10,y:12},{x:11,y:12},{x:12,y:12},{x:13,y:12},{x:13,y:13},{x:13,y:14},{x:14,y:14},{x:15,y:14},{x:16,y:14},{x:17,y:14},{x:18,y:14},{x:19,y:14},{x:20,y:14},{x:21,y:14},{x:22,y:14},{x:23,y:14},{x:24,y:14},{x:25,y:14},{x:26,y:14},{x:27,y:14},{x:28,y:14},{x:29,y:14},{x:30,y:14}]
    ],
    features: ['trees', 'bushes']
  },
  desert: {
    name: 'Desert',
    desc: 'Open dunes · long sightlines',
    difficulty: 'Medium',
    bg: ['#d6b88a', '#c9a86a'],
    grass: [['#c9a86a', '#ddc08a', '#e8d0a0'], ['#b8985a', '#c9a86a', '#d9b87a']],
    path: ['#9a8060', '#aa9070', '#baa080', '#cab090'],
    outline: '#8a6a4a88',
    ambient: 'sand',
    paths: [
      [{x:0,y:3},{x:1,y:3},{x:2,y:3},{x:3,y:3},{x:4,y:3},{x:5,y:3},{x:6,y:3},{x:7,y:3},{x:8,y:3},{x:9,y:3},{x:10,y:3},{x:11,y:3},{x:12,y:3},{x:12,y:4},{x:12,y:5},{x:13,y:5},{x:14,y:5},{x:15,y:5},{x:16,y:5},{x:17,y:5},{x:18,y:5},{x:19,y:5},{x:20,y:5},{x:21,y:5},{x:22,y:5},{x:23,y:5},{x:24,y:5},{x:25,y:5},{x:26,y:5},{x:27,y:5},{x:28,y:5},{x:29,y:5},{x:30,y:5}],
      [{x:0,y:12},{x:1,y:12},{x:2,y:12},{x:3,y:12},{x:4,y:12},{x:5,y:12},{x:6,y:12},{x:7,y:12},{x:8,y:12},{x:9,y:12},{x:10,y:12},{x:11,y:12},{x:12,y:12},{x:13,y:12},{x:14,y:12},{x:15,y:12},{x:16,y:12},{x:17,y:12},{x:18,y:12},{x:19,y:12},{x:20,y:12},{x:21,y:12},{x:22,y:12},{x:23,y:12},{x:24,y:12},{x:25,y:12},{x:26,y:12},{x:27,y:12},{x:28,y:12},{x:29,y:12},{x:30,y:12}]
    ],
    features: ['cacti', 'rocks']
  },
  arctic: {
    name: 'Arctic',
    desc: 'Frozen tundra · tight turns',
    difficulty: 'Hard',
    bg: ['#a0c8d8', '#8ab8c8'],
    grass: [['#7ab0c0', '#8ac0d0', '#9ad0e0'], ['#6a9aaa', '#7ab0c0', '#8ac0d0']],
    path: ['#90b0c8', '#a0c0d8', '#b0d0e8', '#c0e0f0'],
    outline: '#6a8a9a88',
    ambient: 'snow',
    paths: [
      [{x:0,y:2},{x:1,y:2},{x:2,y:2},{x:3,y:2},{x:4,y:2},{x:5,y:2},{x:5,y:3},{x:5,y:4},{x:6,y:4},{x:7,y:4},{x:8,y:4},{x:9,y:4},{x:10,y:4},{x:11,y:4},{x:12,y:4},{x:13,y:4},{x:14,y:4},{x:15,y:4},{x:16,y:4},{x:17,y:4},{x:18,y:4},{x:19,y:4},{x:20,y:4},{x:21,y:4},{x:22,y:4},{x:23,y:4},{x:24,y:4},{x:25,y:4},{x:26,y:4},{x:27,y:4},{x:28,y:4},{x:29,y:4},{x:30,y:4}],
      [{x:0,y:12},{x:1,y:12},{x:2,y:12},{x:3,y:12},{x:4,y:12},{x:5,y:12},{x:5,y:13},{x:5,y:14},{x:6,y:14},{x:7,y:14},{x:8,y:14},{x:9,y:14},{x:10,y:14},{x:11,y:14},{x:12,y:14},{x:13,y:14},{x:14,y:14},{x:15,y:14},{x:16,y:14},{x:17,y:14},{x:18,y:14},{x:19,y:14},{x:20,y:14},{x:21,y:14},{x:22,y:14},{x:23,y:14},{x:24,y:14},{x:25,y:14},{x:26,y:14},{x:27,y:14},{x:28,y:14},{x:29,y:14},{x:30,y:14}]
    ],
    features: ['pines', 'ice']
  },
  volcano: {
    name: 'Volcano',
    desc: 'Molten rock · relentless heat',
    difficulty: 'Extreme',
    bg: ['#2a0a0a', '#3a0a0a'],
    grass: [['#5a1a1a', '#6a2a2a', '#7a3a3a'], ['#4a0a0a', '#5a1a1a', '#6a2a2a']],
    path: ['#5a3a2a', '#6a4a3a', '#7a5a4a', '#8a6a5a'],
    outline: '#5a2a1a88',
    ambient: 'embers',
    paths: [
      [{x:0,y:2},{x:1,y:2},{x:2,y:2},{x:3,y:2},{x:4,y:2},{x:5,y:2},{x:6,y:2},{x:7,y:2},{x:8,y:2},{x:9,y:2},{x:10,y:2},{x:11,y:2},{x:12,y:2},{x:13,y:2},{x:14,y:2},{x:15,y:2},{x:16,y:2},{x:17,y:2},{x:18,y:2},{x:19,y:2},{x:20,y:2},{x:21,y:2},{x:22,y:2},{x:23,y:2},{x:24,y:2},{x:25,y:2},{x:26,y:2},{x:27,y:2},{x:28,y:2},{x:29,y:2},{x:30,y:2}],
      [{x:0,y:12},{x:1,y:12},{x:2,y:12},{x:3,y:12},{x:4,y:12},{x:5,y:12},{x:6,y:12},{x:7,y:12},{x:8,y:12},{x:9,y:12},{x:10,y:12},{x:11,y:12},{x:12,y:12},{x:13,y:12},{x:14,y:12},{x:15,y:12},{x:16,y:12},{x:17,y:12},{x:18,y:12},{x:19,y:12},{x:20,y:12},{x:21,y:12},{x:22,y:12},{x:23,y:12},{x:24,y:12},{x:25,y:12},{x:26,y:12},{x:27,y:12},{x:28,y:12},{x:29,y:12},{x:30,y:12}]
    ],
    features: ['lava', 'rocks']
  }
};

const REGION_CONTENT = {
  forest: {
    towers: ['basic', 'sniper', 'frost'],
    labels: { basic:'Oak Ranger', sniper:'Treetop Scout', frost:'Fae Winterbower' },
    enemyNames: { normal:'Moss Goblin', runner:'Sprig Hare', tank:'Bark Brute', healer:'Leaf Shaman', boss:'Ancient Treant', flyer:'Grove Wisp', bomb:'Spore Crawler', shielded:'Bark Guard' },
    enemyColors: { normal:'#86a95b', runner:'#c6a15a', tank:'#6f7d55', healer:'#75b89a', boss:'#5d7542', flyer:'#9cc9a1', bomb:'#b8a24d', shielded:'#788b63' },
    accent:'#8fbf73'
  },
  desert: {
    towers: ['basic', 'sniper', 'bomb'],
    labels: { basic:'Sandcarver', sniper:'Dune Marksman', bomb:'Mud Mortar' },
    enemyNames: { normal:'Sand Raider', runner:'Dune Jackal', tank:'Stoneback', healer:'Desert Mystic', boss:'Colossus Beetle', flyer:'Sun Moth', bomb:'Burrower', shielded:'Oasis Guard' },
    enemyColors: { normal:'#b68a52', runner:'#d1a45e', tank:'#9a7650', healer:'#4ba0a0', boss:'#7a4e32', flyer:'#d8c57a', bomb:'#e48b42', shielded:'#9f9270' },
    accent:'#dfbd78'
  },
  arctic: {
    towers: ['sniper', 'frost', 'tesla'],
    labels: { sniper:'Glacier Rifle', frost:'Ice Hexer', tesla:'Aurora Coil' },
    enemyNames: { normal:'Ice Walker', runner:'Snow Lynx', tank:'Tundra Yeti', healer:'Rime Seer', boss:'Ancient Frost Giant', flyer:'Wind Raven', bomb:'Avalanche Mine', shielded:'Polar Knight' },
    enemyColors: { normal:'#93b9c9', runner:'#d5edf2', tank:'#769aa8', healer:'#74d2c6', boss:'#50778b', flyer:'#b5a1d1', bomb:'#d8c78a', shielded:'#a3c2cf' },
    accent:'#a9d9eb'
  },
  volcano: {
    towers: ['bomb', 'flame', 'tesla'],
    labels: { bomb:'Obsidian Mortar', flame:'Forge Thrower', tesla:'Lava Coil' },
    enemyNames: { normal:'Ash Imp', runner:'Cinder Raptor', tank:'Basalt Golem', healer:'Ember Witch', boss:'Volcano Titan', flyer:'Smoke Drake', bomb:'Magma Skitter', shielded:'Black Iron Guard' },
    enemyColors: { normal:'#9f5a40', runner:'#d75c32', tank:'#4d4843', healer:'#d86f48', boss:'#762b25', flyer:'#8b5a70', bomb:'#ff7a24', shielded:'#7e6860' },
    accent:'#ff914d'
  }
};

let currentMapData = null;
let path1 = [], path2 = [];
let pathTiles1 = [], pathTiles2 = [];

function buildMapPaths() {
  const md = MAPS[game.currentMap];
  pathTiles1 = md.paths[0];
  pathTiles2 = md.paths[1];
  path1 = pathTiles1.map(t => ({x:t.x*TILE+TILE/2, y:t.y*TILE+TILE/2}));
  path2 = pathTiles2.map(t => ({x:t.x*TILE+TILE/2, y:t.y*TILE+TILE/2}));
  currentMapData = md;
}

const DIFFICULTY = {
  easy:   { towerCostMult: 0.75, enemyHpMult: 0.7, enemySpeedMult: 0.85, spawnRateMult: 0.75, startMoney: 150, bombWave: 30, health: 25 },
  normal: { towerCostMult: 1.0,  enemyHpMult: 1.0, enemySpeedMult: 1.0,  spawnRateMult: 1.0,  startMoney: 100, bombWave: 20, health: 20 },
  hard:   { towerCostMult: 1.3,  enemyHpMult: 1.5, enemySpeedMult: 1.2,  spawnRateMult: 1.3,  startMoney: 75,  bombWave: 1,  health: 15 }
};

const game = {
  wave:1, money:100, health:20, maxHealth:20, enemies:[], towers:[], projectiles:[], particles:[],
  placing:null, selectedTower:null, toSpawn:0, spawnTimer:0, waveInProgress:false,
  paused:false, autoNext:false, spawnInterval:1.0, totalWaves:50,
  gameOver:false, victory:false, placingPos:{x:0,y:0},
  enemiesDefeated:0, totalMoneyEarned:0, currentMap:'forest',
  difficulty:'normal', speed:1,
  shake:0, shakeX:0, shakeY:0,
  combo:0, comboTimer:0, comboMultiplier:1,
  ambientParticles: []
};

let tileMap = [];
function initTileMap() {
  buildMapPaths();
  tileMap = Array.from({length:ROWS}, (_,y) => Array.from({length:COLS}, (_,x) => ({type:'grass', walkable:true, decoration:null, grassVariant: (x+y)%4 })));
  [...pathTiles1, ...pathTiles2].forEach(t => { if(tileMap[t.y]?.[t.x]) tileMap[t.y][t.x] = {type:'path', walkable:false}; });
  spawnAmbientDecorations();
}

function spawnAmbientDecorations() {
  game.ambientParticles = [];
  const md = MAPS[game.currentMap];
  const count = 60;
  for(let i=0;i<count;i++){
    let x, y, tries = 0;
    do {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
      tries++;
    } while(tries < 10 && tileMap[Math.floor(y/TILE)]?.[Math.floor(x/TILE)]?.type === 'path');
    game.ambientParticles.push({
      x, y,
      type: md.ambient,
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.7,
      size: 2 + Math.random() * 3
    });
  }
}

initTileMap();

const TOWER_STATS = {
  basic: [
    { range:140, dmg:14, firerate:1.1, cost:30, color:'#b0c4de' },
    { range:160, dmg:24, firerate:1.25, cost:40, color:'#c0d4ee' },
    { range:180, dmg:38, firerate:1.4, cost:55, color:'#d0e4ff' }
  ],
  sniper: [
    { range:300, dmg:55, firerate:0.7, cost:70, color:'#8a9aaa' },
    { range:340, dmg:90, firerate:0.8, cost:85, color:'#9aaaba' },
    { range:380, dmg:150, firerate:0.95, cost:110, color:'#aabbcc' }
  ],
  frost: [
    { range:160, dmg:10, firerate:1.3, slow:0.45, cost:70, color:'#b0e8f0' },
    { range:185, dmg:16, firerate:1.45, slow:0.55, cost:85, color:'#c0f0ff' },
    { range:210, dmg:26, firerate:1.6, slow:0.65, cost:105, color:'#d0f8ff' }
  ],
  bomb: [
    { range:130, dmg:32, firerate:1.0, aoe:78, cost:125, color:'#ffd966' },
    { range:150, dmg:52, firerate:1.1, aoe:95, cost:145, color:'#ffe97a' },
    { range:175, dmg:82, firerate:1.25, aoe:115, cost:175, color:'#fff08a' }
  ],
  flame: [
    { range:135, dmg:12, firerate:1.5, dot:7, dotDuration:3.0, cost:160, color:'#ff6a3a' },
    { range:155, dmg:20, firerate:1.65, dot:12, dotDuration:3.5, cost:185, color:'#ff7a4a' },
    { range:175, dmg:32, firerate:1.8, dot:20, dotDuration:4.0, cost:215, color:'#ff8a5a' }
  ],
  tesla: [
    { range:145, dmg:14, firerate:1.9, chain:4, chainRange:85, cost:200, color:'#b080d0' },
    { range:165, dmg:24, firerate:2.1, chain:5, chainRange:100, cost:225, color:'#c090e0' },
    { range:185, dmg:38, firerate:2.3, chain:6, chainRange:115, cost:265, color:'#d0a0f0' }
  ]
};

function getTowerCost(type) {
  const base = TOWER_STATS[type][0].cost;
  return Math.round(base * DIFFICULTY[game.difficulty].towerCostMult);
}

class Enemy {
  constructor(type, pathIdx=0) {
    const base = {
      normal:{hp:45,speed:80,gold:5,color:'#c99a6a',size:16},
      runner:{hp:35,speed:150,gold:8,color:'#e05a5a',size:13},
      tank:{hp:130,speed:50,gold:12,color:'#5a7a7a',size:18},
      healer:{hp:65,speed:55,gold:15,color:'#6ad06a',size:16,heal:10,healRange:90},
      boss:{hp:600,speed:85,gold:40,color:'#c04a4a',size:20},
      flyer:{hp:60,speed:175,gold:20,color:'#c090e0',size:13,airborne:true},
      bomb:{hp:30,speed:380,gold:25,color:'#ff8800',size:18,bomb:true},
      shielded:{hp:100,speed:60,gold:18,color:'#a0a0d0',size:17,shield:0.5}
    };
    const st = {...base[type]};
    const w = game.wave;
    const diff = DIFFICULTY[game.difficulty];
    if(type==='normal'){ st.hp += w*2; st.gold += Math.floor(w/3); }
    else if(type==='runner'){ st.hp += w*1.5; st.gold += Math.floor(w/3); }
    else if(type==='tank'){ st.hp += w*6; st.gold += Math.floor(w/2); }
    else if(type==='healer'){ st.hp += w*1.5; st.gold += Math.floor(w/2); st.heal += Math.floor(w/5); }
    else if(type==='boss'){ st.hp += w*25; st.gold += w*2; }
    else if(type==='flyer'){ st.hp += w*1.8; st.gold += Math.floor(w/2); }
    else if(type==='bomb'){ st.hp += w*2; st.gold += Math.floor(w/2); }
    else if(type==='shielded'){ st.hp += w*3; st.gold += Math.floor(w/2); }
    st.hp = Math.round(st.hp * diff.enemyHpMult);
    st.speed = Math.round(st.speed * diff.enemySpeedMult);
    st.gold = Math.round(st.gold * (game.difficulty==='easy'?0.8:game.difficulty==='hard'?1.3:1));
    const regional = REGION_CONTENT[game.currentMap];
    if(regional?.enemyColors[type]) st.color = regional.enemyColors[type];
    this.type=type; this.pathIndex=pathIdx;
    const p = pathIdx===0 ? path1 : path2;
    this.x=p[0].x; this.y=p[0].y;
    this.hp=st.hp; this.maxHp=st.hp; this.baseSpeed=st.speed; this.speed=st.speed;
    this.index=0; this.dead=false; this.reachedEnd=false; this.gold=st.gold;
    this.color=st.color; this.size=st.size; this.healAmount=st.heal||0; this.healRange=st.healRange||0;
    this.airborne=st.airborne||false; this.slowEffects=[]; this.animation=0; this.rotation=0;
    this.bomb=st.bomb||false; this.exploded=false; this.shield=st.shield||0;
    this.path=p; this._dots=[]; this.hitFlash=0; this.legPhase=Math.random()*Math.PI*2;
  }
  update(dt) {
    if(this.dead) return;
    this.animation += dt;
    this.legPhase += dt * (this.speed / 30);
    if(this.hitFlash>0) this.hitFlash -= dt;
    if(this.type==='healer') this.healNearby();
    let mult=1;
    for(let i=this.slowEffects.length-1;i>=0;i--){ const s=this.slowEffects[i]; s.time-=dt; if(s.time<=0) this.slowEffects.splice(i,1); else mult*=(1-s.mult); }
    this.speed = this.baseSpeed * mult;
    if(this.bomb && !this.exploded) {
      let nearestTower = null, nearestDist = Infinity;
      for(const t of game.towers) {
        const d = Math.hypot(t.x-this.x, t.y-this.y);
        if(d < nearestDist) { nearestDist = d; nearestTower = t; }
      }
      if(nearestTower && nearestDist < 40) { this.explode(); return; }
    }
    const next = this.path[this.index+1];
    if(!next){ this.reachedEnd=true; this.dead=true; game.health = Math.max(0, game.health - (this.type==='boss'?5:1)); spawnParticles(this.x,this.y,'#ff7b7b',18); addShake(3); return; }
    const dx=next.x-this.x, dy=next.y-this.y, dist=Math.hypot(dx,dy);
    this.rotation=Math.atan2(dy,dx);
    if(dist<4){ this.index++; return; }
    this.x += (dx/dist)*this.speed*dt; this.y += (dy/dist)*this.speed*dt;
    if(this.hp<=0){ this.kill(); }
    for(let i=this._dots.length-1;i>=0;i--){ const d=this._dots[i]; d.tickTimer-=dt; d.time-=dt; if(d.tickTimer<=0){ this.damage(d.amt, false); d.tickTimer=d.tickInterval; spawnParticles(this.x,this.y-8,'#ff8f66',3); } if(d.time<=0) this._dots.splice(i,1); }
  }
  damage(amt, showNum=true) {
    let actual = amt;
    if(this.shield>0) actual *= (1-this.shield);
    this.hp -= actual;
    this.hitFlash = 0.1;
    if(showNum && settings.damageNumbers) showDamageNumber(this.x, this.y-18, actual);
    if(this.hp<=0 && !this.dead) this.kill();
    return actual;
  }
  kill() {
    if(this.dead) return;
    this.dead=true; spawnParticles(this.x,this.y,'#ffef9e',20);
    game.money += this.gold; game.totalMoneyEarned += this.gold; game.enemiesDefeated++;
    game.combo++; game.comboTimer = 2.0;
    game.comboMultiplier = 1 + Math.min(game.combo * 0.02, 0.5);
  }
  explode() {
    if(this.exploded) return;
    this.exploded = true;
    this.dead = true;
    const blastRadius = 5 * TILE / 2;
    spawnParticles(this.x, this.y, '#ff6600', 50);
    spawnParticles(this.x, this.y, '#ffaa00', 30);
    spawnParticles(this.x, this.y, '#ff4400', 20);
    addShake(8);
    for(let i=game.towers.length-1; i>=0; i--) {
      const t = game.towers[i];
      if(Math.hypot(t.x-this.x, t.y-this.y) < blastRadius) {
        spawnParticles(t.x, t.y, '#ff4444', 22);
        const tx = Math.floor(t.x/TILE), ty = Math.floor(t.y/TILE);
        if(tileMap[ty]?.[tx]) tileMap[ty][tx] = {type:'grass', walkable:true, grassVariant:(tx+ty)%4};
        game.towers.splice(i,1);
      }
    }
    for(let i=game.enemies.length-1; i>=0; i--) {
      const e = game.enemies[i];
      if(e === this || e.dead) continue;
      if(Math.hypot(e.x-this.x, e.y-this.y) < blastRadius) {
        e.damage(150);
      }
    }
    game.projectiles = game.projectiles.filter(p => Math.hypot(p.x-this.x, p.y-this.y) > blastRadius);
    if(game.selectedTower && !game.towers.includes(game.selectedTower)) {
      game.selectedTower = null;
      updateTowerActionPanel();
    }
  }
  healNearby(){
    for(const e of game.enemies){
      if(e===this || e.dead) continue;
      if(Math.hypot(e.x-this.x, e.y-this.y) < this.healRange){ e.hp = Math.min(e.maxHp, e.hp + this.healAmount*0.05); if(Math.random()<0.3) spawnParticles(e.x,e.y-8,'#a6f7c5',2); }
    }
  }
  progressScore(){ const n=this.path[this.index+1]||this.path[this.path.length-1]; return this.index*10000 - Math.hypot(n.x-this.x, n.y-this.y); }

  draw(){
    const flash = this.hitFlash > 0 && Math.floor(this.hitFlash*20)%2===0;
    ctx.save();
    ctx.translate(this.x, this.y);
    if(!this.airborne) {
      ctx.beginPath();
      ctx.ellipse(2, 4, this.size*0.9, this.size*0.5, 0, 0, Math.PI*2);
      ctx.fillStyle = '#00000055';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(4, 12, this.size*0.6, this.size*0.3, 0, 0, Math.PI*2);
      ctx.fillStyle = '#00000033';
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    if(settings.glow) {
      if(this.type === 'boss') { ctx.shadowColor = '#ff4444aa'; ctx.shadowBlur = 30; }
      else if(this.type === 'bomb') { ctx.shadowColor = '#ff8800aa'; ctx.shadowBlur = 24; }
      else if(this.type === 'healer') { ctx.shadowColor = '#6ad06aaa'; ctx.shadowBlur = 20; }
      else if(this.type === 'flyer') { ctx.shadowColor = '#c090e0aa'; ctx.shadowBlur = 18; }
      else if(this.type === 'shielded') { ctx.shadowColor = '#a0a0ffaa'; ctx.shadowBlur = 20; }
    }
    const baseColor = flash ? '#ffffff' : this.color;
    const s = this.size;
    const lp = this.legPhase;

    if(this.type==='runner'){
      const legSwing = Math.sin(lp*3)*s*0.35;
      ctx.strokeStyle = flash ? '#ffffff' : '#a03a3a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-s*0.2, 0); ctx.lineTo(-s*0.6, legSwing); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s*0.2, 0); ctx.lineTo(s*0.6, -legSwing); ctx.stroke();
      const grd = ctx.createLinearGradient(-s, -s, s, s);
      grd.addColorStop(0, flash?'#ffffff':'#ff7a7a');
      grd.addColorStop(1, flash?'#ffffff':'#c03030');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.moveTo(s, 0);
      ctx.quadraticCurveTo(s*0.4, -s*0.9, -s*0.8, -s*0.5);
      ctx.quadraticCurveTo(-s*1.1, 0, -s*0.8, s*0.5);
      ctx.quadraticCurveTo(s*0.4, s*0.9, s, 0);
      ctx.fill();
      ctx.fillStyle = flash?'#ffffff':'#ff4500';
      ctx.beginPath(); ctx.ellipse(-s*0.1, 0, s*0.45, s*0.25, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s*0.35, -s*0.2, 3, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(s*0.42, -s*0.2, 1.5, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffaa00'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-s*0.3, -s*0.4); ctx.lineTo(-s*0.9, -s*0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s*0.3, s*0.4); ctx.lineTo(-s*0.9, s*0.7); ctx.stroke();
    }
    else if(this.type==='tank'){
      const grd = ctx.createLinearGradient(0, -s, 0, s);
      grd.addColorStop(0, flash?'#ffffff':'#6a8a8a');
      grd.addColorStop(0.5, flash?'#ffffff':'#4a5a5a');
      grd.addColorStop(1, flash?'#ffffff':'#2a3a3a');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.roundRect(-s*1.1, -s*0.8, s*2.2, s*1.6, 5);
      ctx.fill();
      const turretGrd = ctx.createLinearGradient(-s*0.7, -s*0.6, s*0.7, -s*0.2);
      turretGrd.addColorStop(0, flash?'#ffffff':'#7a8a8a');
      turretGrd.addColorStop(1, flash?'#ffffff':'#3a4a4a');
      ctx.fillStyle = turretGrd;
      ctx.beginPath();
      ctx.ellipse(0, -s*0.6, s*0.7, s*0.45, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = flash?'#ffffff':'#1a2a2a';
      ctx.beginPath();
      ctx.roundRect(-s*0.15, -s*1.3, s*0.3, s*0.7, 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath(); ctx.roundRect(-s*1.1, s*0.5, s*2.2, s*0.35, 3); ctx.fill();
      ctx.fillStyle = '#8a8a8a';
      for(let i=-1;i<=1;i+=2) { ctx.beginPath(); ctx.arc(i*s*0.55, s*0.65, 3, 0, Math.PI*2); ctx.fill(); }
      ctx.strokeStyle = '#2a3a3a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-s*0.7, -s*0.4); ctx.lineTo(-s*0.5, s*0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s*0.7, -s*0.4); ctx.lineTo(s*0.5, s*0.3); ctx.stroke();
    }
    else if(this.type==='healer'){
      const pulse = 1 + Math.sin(this.animation*5)*0.08;
      ctx.save();
      ctx.scale(pulse, pulse);
      const grd = ctx.createRadialGradient(0, -s*0.2, s*0.1, 0, 0, s*1.1);
      grd.addColorStop(0, flash?'#ffffff':'#a6f7c5');
      grd.addColorStop(1, flash?'#ffffff':'#3a8a5a');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.ellipse(0, 0, s*0.9, s*1.1, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = flash?'#ffffff':'#ffffff';
      ctx.beginPath();
      ctx.roundRect(-s*0.2, -s*0.85, s*0.4, s*1.7, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-s*0.75, -s*0.25, s*1.5, s*0.5, 3);
      ctx.fill();
      ctx.strokeStyle = '#a6f7c5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, s+5, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#a6f7c5';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    else if(this.type==='boss'){
      const auraR = s + 6 + Math.sin(this.animation*3)*2;
      const aura = ctx.createRadialGradient(0,0,s*0.5,0,0,auraR+15);
      aura.addColorStop(0, '#ff444400');
      aura.addColorStop(0.6, '#ff444433');
      aura.addColorStop(1, '#ff444400');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0,0,auraR+15,0,Math.PI*2); ctx.fill();
      const grd = ctx.createRadialGradient(-s*0.3, -s*0.4, s*0.2, 0, 0, s+6);
      grd.addColorStop(0, flash?'#ffffff':'#e06a6a');
      grd.addColorStop(1, flash?'#ffffff':'#8a2a2a');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(0, 0, s+6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffd700';
      ctx.beginPath(); ctx.arc(-s*0.5, -s*0.5, s*0.35, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.5, -s*0.5, s*0.35, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#6a1a1a';
      ctx.beginPath();
      ctx.moveTo(-s*0.9, -s*0.9);
      ctx.lineTo(-s*1.6, -s*2.2);
      ctx.lineTo(-s*0.4, -s*1.0);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s*0.9, -s*0.9);
      ctx.lineTo(s*1.6, -s*2.2);
      ctx.lineTo(s*0.4, -s*1.0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff0000';
      ctx.beginPath(); ctx.arc(-s*0.4, -s*0.3, 4.5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.4, -s*0.3, 4.5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-s*0.35, -s*0.35, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.45, -s*0.35, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, s+10, 0, Math.PI*2); ctx.stroke();
    }
    else if(this.type==='flyer'){
      const wy = Math.sin(this.animation*10)*4;
      const grd = ctx.createLinearGradient(0, -s, 0, s);
      grd.addColorStop(0, flash?'#ffffff':'#dda0dd');
      grd.addColorStop(1, flash?'#ffffff':'#8050a0');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.ellipse(0, 0, s*0.8, s, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = flash?'#ffffff':'#dda0dd';
      ctx.beginPath();
      ctx.ellipse(-s*0.8, wy-2, s*0.9, s*0.3, -0.3, 0, Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s*0.8, wy-2, s*0.9, s*0.3, 0.3, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#ffffff44';
      ctx.beginPath();
      ctx.ellipse(-s*1.2, wy-4, s*0.4, s*0.15, -0.3, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-s*0.25, -s*0.3, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.25, -s*0.3, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(-s*0.25, -s*0.3, 1.1, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.25, -s*0.3, 1.1, 0, Math.PI*2); ctx.fill();
    }
    else if(this.type==='bomb'){
      const grd = ctx.createRadialGradient(-s*0.3, -s*0.3, s*0.1, 0, 0, s);
      grd.addColorStop(0, flash?'#ffffff':'#ffcc44');
      grd.addColorStop(0.6, flash?'#ffffff':'#ff6600');
      grd.addColorStop(1, flash?'#ffffff':'#aa2200');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ff2200';
      ctx.beginPath(); ctx.arc(0, 0, s*0.45, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffcc00';
      for(let i=0;i<8;i++){
        const a = i*Math.PI/4 + this.animation*8;
        ctx.beginPath();
        ctx.arc(Math.cos(a)*s*0.85, Math.sin(a)*s*0.85, 2.5, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.strokeStyle = '#ffcc00'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, s*0.7, 0, Math.PI*2); ctx.stroke();
    }
    else if(this.type==='shielded'){
      const grd = ctx.createRadialGradient(-s*0.3, -s*0.3, s*0.2, 0, 0, s);
      grd.addColorStop(0, flash?'#ffffff':'#c0c0e8');
      grd.addColorStop(1, flash?'#ffffff':'#6060a0');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.ellipse(0, 0, s*0.9, s, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#a0a0ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, s+4, 0, Math.PI*2); ctx.stroke();
      ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, s+4, -0.5, 0.5); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-s*0.25, -s*0.25, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.25, -s*0.25, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(-s*0.25, -s*0.25, 1.1, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.25, -s*0.25, 1.1, 0, Math.PI*2); ctx.fill();
    }
    else {
      const legSwing = Math.sin(lp*3)*s*0.3;
      ctx.strokeStyle = flash?'#ffffff':'#8a6a4a';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-s*0.2, s*0.5); ctx.lineTo(-s*0.3, s*0.8+legSwing); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s*0.2, s*0.5); ctx.lineTo(s*0.3, s*0.8-legSwing); ctx.stroke();
      const grd = ctx.createRadialGradient(-s*0.3, -s*0.3, s*0.2, 0, 0, s);
      grd.addColorStop(0, flash?'#ffffff':'#e0b080');
      grd.addColorStop(1, flash?'#ffffff':'#a07040');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.ellipse(0, 0, s*0.9, s, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = flash?'#ffffff':'#a0522d';
      ctx.beginPath(); ctx.ellipse(0, s*0.1, s*0.5, s*0.55, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffffff33';
      ctx.beginPath(); ctx.arc(-s*0.3, -s*0.3, s*0.25, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-s*0.2, -s*0.25, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.2, -s*0.25, 2.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(-s*0.2, -s*0.25, 1.1, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(s*0.2, -s*0.25, 1.1, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();

    const bw=38, bh=6, by=this.y-this.size-14;
    ctx.fillStyle='#00000099'; ctx.fillRect(this.x-bw/2-2, by-2, bw+4, bh+4);
    const hp = this.hp/this.maxHp;
    const grad = ctx.createLinearGradient(this.x-bw/2, by, this.x+bw/2, by);
    if(hp>0.5) { grad.addColorStop(0,'#4caf50'); grad.addColorStop(1,'#8bc34a'); }
    else if(hp>0.25) { grad.addColorStop(0,'#ffb300'); grad.addColorStop(1,'#ffca28'); }
    else { grad.addColorStop(0,'#e53935'); grad.addColorStop(1,'#ef5350'); }
    ctx.fillStyle = grad;
    ctx.fillRect(this.x-bw/2, by, bw*hp, bh);
    ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 1; ctx.strokeRect(this.x-bw/2, by, bw, bh);
    if(this.type==='boss'){ ctx.fillStyle='#fff'; ctx.font='bold 13px Inter'; ctx.textAlign='center'; ctx.shadowColor='#000'; ctx.shadowBlur=8; ctx.fillText(`BOSS ${Math.ceil(this.hp)}`, this.x, by-8); ctx.shadowBlur=0; }
    if(this.type==='bomb'){ ctx.fillStyle='#ffaa00'; ctx.font='bold 12px Inter'; ctx.textAlign='center'; ctx.shadowColor='#000'; ctx.shadowBlur=8; ctx.fillText(`BOMB`, this.x, by-8); ctx.shadowBlur=0; }
  }
}

class Tower {
  constructor(x,y,type, level=0){ this.x=x; this.y=y; this.type=type; this.level=level; this.totalSpent=getTowerCost(type); this.applyStats(); this.cooldown=0; this.deleted=false; this.animation=0; this.lastShot=0; this.target=null; this.recoil=0; }
  applyStats(){ const s=TOWER_STATS[this.type][this.level]; this.range=s.range; this.dmg=s.dmg; this.firerate=s.firerate; this.slow=s.slow||0; this.aoe=s.aoe||0; this.dot=s.dot||0; this.dotDuration=s.dotDuration||0; this.chain=s.chain||0; this.chainRange=s.chainRange||0; this.color=s.color; }
  upgrade(){ if(this.level < 2){ this.level++; this.applyStats(); return true; } return false; }
  sellValue(){ return Math.floor(this.totalSpent * 0.6); }
  update(dt){
    this.animation+=dt; this.lastShot+=dt;
    if(this.recoil>0) this.recoil -= dt*8;
    if(this.cooldown>0){ this.cooldown-=dt; return; }
    let best=null, bestScore=-Infinity;
    for(const e of game.enemies){
      if(e.dead||e.reachedEnd) continue;
      const d=Math.hypot(e.x-this.x, e.y-this.y);
      if(d<=this.range){ const sc=e.progressScore(); if(sc>bestScore){ bestScore=sc; best=e; } }
    }
    this.target = best;
    if(!best) return;
    if(this.cooldown<=0){ game.projectiles.push(new Projectile(this,best)); this.cooldown=1/this.firerate; this.lastShot=0; this.recoil = 1; }
  }
  draw(){
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(this.x+3, this.y+6, 22, 11, 0, 0, Math.PI*2);
    ctx.fillStyle = '#00000055';
    ctx.fill();
    ctx.restore();

    ctx.save(); ctx.translate(this.x,this.y);

    const baseGrd = ctx.createRadialGradient(-6,-6,4, 0,0,24);
    baseGrd.addColorStop(0, '#8a7a6a');
    baseGrd.addColorStop(0.5, '#5a4a3a');
    baseGrd.addColorStop(1, '#2a1a0a');
    ctx.fillStyle = baseGrd;
    ctx.beginPath(); ctx.arc(0,0,22,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#b0a090'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0,0,22,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0,0,17,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0,0,12,0,Math.PI*2); ctx.stroke();

    const off = Math.sin(this.animation*4)*1.5;
    const time = this.animation;
    const recoilOff = this.recoil > 0 ? -this.recoil*4 : 0;

    if(this.type === 'basic') {
      const bodyGrd = ctx.createLinearGradient(-12,-30, 12,-10);
      bodyGrd.addColorStop(0, '#d0e4ff');
      bodyGrd.addColorStop(0.5, '#a0b8d4');
      bodyGrd.addColorStop(1, '#7088a4');
      ctx.fillStyle = bodyGrd;
      ctx.beginPath();
      ctx.moveTo(-12, -10);
      ctx.lineTo(-10, -32);
      ctx.quadraticCurveTo(0, -42, 10, -32);
      ctx.lineTo(12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff44';
      ctx.beginPath();
      ctx.moveTo(-8, -12);
      ctx.lineTo(-6, -30);
      ctx.quadraticCurveTo(0, -36, 2, -30);
      ctx.lineTo(2, -12);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.translate(recoilOff, 0);
      ctx.rotate(Math.sin(time*0.5)*0.3);
      const barrelGrd = ctx.createLinearGradient(0,-28, 18,-28);
      barrelGrd.addColorStop(0, '#6a7a8a');
      barrelGrd.addColorStop(1, '#2a3a4a');
      ctx.fillStyle = barrelGrd;
      ctx.fillRect(2, -28, 20, 8);
      ctx.fillStyle = '#9aaaba';
      ctx.beginPath(); ctx.arc(22, -24, 5, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffd966';
      ctx.beginPath(); ctx.arc(22, -24, 2.5, 0, Math.PI*2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#7a6a5a';
      ctx.beginPath(); ctx.arc(0, -36, 9, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#9a8a7a';
      ctx.beginPath(); ctx.arc(0, -36, 6, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#6a5a4a';
      ctx.beginPath(); ctx.arc(0, -36, 3, 0, Math.PI*2); ctx.fill();
    }
    else if(this.type === 'sniper') {
      const pillarGrd = ctx.createLinearGradient(-8,-50, 8,-16);
      pillarGrd.addColorStop(0, '#d0e0f0');
      pillarGrd.addColorStop(0.5, '#8a9aaa');
      pillarGrd.addColorStop(1, '#4a5a6a');
      ctx.fillStyle = pillarGrd;
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(-6, -46);
      ctx.quadraticCurveTo(0, -54, 6, -46);
      ctx.lineTo(8, -16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff33';
      ctx.fillRect(-4, -44, 3, 26);
      ctx.strokeStyle = '#4a5a6a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-6, -32); ctx.lineTo(6, -32); ctx.stroke();
      ctx.fillStyle = '#2a3a4a';
      ctx.beginPath(); ctx.arc(0, -42, 7, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#1a1a2a';
      ctx.beginPath(); ctx.arc(0, -42, 4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ff4444';
      ctx.beginPath(); ctx.arc(0, -42, 1.8, 0, Math.PI*2); ctx.fill();
      ctx.save();
      ctx.translate(recoilOff*1.5, 0);
      ctx.rotate(Math.sin(time*0.4)*0.2);
      const barrelGrd2 = ctx.createLinearGradient(2,-40, 32,-40);
      barrelGrd2.addColorStop(0, '#4a5a6a');
      barrelGrd2.addColorStop(1, '#1a2a3a');
      ctx.fillStyle = barrelGrd2;
      ctx.fillRect(2, -42, 32, 6);
      ctx.fillStyle = '#7a8a9a';
      ctx.beginPath(); ctx.arc(34, -39, 4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffd966';
      ctx.beginPath(); ctx.arc(34, -39, 2, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    else if(this.type === 'frost') {
      const crystalGrd = ctx.createLinearGradient(-10,-42, 10,-10);
      crystalGrd.addColorStop(0, '#f0faff');
      crystalGrd.addColorStop(0.5, '#b0e8f0');
      crystalGrd.addColorStop(1, '#70b8c8');
      ctx.fillStyle = crystalGrd;
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(12, -24);
      ctx.lineTo(8, -10);
      ctx.lineTo(-8, -10);
      ctx.lineTo(-12, -24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff66';
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(6, -24);
      ctx.lineTo(0, -14);
      ctx.lineTo(-6, -24);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.rotate(time*0.8);
      for(let i=0;i<6;i++){
        const a = i*Math.PI/3;
        ctx.fillStyle = '#d0f0ff';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*14, Math.sin(a)*14-6);
        ctx.lineTo(Math.cos(a+0.5)*18, Math.sin(a+0.5)*14);
        ctx.lineTo(Math.cos(a)*14, Math.sin(a)*14+6);
        ctx.lineTo(Math.cos(a-0.5)*18, Math.sin(a-0.5)*14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if(settings.glow) { ctx.shadowColor = '#b0e8f0'; ctx.shadowBlur = 25; }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -24, 7, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff88';
      for(let i=0;i<4;i++){
        const a = time*3 + i*Math.PI/2;
        ctx.beginPath();
        ctx.arc(Math.cos(a)*18, -20+Math.sin(a)*10, 2.5, 0, Math.PI*2);
        ctx.fill();
      }
    }
    else if(this.type === 'bomb') {
      const bombGrd = ctx.createRadialGradient(-6,-30,4, 0,-24,20);
      bombGrd.addColorStop(0, '#fff0a0');
      bombGrd.addColorStop(0.5, '#ffd966');
      bombGrd.addColorStop(1, '#aa8800');
      ctx.fillStyle = bombGrd;
      ctx.beginPath(); ctx.arc(0, -24, 20, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -24, 15, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#a08a5a';
      for(let i=0;i<8;i++){
        const a = i*Math.PI/4;
        ctx.beginPath(); ctx.arc(Math.cos(a)*15, -24+Math.sin(a)*15, 2, 0, Math.PI*2); ctx.fill();
      }
      ctx.save();
      ctx.translate(recoilOff, 0);
      ctx.rotate(Math.sin(time*0.6)*0.15);
      const mortarGrd = ctx.createLinearGradient(0,-40, 24,-40);
      mortarGrd.addColorStop(0, '#7a6a5a');
      mortarGrd.addColorStop(1, '#3a2a1a');
      ctx.fillStyle = mortarGrd;
      ctx.beginPath();
      ctx.moveTo(4, -38);
      ctx.lineTo(22, -36);
      ctx.lineTo(24, -28);
      ctx.lineTo(4, -30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a3a2a';
      ctx.beginPath(); ctx.arc(24, -32, 5, 0, Math.PI*2); ctx.fill();
      if(this.lastShot < 0.15){
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath(); ctx.arc(25, -33, 7, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#ffdd66';
        ctx.beginPath(); ctx.arc(25, -33, 3.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.quadraticCurveTo(10, -56, 14, -50);
      ctx.stroke();
      if(Math.random() < 0.5){
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath(); ctx.arc(14 + Math.random()*5, -50 + Math.random()*5, 2.5, 0, Math.PI*2); ctx.fill();
      }
    }
    else if(this.type === 'flame') {
      const flameGrd = ctx.createLinearGradient(-16,-32, 16,-6);
      flameGrd.addColorStop(0, '#ff9a6a');
      flameGrd.addColorStop(0.5, '#e05a2a');
      flameGrd.addColorStop(1, '#902a0a');
      ctx.fillStyle = flameGrd;
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(-12, -32);
      ctx.quadraticCurveTo(0, -42, 12, -32);
      ctx.lineTo(16, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a1a0a';
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(-6, -24);
      ctx.quadraticCurveTo(0, -28, 6, -24);
      ctx.lineTo(8, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath(); ctx.ellipse(0, -18, 6, 5 + Math.sin(time*6)*2, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -18, 2.5, 2.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#5a3a2a';
      ctx.fillRect(-5, -38, 10, 8);
      if(settings.particles) {
        ctx.fillStyle = '#88888866';
        for(let i=0;i<3;i++){
          const smokeY = -42 - i*8 - (time*20 % 24);
          ctx.beginPath(); ctx.arc(Math.sin(time*2+i)*6, smokeY, 4+i, 0, Math.PI*2); ctx.fill();
        }
      }
    }
    else if(this.type === 'tesla') {
      const teslaGrd = ctx.createLinearGradient(-10,-42, 10,-10);
      teslaGrd.addColorStop(0, '#e0b0ff');
      teslaGrd.addColorStop(0.5, '#b080d0');
      teslaGrd.addColorStop(1, '#7040a0');
      ctx.fillStyle = teslaGrd;
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(-8, -38);
      ctx.quadraticCurveTo(0, -48, 8, -38);
      ctx.lineTo(10, -10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e0c0ff'; ctx.lineWidth = 2.5;
      for(let i=0;i<5;i++){
        const y = -16 - i*6;
        ctx.beginPath();
        ctx.ellipse(0, y, 12 - i*0.8, 4, 0, 0, Math.PI*2);
        ctx.stroke();
      }
      const orbGrd = ctx.createRadialGradient(-2,-40,2, 0,-40,12);
      orbGrd.addColorStop(0, '#ffffff');
      orbGrd.addColorStop(0.5, '#d0a0f0');
      orbGrd.addColorStop(1, '#7040a0');
      ctx.fillStyle = orbGrd;
      ctx.beginPath(); ctx.arc(0, -40, 10, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#e0c0ff'; ctx.lineWidth = 1.5;
      for(let i=0;i<3;i++){
        const a = time*4 + i*2.1;
        const r1 = 12, r2 = 24;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*r1, -40+Math.sin(a)*r1);
        ctx.lineTo(Math.cos(a+0.5)*r2 + (Math.random()-0.5)*6, -40+Math.sin(a+0.5)*r2 + (Math.random()-0.5)*6);
        ctx.stroke();
      }
      if(settings.particles && Math.random() < 0.5){
        ctx.fillStyle = '#ffffff';
        const a = Math.random()*Math.PI*2;
        ctx.beginPath(); ctx.arc(Math.cos(a)*22, -40+Math.sin(a)*22, 2, 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    if(game.selectedTower===this){
      ctx.beginPath(); ctx.strokeStyle='#ffd966cc'; ctx.lineWidth=3;
      ctx.arc(this.x,this.y,this.range,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.strokeStyle='#ffd96644'; ctx.lineWidth=1;
      ctx.arc(this.x,this.y,this.range+4,0,Math.PI*2); ctx.stroke();
    }
    ctx.fillStyle='#ffd966'; ctx.font='bold 12px Inter'; ctx.textAlign='center';
    ctx.shadowColor='#000'; ctx.shadowBlur=6;
    ctx.fillText(`L${this.level+1}`, this.x, this.y+38);
    ctx.shadowBlur=0;
  }
}

class Projectile {
  constructor(tower,target){
    this.x=tower.x; this.y=tower.y; this.target=target; this.tower=tower;
    this.dmg=tower.dmg; this.slow=tower.slow; this.aoe=tower.aoe; this.dot=tower.dot; this.dotDuration=tower.dotDuration;
    this.chain=tower.chain; this.chainRange=tower.chainRange; this.speed=480; this.dead=false;
    this.color=this.aoe?'#ffd700':this.slow?'#87ceeb':this.dot?'#ff6a3a':this.chain?'#b080d0':'#ffffff';
    this.size=this.aoe?9:this.chain?7:6; this.trail=[];
  }
  update(dt){
    this.trail.push({x:this.x,y:this.y}); if(this.trail.length>6) this.trail.shift();
    if(this.target.dead||this.target.reachedEnd){ this.dead=true; return; }
    const dx=this.target.x-this.x, dy=this.target.y-this.y, dist=Math.hypot(dx,dy);
    if(dist<10){ this.hit(); this.dead=true; return; }
    this.x += (dx/dist)*this.speed*dt; this.y += (dy/dist)*this.speed*dt;
  }
  hit(){
    if(this.aoe>0){
      for(const e of game.enemies){ if(e.dead||e.reachedEnd) continue; if(Math.hypot(e.x-this.x, e.y-this.y)<this.aoe){ e.damage(this.dmg); if(this.dot) applyDot(e,this.dot,this.dotDuration); } }
      spawnParticles(this.x,this.y,'#ffd700',28);
      addShake(3);
    } else if(this.chain>0){
      let current=this.target, left=this.chain, chained=new Set([current]);
      while(left>0 && current){
        if(current && !current.dead&&!current.reachedEnd){ current.damage(this.dmg); if(left===this.chain) drawLightningFromTower(this.tower,current); }
        let next=null, close=Infinity;
        for(const e of game.enemies){ if(!chained.has(e)&&!e.dead&&!e.reachedEnd){ const d=current?Math.hypot(e.x-current.x,e.y-current.y):Infinity; if(d<this.chainRange && d<close){ close=d; next=e; } } }
        if(next){ if(current && next) drawLightning(current,next); chained.add(next); current=next; left--; } else break;
      }
      spawnParticles(this.x,this.y,'#b080d0',12);
    } else {
      if(this.target && !this.target.dead&&!this.target.reachedEnd){
        this.target.damage(this.dmg);
        if(this.slow>0) this.target.slowEffects.push({mult:this.slow, time:1.5});
        if(this.dot) applyDot(this.target,this.dot,this.dotDuration);
        spawnParticles(this.target.x,this.target.y,this.color,10);
      }
    }
  }
  draw(){
    for(let i=0;i<this.trail.length;i++){ const p=this.trail[i]; const alpha = i/this.trail.length*0.6; ctx.fillStyle=`rgba(255,255,255,${alpha})`; ctx.beginPath(); ctx.arc(p.x,p.y,this.size*(i/this.trail.length)*1.2,0,Math.PI*2); ctx.fill(); }
    if(settings.glow) { ctx.shadowColor=this.color; ctx.shadowBlur=18; }
    ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0;
    ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(this.x,this.y,this.size*0.4,0,Math.PI*2); ctx.fill();
  }
}

function applyDot(enemy, damageAmount, duration) {
  enemy._dots.push({
    amt: damageAmount,
    time: duration,
    tickInterval: 0.3,
    tickTimer: 0
  });
}

function drawLightningFromTower(tower, target) {
  if (!tower || !target) {
    return;
  }

  const points = [{ x: tower.x, y: tower.y }];

  for (let index = 1; index < 6; index += 1) {
    const progress = index / 6;

    points.push({
      x: tower.x + (target.x - tower.x) * progress +
        (Math.random() - 0.5) * 8,
      y: tower.y + (target.y - tower.y) * progress +
        (Math.random() - 0.5) * 8
    });
  }

  points.push({ x: target.x, y: target.y });

  ctx.strokeStyle = '#b080d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index].x, points[index].y);
  }

  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index].x, points[index].y);
  }

  ctx.stroke();
}

function drawLightning(startPoint, endPoint) {
  const points = [{ x: startPoint.x, y: startPoint.y }];

  for (let index = 1; index < 6; index += 1) {
    const progress = index / 6;

    points.push({
      x: startPoint.x + (endPoint.x - startPoint.x) * progress +
        (Math.random() - 0.5) * 10,
      y: startPoint.y + (endPoint.y - startPoint.y) * progress +
        (Math.random() - 0.5) * 10
    });
  }

  points.push({ x: endPoint.x, y: endPoint.y });

  ctx.strokeStyle = '#b080d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index].x, points[index].y);
  }

  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index].x, points[index].y);
  }

  ctx.stroke();
}

const damageNumbers = [];

function showDamageNumber(x, y, amount, color = null) {
  if (!settings.damageNumbers) {
    return;
  }

  const displayedAmount = Math.round(amount * 10) / 10;

  damageNumbers.push({
    x,
    y,
    value: displayedAmount,
    life: 1.2,
    velocity: {
      x: (Math.random() - 0.5) * 40,
      y: -60
    },
    color: color || (
      amount > 40
        ? '#ff6b6b'
        : amount > 20
          ? '#ffb347'
          : '#ffffff'
    )
  });
}

function updateDamageNumbers(deltaTime) {
  for (let index = damageNumbers.length - 1; index >= 0; index -= 1) {
    const number = damageNumbers[index];

    number.x += number.velocity.x * deltaTime;
    number.y += number.velocity.y * deltaTime;
    number.life -= deltaTime;
    number.velocity.y += 90 * deltaTime;

    if (number.life <= 0) {
      damageNumbers.splice(index, 1);
    }
  }
}

function drawDamageNumbers() {
  for (const number of damageNumbers) {
    ctx.save();
    ctx.globalAlpha = number.life;
    ctx.fillStyle = number.color;
    ctx.font = `bold ${18 + (1 - number.life) * 8}px Inter`;
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000000cc';
    ctx.shadowBlur = 8;
    ctx.fillText(`-${number.value}`, number.x, number.y);
    ctx.restore();
  }
}

function spawnParticles(x, y, color, count = 12) {
  if (!settings.particles) {
    return;
  }

  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 8;

    game.particles.push({
      x,
      y,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.8,
      color,
      size: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 12
    });
  }
}

function updateParticles(deltaTime) {
  for (const particle of game.particles) {
    particle.x += particle.dx;
    particle.y += particle.dy;
    particle.life -= deltaTime;
    particle.rotation += particle.rotationSpeed * deltaTime;
    particle.dy += 110 * deltaTime;
  }

  game.particles = game.particles.filter((particle) => {
    return particle.life > 0;
  });
}

function drawParticles() {
  for (const particle of game.particles) {
    ctx.save();
    ctx.globalAlpha = particle.life;
    ctx.fillStyle = particle.color;

    if (settings.glow) {
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 10;
    }

    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.fillRect(
      -particle.size / 2,
      -particle.size / 2,
      particle.size,
      particle.size
    );
    ctx.restore();
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function addShake(amount) {
  if (settings.screenShake) {
    game.shake = Math.min(game.shake + amount, 20);
  }
}

function updateShake(dt){
  if(game.shake > 0.1){
    game.shake *= Math.pow(0.001, dt);
    game.shakeX = (Math.random()-0.5) * game.shake;
    game.shakeY = (Math.random()-0.5) * game.shake;
  } else { game.shake = 0; game.shakeX = 0; game.shakeY = 0; }
}

function drawAmbient(dt){
  const md = MAPS[game.currentMap];
  for(const p of game.ambientParticles){
    p.phase += dt * p.speed;
    if(md.ambient === 'leaves'){
      p.x += Math.sin(p.phase)*0.3;
      p.y += 0.2;
      if(p.y > canvas.height+10) p.y = -10;
      ctx.fillStyle = '#5a9a4a88';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size*0.5, p.phase, 0, Math.PI*2);
      ctx.fill();
    } else if(md.ambient === 'sand'){
      p.x += 0.5;
      if(p.x > canvas.width+10) p.x = -10;
      ctx.fillStyle = '#e8d0a066';
      ctx.beginPath();
      ctx.arc(p.x, p.y + Math.sin(p.phase)*3, p.size*0.7, 0, Math.PI*2);
      ctx.fill();
    } else if(md.ambient === 'snow'){
      p.x += Math.sin(p.phase)*0.4;
      p.y += 0.5;
      if(p.y > canvas.height+10){ p.y = -10; p.x = Math.random()*canvas.width; }
      ctx.fillStyle = '#ffffffaa';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size*0.8, 0, Math.PI*2);
      ctx.fill();
    } else if(md.ambient === 'embers'){
      p.y -= 0.6;
      p.x += Math.sin(p.phase)*0.5;
      if(p.y < -10){ p.y = canvas.height+10; p.x = Math.random()*canvas.width; }
      ctx.fillStyle = '#ff8844aa';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size*0.6, 0, Math.PI*2);
      ctx.fill();
    }
  }
}

function drawTiles() {
  const mapData = MAPS[game.currentMap];

  const background = ctx.createLinearGradient(
    0,
    0,
    canvas.width,
    canvas.height
  );
  background.addColorStop(0, mapData.bg[0]);
  background.addColorStop(1, mapData.bg[1]);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const tile = tileMap[y][x];
      const pixelX = x * TILE;
      const pixelY = y * TILE;

      if (tile.type === 'grass') {
        const palette = mapData.grass[tile.grassVariant % 2];
        const grassGradient = ctx.createLinearGradient(
          pixelX,
          pixelY,
          pixelX + TILE,
          pixelY + TILE
        );
        grassGradient.addColorStop(0, palette[0]);
        grassGradient.addColorStop(0.5, palette[1]);
        grassGradient.addColorStop(1, palette[2]);
        ctx.fillStyle = grassGradient;
      } else {
        const pathGradient = ctx.createLinearGradient(
          pixelX,
          pixelY,
          pixelX + TILE,
          pixelY + TILE
        );
        pathGradient.addColorStop(0, mapData.path[0]);
        pathGradient.addColorStop(0.45, mapData.path[1]);
        pathGradient.addColorStop(0.75, mapData.path[2]);
        pathGradient.addColorStop(1, mapData.path[3]);
        ctx.fillStyle = pathGradient;
      }

      ctx.fillRect(pixelX, pixelY, TILE, TILE);

      ctx.strokeStyle = mapData.outline;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(pixelX, pixelY, TILE, TILE);

      if (tile.type === 'grass') {
        ctx.fillStyle = 'rgba(255,255,255,0.055)';
        for (let dot = 0; dot < 3; dot += 1) {
          const dotX = pixelX + ((x * 9 + y * 5 + dot * 11) % (TILE - 4)) + 2;
          const dotY = pixelY + ((x * 7 + y * 13 + dot * 9) % (TILE - 4)) + 2;
          ctx.fillRect(dotX, dotY, 2, 2);
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        for (let offsetY = 4; offsetY < TILE; offsetY += 10) {
          for (let offsetX = 4; offsetX < TILE; offsetX += 10) {
            if ((x + y + offsetX / 10 + offsetY / 10) % 2 === 0) {
              ctx.fillRect(pixelX + offsetX, pixelY + offsetY, 6, 6);
            }
          }
        }
      }
    }
  }
}

function drawMapFeatures() {
  const mapData = MAPS[game.currentMap];

  function seededRandom(x, y, salt) {
    const value = Math.sin(
      x * 12.9898 +
      y * 78.233 +
      salt * 37.719
    ) * 43758.5453;

    return value - Math.floor(value);
  }

  function canDecorate(tileX, tileY) {
    const tile = tileMap[tileY]?.[tileX];

    if (!tile) {
      return false;
    }

    return tile.type === 'grass' && tile.walkable;
  }

  if (mapData.features.includes('trees')) {
    for (let tileY = 1; tileY < ROWS - 1; tileY += 3) {
      for (let tileX = 1; tileX < COLS - 1; tileX += 4) {
        if (seededRandom(tileX, tileY, 1) < 0.68) {
          continue;
        }

        const clusterCount = 2 +
          Math.floor(seededRandom(tileX, tileY, 2) * 3);

        for (
          let clusterIndex = 0;
          clusterIndex < clusterCount;
          clusterIndex += 1
        ) {
          const decorationX = tileX +
            Math.floor(seededRandom(tileX, tileY, clusterIndex + 3) * 4) - 1;
          const decorationY = tileY +
            Math.floor(seededRandom(tileX, tileY, clusterIndex + 8) * 3) - 1;

          if (!canDecorate(decorationX, decorationY)) {
            continue;
          }

          const centerX = decorationX * TILE + TILE / 2 +
            (seededRandom(decorationX, decorationY, 4) - 0.5) * 8;
          const centerY = decorationY * TILE + TILE / 2 +
            (seededRandom(decorationX, decorationY, 5) - 0.5) * 7;
          const treeSize = 11 +
            seededRandom(decorationX, decorationY, 6) * 7;

          ctx.fillStyle = '#4a3423';
          ctx.fillRect(
            centerX - 2.5,
            centerY + 4,
            5,
            treeSize * 0.35
          );

          ctx.fillStyle = seededRandom(decorationX, decorationY, 7) > 0.5
            ? '#315f32'
            : '#3a7138';
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - treeSize * 0.95);
          ctx.lineTo(centerX + treeSize * 0.72, centerY + 5);
          ctx.lineTo(centerX - treeSize * 0.72, centerY + 5);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = seededRandom(decorationX, decorationY, 9) > 0.5
            ? '#3f793e'
            : '#4a8445';
          ctx.beginPath();
          ctx.moveTo(
            centerX + seededRandom(decorationX, decorationY, 10) * 3 - 1,
            centerY - treeSize * 0.68
          );
          ctx.lineTo(centerX + treeSize * 0.52, centerY + 2);
          ctx.lineTo(centerX - treeSize * 0.48, centerY + 2);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  if (mapData.features.includes('cacti')) {
    for (let tileY = 1; tileY < ROWS - 1; tileY += 4) {
      for (let tileX = 1; tileX < COLS - 1; tileX += 5) {
        if (seededRandom(tileX, tileY, 21) < 0.35) {
          continue;
        }

        if (!canDecorate(tileX, tileY)) {
          continue;
        }

        const centerX = tileX * TILE + TILE / 2 +
          (seededRandom(tileX, tileY, 22) - 0.5) * 10;
        const centerY = tileY * TILE + TILE / 2 +
          (seededRandom(tileX, tileY, 23) - 0.5) * 8;

        ctx.fillStyle = '#527d43';
        ctx.fillRect(centerX - 3, centerY - 12, 6, 22);
        ctx.fillRect(centerX - 9, centerY - 5, 7, 5);
        ctx.fillRect(centerX + 2, centerY - 9, 7, 5);

        ctx.fillStyle = '#82a76b';
        ctx.fillRect(centerX - 1, centerY - 10, 2, 18);

        if (seededRandom(tileX, tileY, 24) > 0.55) {
          ctx.fillStyle = '#d0be7a';
          ctx.beginPath();
          ctx.arc(centerX, centerY - 13, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  if (mapData.features.includes('pines')) {
    for (let tileY = 1; tileY < ROWS - 1; tileY += 3) {
      for (let tileX = 1; tileX < COLS - 1; tileX += 4) {
        if (seededRandom(tileX, tileY, 31) < 0.62) {
          continue;
        }

        const decorationX = tileX +
          (seededRandom(tileX, tileY, 32) > 0.5 ? 1 : -1);

        if (!canDecorate(decorationX, tileY)) {
          continue;
        }

        const centerX = decorationX * TILE + TILE / 2 +
          (seededRandom(decorationX, tileY, 33) - 0.5) * 9;
        const centerY = tileY * TILE + TILE / 2 +
          (seededRandom(decorationX, tileY, 34) - 0.5) * 7;
        const pineHeight = 15 + seededRandom(decorationX, tileY, 35) * 9;

        ctx.fillStyle = '#405044';
        ctx.fillRect(centerX - 2, centerY + 5, 4, 8);

        ctx.fillStyle = seededRandom(decorationX, tileY, 36) > 0.5
          ? '#315d58'
          : '#3b6861';

        for (let layer = 0; layer < 3; layer += 1) {
          const top = centerY - pineHeight + layer * 5;
          const width = pineHeight * 0.38 - layer * 0.7;

          ctx.beginPath();
          ctx.moveTo(centerX, top);
          ctx.lineTo(centerX + width, centerY + layer * 5 + 3);
          ctx.lineTo(centerX - width, centerY + layer * 5 + 3);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = '#d8edf0aa';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - pineHeight);
        ctx.lineTo(centerX + 4, centerY - pineHeight + 7);
        ctx.lineTo(centerX - 4, centerY - pineHeight + 7);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  if (mapData.features.includes('lava')) {
    for (let tileY = 1; tileY < ROWS - 1; tileY += 4) {
      for (let tileX = 1; tileX < COLS - 1; tileX += 5) {
        if (seededRandom(tileX, tileY, 41) < 0.72) {
          continue;
        }

        if (!canDecorate(tileX, tileY)) {
          continue;
        }

        const centerX = tileX * TILE + TILE / 2 +
          (seededRandom(tileX, tileY, 42) - 0.5) * 12;
        const centerY = tileY * TILE + TILE / 2 +
          (seededRandom(tileX, tileY, 43) - 0.5) * 10;

        ctx.fillStyle = '#aa3218';
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          centerY,
          8 + seededRandom(tileX, tileY, 44) * 5,
          4 + seededRandom(tileX, tileY, 45) * 3,
          seededRandom(tileX, tileY, 46) * 0.5,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = '#ff6a18';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffc34a';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
function renderRegionalTowerList() {
  const towerList = document.getElementById('towerList');

  if (!towerList) {
    return;
  }

  const region = REGION_CONTENT[game.currentMap];

  towerList.innerHTML = region.towers.map((towerType) => {
    const towerName = region.labels[towerType];
    const towerCost = getTowerCost(towerType);

    return `
      <button
        class="towerButton"
        id="towerBtn-${towerType}"
        data-tower="${towerType}"
        title="Place ${towerName}"
      >
        <span>${towerName}</span>
        <span class="tower-cost" id="cost-${towerType}">$${towerCost}</span>
      </button>
    `;
  }).join('');

  const towerButtons = towerList.querySelectorAll('[data-tower]');

  towerButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectTower(button.dataset.tower);
    });
  });
}

function getUpgradeCost(tower) {
  if (tower.level >= 2) {
    return 0;
  }

  const nextLevel = tower.level + 1;
  const nextStats = TOWER_STATS[tower.type][nextLevel];
  const difficulty = DIFFICULTY[game.difficulty];

  return Math.round(nextStats.cost * difficulty.towerCostMult);
}

function updateTowerButtons() {
  const towerButtons = document.querySelectorAll('.towerButton');

  towerButtons.forEach((button) => {
    const isActive = button.dataset.tower === game.placing;
    button.classList.toggle('tower-button-active', isActive);
  });
}

function selectTower(towerType) {
  const region = REGION_CONTENT[game.currentMap];

  if (!region.towers.includes(towerType)) {
    return;
  }

  game.placing = towerType;
  game.selectedTower = null;

  updateTowerButtons();
  updateTowerActionPanel();
}

function updateTowerActionPanel() {
  const wheel = document.getElementById('towerWheel');
  const tower = game.selectedTower;

  if (!wheel) {
    return;
  }

  if (!tower || !game.towers.includes(tower)) {
    wheel.classList.remove('active');
    return;
  }

  const canvasRect = canvas.getBoundingClientRect();
  const containerRect = document.getElementById('gameContainer').getBoundingClientRect();
  const scaleX = canvasRect.width / canvas.width;
  const scaleY = canvasRect.height / canvas.height;

  wheel.style.left = `${canvasRect.left - containerRect.left + (tower.x * scaleX)}px`;
  wheel.style.top = `${canvasRect.top - containerRect.top + (tower.y * scaleY)}px`;

  const upgradeCost = getUpgradeCost(tower);
  const upgradeCostLabel = document.getElementById('wheelUpgradeCost');
  const sellValueLabel = document.getElementById('wheelSellValue');
  const upgradeButton = document.getElementById('wheelUpgradeBtn');

  if (tower.level >= 2) {
    upgradeCostLabel.textContent = 'MAX';
  } else {
    upgradeCostLabel.textContent = `$${upgradeCost}`;
  }

  sellValueLabel.textContent = `$${tower.sellValue()}`;

  const cannotUpgrade = tower.level >= 2 || game.money < upgradeCost;
  upgradeButton.classList.toggle('disabled', cannotUpgrade);

  wheel.classList.add('active');
}

function closeTowerWheel() {
  game.selectedTower = null;
  updateTowerActionPanel();
}

function upgradeSelectedTower() {
  const tower = game.selectedTower;

  if (!tower || tower.level >= 2) {
    return;
  }

  const upgradeCost = getUpgradeCost(tower);

  if (game.money < upgradeCost) {
    return;
  }

  game.money -= upgradeCost;
  tower.totalSpent += upgradeCost;
  tower.upgrade();

  spawnParticles(tower.x, tower.y, '#7ae9d6', 22);
  updateTowerActionPanel();
}

function sellSelectedTower() {
  const tower = game.selectedTower;

  if (!tower) {
    return;
  }

  game.money += tower.sellValue();

  const tileX = Math.floor(tower.x / TILE);
  const tileY = Math.floor(tower.y / TILE);

  if (tileMap[ty]?.[tx]) {
    tileMap[ty][tx] = {
      type: 'grass',
      walkable: true,
      grassVariant: (tileX + tileY) % 4
    };
  }

  const towerIndex = game.towers.indexOf(tower);

  if (towerIndex !== -1) {
    game.towers.splice(towerIndex, 1);
  }

  spawnParticles(tower.x, tower.y, '#ffd966', 18);
  closeTowerWheel();
}

function placeTower(worldX, worldY) {
  if (!game.placing) {
    return;
  }

  const tileX = Math.floor(worldX / TILE);
  const tileY = Math.floor(worldY / TILE);
  const tile = tileMap[tileY]?.[tileX];

  if (!tile || tile.type !== 'grass' || !tile.walkable) {
    spawnParticles(
      tileX * TILE + TILE / 2,
      tileY * TILE + TILE / 2,
      '#ff6666',
      8
    );
    return;
  }

  const towerCost = getTowerCost(game.placing);

  if (game.money < towerCost) {
    return;
  }

  const towerX = tileX * TILE + TILE / 2;
  const towerY = tileY * TILE + TILE / 2;
  const tower = new Tower(towerX, towerY, game.placing);

  tower.totalSpent = towerCost;
  game.towers.push(tower);
  game.money -= towerCost;

  tile.type = 'tower';
  tile.walkable = false;
  game.placing = null;

  spawnParticles(
    towerX,
    towerY,
    REGION_CONTENT[game.currentMap].accent,
    16
  );

  updateTowerButtons();
}

// Wave and speed controls
function togglePause() {
  if (game.gameOver || game.victory) {
    return;
  }

  game.paused = !game.paused;

  const pauseButton = document.getElementById('pauseBtn');
  pauseButton.textContent = game.paused ? '▶ Resume' : '⏸ Pause';
}

function toggleSpeed() {
  if (game.speed === 1) {
    game.speed = 2;
  } else if (game.speed === 2) {
    game.speed = 3;
  } else {
    game.speed = 1;
  }

  const speedButton = document.getElementById('speedBtn');
  speedButton.textContent = `⏩ ${game.speed}x`;
  speedButton.classList.toggle('active', game.speed > 1);
}

function startWave() {
  if (game.waveInProgress || game.gameOver || game.victory) {
    return;
  }

  const difficulty = DIFFICULTY[game.difficulty];

  game.toSpawn = Math.min(8 + Math.floor(game.wave * 0.8), 40);
  game.spawnTimer = 0;
  game.spawnInterval = 1 / difficulty.spawnRateMult;
  game.waveInProgress = true;
}

function spawnEnemy() {
  const wave = game.wave;
  const randomValue = Math.random();
  let enemyType = 'normal';

  if (wave >= 20 && randomValue < 0.05) {
    enemyType = 'boss';
  } else if (wave >= 12 && randomValue < 0.13) {
    enemyType = 'flyer';
  } else if (wave >= 10 && randomValue < 0.22) {
    enemyType = 'shielded';
  } else if (wave >= 8 && randomValue < 0.32) {
    enemyType = 'healer';
  } else if (
    wave >= DIFFICULTY[game.difficulty].bombWave &&
    randomValue < 0.42
  ) {
    enemyType = 'bomb';
  } else if (wave >= 4 && randomValue < 0.58) {
    enemyType = 'tank';
  } else if (randomValue < 0.72) {
    enemyType = 'runner';
  }

  const pathIndex = Math.random() < 0.5 ? 0 : 1;
  const enemy = new Enemy(enemyType, pathIndex);

  game.enemies.push(enemy);
}

// Menu and map navigation
function hideElement(elementId) {
  const element = document.getElementById(elementId);

  if (element) {
    element.style.display = 'none';
  }
}

function showHomeScreen() {
  const homeScreen = document.getElementById('homeScreen');
  homeScreen.style.display = 'flex';

  hideElement('settingsScreen');
  hideElement('difficultyScreen');
  hideElement('mapSelection');
  hideElement('gameContainer');
  hideElement('ui');
}

function showSettings() {
  hideElement('homeScreen');
  hideElement('difficultyScreen');
  hideElement('mapSelection');

  const settingsScreen = document.getElementById('settingsScreen');
  settingsScreen.style.display = 'flex';
}

function showDifficultySelection() {
  hideElement('homeScreen');
  hideElement('settingsScreen');
  hideElement('mapSelection');

  const difficultyScreen = document.getElementById('difficultyScreen');
  difficultyScreen.style.display = 'flex';
}

function showMapSelection() {
  hideElement('difficultyScreen');
  hideElement('settingsScreen');

  const mapSelection = document.getElementById('mapSelection');
  mapSelection.style.display = 'flex';
}

function selectDifficulty(difficulty) {
  game.difficulty = difficulty;

  document.querySelectorAll('.diff-option, .diff-preset').forEach((option) => {
    const isActive = option.dataset.diff === difficulty;
    option.classList.toggle('active', isActive);
  });

  const difficultyName = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  document.getElementById('currentDiffName').textContent = difficultyName;
}

function selectMap(mapName) {
  if (!MAPS[mapName]) {
    return;
  }

  game.currentMap = mapName;

  document.querySelectorAll('.map-option').forEach((option) => {
    const isActive = option.dataset.map === mapName;
    option.classList.toggle('active', isActive);
  });

  document.getElementById('currentMapName').textContent = MAPS[mapName].name;

  buildMapPaths();
  initTileMap();
  renderRegionalTowerList();
}

function restartGame() {
  const difficulty = DIFFICULTY[game.difficulty];

  game.wave = 1;
  game.money = difficulty.startMoney;
  game.health = difficulty.health;
  game.maxHealth = difficulty.health;

  game.enemies = [];
  game.towers = [];
  game.projectiles = [];
  game.particles = [];

  game.placing = null;
  game.selectedTower = null;
  game.toSpawn = 0;
  game.spawnTimer = 0;
  game.waveInProgress = false;

  game.paused = false;
  game.gameOver = false;
  game.victory = false;
  game.speed = 1;

  game.enemiesDefeated = 0;
  game.totalMoneyEarned = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.comboMultiplier = 1;

  initTileMap();
  renderRegionalTowerList();
  updateTowerButtons();
  closeTowerWheel();

  document.getElementById('gameOver').style.display = 'none';
  document.getElementById('victoryScreen').style.display = 'none';
  document.getElementById('pauseBtn').textContent = '⏸ Pause';
  document.getElementById('speedBtn').textContent = '⏩ 1x';
}

function startGameWithMap() {
  const activeMapOption = document.querySelector('.map-option.active');

  if (activeMapOption) {
    game.currentMap = activeMapOption.dataset.map;
  }

  hideElement('homeScreen');
  hideElement('mapSelection');
  hideElement('difficultyScreen');
  hideElement('settingsScreen');

  const gameContainer = document.getElementById('gameContainer');
  const ui = document.getElementById('ui');

  gameContainer.style.display = 'flex';
  ui.style.display = 'block';

  buildMapPaths();
  restartGame();
}

function showInstructions() {
  alert(
    'Regional Tower Defense\n\n' +
    '• Regional towers and enemies match each map.\n' +
    '• Select a tower, then place it on grass.\n' +
    '• Click placed towers to upgrade or sell on the map.\n' +
    '• P pauses the game.\n' +
    '• F changes between 1x, 2x, and 3x speed.\n' +
    '• Clear all 50 waves to win.'
  );
}

// Canvas interactions
canvas.addEventListener('click', (event) => {
  const canvasRect = canvas.getBoundingClientRect();
  const worldX = (event.clientX - canvasRect.left) * canvas.width / canvasRect.width;
  const worldY = (event.clientY - canvasRect.top) * canvas.height / canvasRect.height;

  if (game.placing) {
    placeTower(worldX, worldY);
    return;
  }

  const clickedTower = game.towers.find((tower) => {
    return Math.hypot(tower.x - worldX, tower.y - worldY) < 28;
  });

  game.selectedTower = clickedTower || null;
  updateTowerActionPanel();
});

canvas.addEventListener('mousemove', (event) => {
  const canvasRect = canvas.getBoundingClientRect();
  const worldX = (event.clientX - canvasRect.left) * canvas.width / canvasRect.width;
  const worldY = (event.clientY - canvasRect.top) * canvas.height / canvasRect.height;

  game.placingPos = { x: worldX, y: worldY };

  const tileX = Math.floor(worldX / TILE);
  const tileY = Math.floor(worldY / TILE);
  const selectedName = game.selectedTower ? game.selectedTower.type : 'none';

  const tileInfo = document.getElementById('tileInfo');
  tileInfo.textContent = `Tile (${tileX},${tileY}) | Selected: ${selectedName}`;
});

// Main animation loop
let modernLastTime = performance.now();

function gameLoop(currentTime) {
  const elapsedMilliseconds = currentTime - modernLastTime;
  const elapsedSeconds = Math.min(elapsedMilliseconds / 1000, 0.033);
  modernLastTime = currentTime;

  const simulationDelta = elapsedSeconds * game.speed;

  if (!game.paused && !game.gameOver && !game.victory) {
    if (game.toSpawn > 0) {
      game.spawnTimer -= simulationDelta;

      if (game.spawnTimer <= 0) {
        spawnEnemy();
        game.toSpawn -= 1;
        game.spawnTimer = game.spawnInterval;
      }
    }

    game.enemies.forEach((enemy) => {
      enemy.update(simulationDelta);
    });

    game.enemies = game.enemies.filter((enemy) => {
      return !enemy.dead && !enemy.reachedEnd;
    });

    game.towers.forEach((tower) => {
      tower.update(simulationDelta);
    });

    game.projectiles.forEach((projectile) => {
      projectile.update(simulationDelta);
    });

    game.projectiles = game.projectiles.filter((projectile) => {
      return !projectile.dead;
    });

    updateParticles(simulationDelta);
    updateDamageNumbers(simulationDelta);
    updateShake(simulationDelta);

    if (game.comboTimer > 0) {
      game.comboTimer -= simulationDelta;

      if (game.comboTimer <= 0) {
        game.combo = 0;
        game.comboMultiplier = 1;
      }
    }

    if (
      game.waveInProgress &&
      game.toSpawn === 0 &&
      game.enemies.length === 0
    ) {
      game.waveInProgress = false;

      const waveBonus = 30 + game.wave * 5;
      game.money += waveBonus;
      game.totalMoneyEarned += waveBonus;
      game.wave += 1;

      if (game.autoNext && game.wave <= game.totalWaves) {
        window.setTimeout(startWave, 1200);
      }
    }

    if (game.health <= 0 && !game.gameOver) {
      game.gameOver = true;

      document.getElementById('finalScore').textContent = `Wave ${game.wave}`;
      document.getElementById('finalEnemies').textContent = game.enemiesDefeated;
      document.getElementById('finalMoney').textContent = game.totalMoneyEarned;
      document.getElementById('gameOver').style.display = 'block';
    }

    if (game.wave > game.totalWaves && !game.victory) {
      game.victory = true;

      const victoryScore = game.wave * 100;
      const enemyScore = game.enemiesDefeated;
      const moneyScore = game.totalMoneyEarned;

      document.getElementById('finalScoreVictory').textContent =
        victoryScore + enemyScore + moneyScore;
      document.getElementById('victoryScreen').style.display = 'block';
    }
  }

  ctx.save();
  ctx.translate(game.shakeX, game.shakeY);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawTiles();
  drawMapFeatures();
  drawAmbient(elapsedSeconds);

  game.towers.forEach((tower) => {
    tower.draw();
  });

  game.projectiles.forEach((projectile) => {
    projectile.draw();
  });

  game.enemies.forEach((enemy) => {
    enemy.draw();
  });

  drawParticles();
  drawDamageNumbers();

  if (game.placing) {
    const position = game.placingPos || { x: 0, y: 0 };
    const tileX = Math.floor(position.x / TILE);
    const tileY = Math.floor(position.y / TILE);
    const tile = tileMap[tileY]?.[tileX];
    const isValid = tile?.type === 'grass' && tile.walkable;

    ctx.globalAlpha = 0.7;
    ctx.fillStyle = isValid
      ? 'rgba(100,255,140,.35)'
      : 'rgba(255,80,80,.35)';

    ctx.beginPath();
    ctx.arc(
      tileX * TILE + TILE / 2,
      tileY * TILE + TILE / 2,
      22,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  document.getElementById('waveDisp').textContent = game.wave;
  document.getElementById('enemyDisp').textContent =
    `${game.enemies.length} +${game.toSpawn}`;
  document.getElementById('moneyDisp').textContent = `$${game.money}`;
  document.getElementById('healthDisp').textContent = game.health;

  if (game.selectedTower) {
    updateTowerActionPanel();
  }

  window.requestAnimationFrame(gameLoop);
}

// Keyboard controls
document.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.toLowerCase() === 'p') {
    event.preventDefault();
    togglePause();
  }

  if (event.key.toLowerCase() === 'f') {
    toggleSpeed();
  }

  if (event.key === 'Escape') {
    game.placing = null;
    closeTowerWheel();
    updateTowerButtons();
  }

  const towerShortcuts = {
    '1': 'basic',
    '2': 'sniper',
    '3': 'frost',
    '4': 'bomb',
    '5': 'flame',
    '6': 'tesla'
  };

  const towerType = towerShortcuts[event.key];

  if (towerType) {
    selectTower(towerType);
  }
});

// HTML button wiring
document.getElementById('play-btn')?.addEventListener('click', showDifficultySelection);
document.getElementById('settings-btn')?.addEventListener('click', showSettings);
document.getElementById('info-btn')?.addEventListener('click', showInstructions);
document.getElementById('settings-back')?.addEventListener('click', showHomeScreen);
document.getElementById('difficulty-next')?.addEventListener('click', showMapSelection);
document.getElementById('difficulty-back')?.addEventListener('click', showHomeScreen);
document.getElementById('map-back')?.addEventListener('click', showDifficultySelection);
document.getElementById('start-map-btn')?.addEventListener('click', startGameWithMap);
document.getElementById('startWaveBtn')?.addEventListener('click', startWave);
document.getElementById('pauseBtn')?.addEventListener('click', togglePause);
document.getElementById('speedBtn')?.addEventListener('click', toggleSpeed);
document.getElementById('wheelUpgradeBtn')?.addEventListener('click', upgradeSelectedTower);
document.getElementById('wheelSellBtn')?.addEventListener('click', sellSelectedTower);
document.getElementById('wheelCloseBtn')?.addEventListener('click', closeTowerWheel);

document.querySelectorAll('.diff-option, .diff-preset').forEach((option) => {
  option.addEventListener('click', () => {
    selectDifficulty(option.dataset.diff);
  });
});

document.querySelectorAll('.map-option').forEach((option) => {
  option.addEventListener('click', () => {
    selectMap(option.dataset.map);
  });
});

document.querySelectorAll('#quit-btn, #gameover-back, #victory-back').forEach((button) => {
  button?.addEventListener('click', showHomeScreen);
});

// Settings wiring
document.getElementById('glowToggle')?.addEventListener('change', (event) => {
  settings.glow = event.target.checked;
  applySettings();
  saveSettings();
});

document.getElementById('particleToggle')?.addEventListener('change', (event) => {
  settings.particles = event.target.checked;
  applySettings();
  saveSettings();
});

document.getElementById('settingAutoNext')?.addEventListener('change', (event) => {
  settings.autoNext = event.target.checked;
  game.autoNext = event.target.checked;
  saveSettings();
});

document.getElementById('damageToggle')?.addEventListener('change', (event) => {
  settings.damageNumbers = event.target.checked;
  saveSettings();
});

document.getElementById('shakeToggle')?.addEventListener('change', (event) => {
  settings.screenShake = event.target.checked;
  saveSettings();
});

document.getElementById('autoNext')?.addEventListener('change', (event) => {
  settings.autoNext = event.target.checked;
  game.autoNext = event.target.checked;
  saveSettings();
});

function syncSettingsInterface() {
  document.getElementById('glowToggle').checked = settings.glow;
  document.getElementById('particleToggle').checked = settings.particles;
  document.getElementById('settingAutoNext').checked = settings.autoNext;
  document.getElementById('damageToggle').checked = settings.damageNumbers;
  document.getElementById('shakeToggle').checked = settings.screenShake;
}

// Initialize the game
buildMapPaths();
loadSettings();
selectDifficulty('normal');
selectMap('forest');
syncSettingsInterface();
window.requestAnimationFrame(gameLoop);