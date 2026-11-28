(() => {
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 1200, H = 600;
const alertEl = document.getElementById('alert');

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyR' && gameRunning && !paused) respawn();
  if (e.code === 'KeyP') togglePause();
  if (e.code === 'Space' && gameRunning && !paused && ship.alive && ship.dashCooldown === 0) {
    ship.dashCooldown = ship.dashMaxCooldown;
    ship.dashActive = 14;
    const sp = Math.hypot(ship.vx, ship.vy) || 1;
    ship.vx += (ship.vx / sp) * 6;
    ship.vy += (ship.vy / sp) * 6;
    for (let i = 0; i < 12; i++) {
      particles.push({
        x: ship.x, y: ship.y,
        vx: rand(-3, 3) - ship.vx * 0.3,
        vy: rand(-3, 3) - ship.vy * 0.3,
        life: 20 + rand(0, 15), maxLife: 35,
        color: '#a0d0ff', size: rand(1, 2.5),
      });
    }
    shake(4);
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (x1,y1,x2,y2) => Math.hypot(x2-x1, y2-y1);

function lineCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx*dx + dy*dy;
  if (len2 === 0) return dist(x1,y1,cx,cy) < r;
  let t = ((cx - x1) * dx + (cy - y1) * dy) / len2;
  t = clamp(t, 0, 1);
  const px = x1 + t * dx, py = y1 + t * dy;
  return dist(px, py, cx, cy) < r;
}

const ship = {
  x: 60, y: 300,
  vx: 0, vy: 0,
  r: 11,
  thrustPower: 0.38,
  maxSpeed: 4.8,
  drag: 0.90,
  angle: 0,
  trail: [],
  alive: true,
  invuln: 0,
  dashCooldown: 0,
  dashMaxCooldown: 90,
  dashActive: 0,
  nearMissCd: 0,
};

function resetShip() {
  ship.x = 60; ship.y = 300;
  ship.vx = 0; ship.vy = 0;
  ship.angle = 0;
  ship.trail = [];
  ship.alive = true;
  ship.invuln = 90;
  ship.dashActive = 0;
  ship.dashCooldown = 0;
  ship.nearMissCd = 0;
}

function isVulnerable() {
  return ship.alive && ship.invuln <= 0 && ship.dashActive <= 0;
}

const effects = {
  gravity: false,
  gravityStrength: 0.20,
  meteorShowerTimer: 0,
  meteorSpeedMultiplier: 1,
  turretOverdriveTimer: 0,
  robotSwarmTimer: 0,
  robots: [],
};

const SECTORS = [
  {
    name: "Debris field",
    goalX: 2400, goalY: 100, goalW: 40, goalH: 400,
    worldW: 2500,
    walls: [
      { x: 240, y: 0, w: 22, h: 380 },
      { x: 240, y: 480, w: 22, h: 120 },
      { x: 400, y: 200, w: 22, h: 400 },
      { x: 400, y: 0, w: 22, h: 140 },
      { x: 560, y: 0, w: 22, h: 280 },
      { x: 560, y: 420, w: 22, h: 180 },
      { x: 720, y: 160, w: 22, h: 440 },
      { x: 720, y: 0, w: 22, h: 100 },
      { x: 880, y: 0, w: 22, h: 300 },
      { x: 880, y: 440, w: 22, h: 160 },
      { x: 1040, y: 180, w: 22, h: 420 },
      { x: 1040, y: 0, w: 22, h: 120 },
      { x: 1200, y: 0, w: 22, h: 260 },
      { x: 1200, y: 400, w: 22, h: 200 },
      { x: 1380, y: 140, w: 22, h: 460 },
      { x: 1380, y: 0, w: 22, h: 60 },
      { x: 1560, y: 0, w: 22, h: 340 },
      { x: 1560, y: 480, w: 22, h: 120 },
      { x: 1760, y: 100, w: 22, h: 420 },
      { x: 1760, y: 0, w: 22, h: 40 },
      { x: 1960, y: 200, w: 22, h: 400 },
      { x: 1960, y: 0, w: 22, h: 120 },
      { x: 2160, y: 0, w: 22, h: 320 },
      { x: 2160, y: 440, w: 22, h: 160 },
    ],
    hazards: [
      { type: 'meteor', x: 340, y: -40, vx: 0.2, vy: 1.6, r: 14, baseVy: 1.6 },
      { type: 'meteor', x: 480, y: -80, vx: -0.3, vy: 1.8, r: 16, baseVy: 1.8 },
      { type: 'meteor', x: 640, y: -60, vx: 0.1, vy: 1.5, r: 12, baseVy: 1.5 },
      { type: 'meteor', x: 800, y: -120, vx: -0.15, vy: 1.9, r: 18, baseVy: 1.9 },
      { type: 'meteor', x: 960, y: -40, vx: 0.25, vy: 1.7, r: 15, baseVy: 1.7 },
      { type: 'meteor', x: 1100, y: -90, vx: -0.2, vy: 2.0, r: 14, baseVy: 2.0 },
      { type: 'meteor', x: 1400, y: -60, vx: 0.15, vy: 1.8, r: 15, baseVy: 1.8 },
      { type: 'meteor', x: 1700, y: -80, vx: -0.2, vy: 1.9, r: 16, baseVy: 1.9 },
      { type: 'meteor', x: 2000, y: -50, vx: 0.2, vy: 1.7, r: 14, baseVy: 1.7 },
      { type: 'meteor', x: 2300, y: -70, vx: -0.1, vy: 2.0, r: 15, baseVy: 2.0 },
    ],
    rotatingLasers: [],
    turrets: [],
    triggers: [
      { x: 320, type: 'meteorShower', duration: 300, fired: false },
      { x: 700, type: 'turretOverdrive', duration: 240, fired: false },
      { x: 1100, type: 'robotSwarm', duration: 360, fired: false },
      { x: 1600, type: 'meteorShower', duration: 300, fired: false },
      { x: 2100, type: 'robotSwarm', duration: 300, fired: false },
    ],
    gravityTriggerX: null,
  },
  {
    name: "Laser grid",
    goalX: 2400, goalY: 40, goalW: 40, goalH: 520,
    worldW: 2500,
    walls: [
      { x: 180, y: 220, w: 200, h: 22 },
      { x: 180, y: 220, w: 22, h: 220 },
      { x: 320, y: 0, w: 22, h: 160 },
      { x: 320, y: 440, w: 22, h: 160 },
      { x: 460, y: 140, w: 22, h: 320 },
      { x: 460, y: 500, w: 22, h: 100 },
      { x: 620, y: 0, w: 22, h: 200 },
      { x: 620, y: 320, w: 22, h: 280 },
      { x: 780, y: 140, w: 180, h: 22 },
      { x: 780, y: 440, w: 180, h: 22 },
      { x: 940, y: 140, w: 22, h: 140 },
      { x: 940, y: 340, w: 22, h: 140 },
      { x: 1060, y: 0, w: 22, h: 260 },
      { x: 1060, y: 380, w: 22, h: 220 },
      { x: 1220, y: 200, w: 200, h: 22 },
      { x: 1220, y: 200, w: 22, h: 220 },
      { x: 1380, y: 0, w: 22, h: 180 },
      { x: 1380, y: 420, w: 22, h: 180 },
      { x: 1540, y: 140, w: 22, h: 340 },
      { x: 1540, y: 540, w: 22, h: 60 },
      { x: 1700, y: 0, w: 22, h: 220 },
      { x: 1700, y: 340, w: 22, h: 260 },
      { x: 1860, y: 140, w: 200, h: 22 },
      { x: 1860, y: 440, w: 200, h: 22 },
      { x: 2040, y: 140, w: 22, h: 140 },
      { x: 2040, y: 340, w: 22, h: 140 },
      { x: 2180, y: 0, w: 22, h: 260 },
      { x: 2180, y: 380, w: 22, h: 220 },
      { x: 2320, y: 100, w: 22, h: 400 },
    ],
    hazards: [
      { type: 'meteor', x: 400, y: -60, vx: 0.1, vy: 1.7, r: 13, baseVy: 1.7 },
      { type: 'meteor', x: 850, y: -80, vx: -0.2, vy: 1.9, r: 15, baseVy: 1.9 },
      { type: 'meteor', x: 1300, y: -60, vx: 0.2, vy: 1.8, r: 14, baseVy: 1.8 },
      { type: 'meteor', x: 1750, y: -80, vx: -0.15, vy: 2.0, r: 16, baseVy: 2.0 },
      { type: 'meteor', x: 2150, y: -50, vx: 0.1, vy: 1.7, r: 14, baseVy: 1.7 },
    ],
    rotatingLasers: [
      { cx: 260, cy: 340, len: 100, speed: 0.014, phase: 0 },
      { cx: 540, cy: 300, len: 120, speed: -0.016, phase: 1.5 },
      { cx: 700, cy: 460, len: 90, speed: 0.018, phase: 0.8 },
      { cx: 880, cy: 300, len: 110, speed: -0.013, phase: 2.2 },
      { cx: 1000, cy: 460, len: 85, speed: 0.02, phase: 0.3 },
      { cx: 1300, cy: 300, len: 110, speed: 0.016, phase: 1.0 },
      { cx: 1620, cy: 360, len: 100, speed: -0.018, phase: 0.5 },
      { cx: 1940, cy: 300, len: 115, speed: 0.015, phase: 2.5 },
      { cx: 2260, cy: 340, len: 95, speed: -0.017, phase: 1.2 },
    ],
    turrets: [
      { x: 660, y: 60, angle: Math.PI/2, rate: 130, timer: 0, bullets: [] },
      { x: 1460, y: 60, angle: Math.PI/2, rate: 120, timer: 0, bullets: [] },
      { x: 2100, y: 540, angle: -Math.PI/2, rate: 125, timer: 0, bullets: [] },
    ],
    triggers: [
      { x: 400, type: 'meteorShower', duration: 300, fired: false },
      { x: 820, type: 'turretOverdrive', duration: 300, fired: false },
      { x: 1400, type: 'meteorShower', duration: 360, fired: false },
      { x: 1900, type: 'turretOverdrive', duration: 320, fired: false },
      { x: 2250, type: 'robotSwarm', duration: 300, fired: false },
    ],
    gravityTriggerX: 650,
  },
  {
    name: "The gauntlet",
    goalX: 2600, goalY: 240, goalW: 40, goalH: 120,
    worldW: 2700,
    walls: [
      { x: 140, y: 0, w: 22, h: 240 },
      { x: 140, y: 380, w: 22, h: 220 },
      { x: 300, y: 120, w: 22, h: 380 },
      { x: 300, y: 0, w: 22, h: 60 },
      { x: 440, y: 0, w: 22, h: 220 },
      { x: 440, y: 360, w: 22, h: 240 },
      { x: 600, y: 200, w: 22, h: 400 },
      { x: 600, y: 0, w: 22, h: 120 },
      { x: 760, y: 0, w: 22, h: 180 },
      { x: 760, y: 340, w: 22, h: 260 },
      { x: 900, y: 180, w: 22, h: 420 },
      { x: 900, y: 0, w: 22, h: 100 },
      { x: 1040, y: 0, w: 22, h: 200 },
      { x: 1040, y: 400, w: 22, h: 200 },
      { x: 1200, y: 140, w: 22, h: 360 },
      { x: 1200, y: 0, w: 22, h: 60 },
      { x: 1360, y: 0, w: 22, h: 240 },
      { x: 1360, y: 380, w: 22, h: 220 },
      { x: 1500, y: 120, w: 22, h: 380 },
      { x: 1500, y: 0, w: 22, h: 60 },
      { x: 1660, y: 0, w: 22, h: 220 },
      { x: 1660, y: 360, w: 22, h: 240 },
      { x: 1820, y: 200, w: 22, h: 400 },
      { x: 1820, y: 0, w: 22, h: 120 },
      { x: 1980, y: 0, w: 22, h: 180 },
      { x: 1980, y: 340, w: 22, h: 260 },
      { x: 2120, y: 180, w: 22, h: 420 },
      { x: 2120, y: 0, w: 22, h: 100 },
      { x: 2280, y: 0, w: 22, h: 200 },
      { x: 2280, y: 400, w: 22, h: 200 },
      { x: 2440, y: 140, w: 22, h: 360 },
    ],
    hazards: [
      { type: 'meteor', x: 240, y: -50, vx: 0.15, vy: 2.0, r: 15, baseVy: 2.0 },
      { type: 'meteor', x: 400, y: -50, vx: -0.2, vy: 1.8, r: 17, baseVy: 1.8 },
      { type: 'meteor', x: 540, y: -50, vx: 0.25, vy: 2.2, r: 14, baseVy: 2.2 },
      { type: 'meteor', x: 700, y: -50, vx: -0.1, vy: 2.1, r: 16, baseVy: 2.1 },
      { type: 'meteor', x: 850, y: -50, vx: 0.2, vy: 1.9, r: 15, baseVy: 1.9 },
      { type: 'meteor', x: 1000, y: -50, vx: -0.25, vy: 2.0, r: 13, baseVy: 2.0 },
      { type: 'meteor', x: 1300, y: -50, vx: 0.15, vy: 2.0, r: 15, baseVy: 2.0 },
      { type: 'meteor', x: 1600, y: -50, vx: -0.2, vy: 2.1, r: 14, baseVy: 2.1 },
      { type: 'meteor', x: 1900, y: -50, vx: 0.2, vy: 1.9, r: 16, baseVy: 1.9 },
      { type: 'meteor', x: 2200, y: -50, vx: -0.15, vy: 2.0, r: 14, baseVy: 2.0 },
      { type: 'meteor', x: 2500, y: -50, vx: 0.1, vy: 1.8, r: 15, baseVy: 1.8 },
    ],
    rotatingLasers: [
      { cx: 220, cy: 300, len: 80, speed: 0.018, phase: 0 },
      { cx: 380, cy: 260, len: 90, speed: -0.02, phase: 2 },
      { cx: 520, cy: 320, len: 85, speed: 0.016, phase: 1 },
      { cx: 680, cy: 280, len: 95, speed: -0.018, phase: 3 },
      { cx: 840, cy: 340, len: 80, speed: 0.02, phase: 0.5 },
      { cx: 980, cy: 300, len: 90, speed: -0.015, phase: 1.8 },
      { cx: 1280, cy: 320, len: 85, speed: 0.018, phase: 0.7 },
      { cx: 1580, cy: 280, len: 95, speed: -0.02, phase: 1.5 },
      { cx: 1880, cy: 340, len: 90, speed: 0.016, phase: 2.2 },
      { cx: 2200, cy: 300, len: 85, speed: -0.018, phase: 0.3 },
      { cx: 2480, cy: 320, len: 80, speed: 0.02, phase: 1.1 },
    ],
    turrets: [
      { x: 380, y: 520, angle: -Math.PI/2, rate: 80, timer: 0, bullets: [] },
      { x: 700, y: 80, angle: Math.PI/2, rate: 95, timer: 0, bullets: [] },
      { x: 980, y: 520, angle: -Math.PI/2, rate: 85, timer: 0, bullets: [] },
      { x: 1280, y: 80, angle: Math.PI/2, rate: 90, timer: 0, bullets: [] },
      { x: 1580, y: 520, angle: -Math.PI/2, rate: 85, timer: 0, bullets: [] },
      { x: 1880, y: 80, angle: Math.PI/2, rate: 88, timer: 0, bullets: [] },
      { x: 2180, y: 520, angle: -Math.PI/2, rate: 82, timer: 0, bullets: [] },
      { x: 2480, y: 80, angle: Math.PI/2, rate: 86, timer: 0, bullets: [] },
    ],
    triggers: [
      { x: 250, type: 'turretOverdrive', duration: 300, fired: false },
      { x: 500, type: 'meteorShower', duration: 360, fired: false },
      { x: 800, type: 'robotSwarm', duration: 420, fired: false },
      { x: 1100, type: 'meteorShower', duration: 300, fired: false },
      { x: 1500, type: 'turretOverdrive', duration: 340, fired: false },
      { x: 1800, type: 'robotSwarm', duration: 420, fired: false },
      { x: 2100, type: 'meteorShower', duration: 360, fired: false },
      { x: 2450, type: 'turretOverdrive', duration: 300, fired: false },
    ],
    gravityTriggerX: null,
  },
  {
    name: "Drift corridor",
    goalX: 2800, goalY: 240, goalW: 40, goalH: 120,
    worldW: 2900,
    walls: [
      { x: 200, y: 0, w: 22, h: 200 },
      { x: 200, y: 400, w: 22, h: 200 },
      { x: 340, y: 280, w: 200, h: 22 },
      { x: 520, y: 0, w: 22, h: 160 },
      { x: 520, y: 440, w: 22, h: 160 },
      { x: 680, y: 180, w: 22, h: 240 },
      { x: 840, y: 0, w: 200, h: 22 },
      { x: 840, y: 578, w: 200, h: 22 },
      { x: 1020, y: 180, w: 22, h: 240 },
      { x: 1180, y: 0, w: 22, h: 200 },
      { x: 1180, y: 400, w: 22, h: 200 },
      { x: 1340, y: 280, w: 200, h: 22 },
      { x: 1520, y: 0, w: 22, h: 160 },
      { x: 1520, y: 440, w: 22, h: 160 },
      { x: 1680, y: 180, w: 22, h: 240 },
      { x: 1840, y: 0, w: 200, h: 22 },
      { x: 1840, y: 578, w: 200, h: 22 },
      { x: 2020, y: 180, w: 22, h: 240 },
      { x: 2180, y: 0, w: 22, h: 200 },
      { x: 2180, y: 400, w: 22, h: 200 },
      { x: 2340, y: 280, w: 200, h: 22 },
      { x: 2520, y: 0, w: 22, h: 160 },
      { x: 2520, y: 440, w: 22, h: 160 },
    ],
    hazards: [
      { type: 'meteor', x: 300, y: -50, vx: 0.3, vy: 2.0, r: 13, baseVy: 2.0 },
      { type: 'meteor', x: 600, y: -80, vx: -0.25, vy: 2.2, r: 15, baseVy: 2.2 },
      { type: 'meteor', x: 900, y: -50, vx: 0.2, vy: 2.1, r: 14, baseVy: 2.1 },
      { type: 'meteor', x: 1200, y: -70, vx: -0.3, vy: 2.0, r: 16, baseVy: 2.0 },
      { type: 'meteor', x: 1500, y: -60, vx: 0.15, vy: 2.2, r: 13, baseVy: 2.2 },
      { type: 'meteor', x: 1800, y: -50, vx: -0.2, vy: 2.1, r: 15, baseVy: 2.1 },
      { type: 'meteor', x: 2100, y: -80, vx: 0.25, vy: 2.0, r: 14, baseVy: 2.0 },
      { type: 'meteor', x: 2400, y: -60, vx: -0.15, vy: 2.2, r: 16, baseVy: 2.2 },
      { type: 'meteor', x: 2700, y: -50, vx: 0.2, vy: 2.0, r: 13, baseVy: 2.0 },
    ],
    rotatingLasers: [
      { cx: 280, cy: 300, len: 110, speed: 0.022, phase: 0 },
      { cx: 620, cy: 200, len: 90, speed: -0.024, phase: 1.2 },
      { cx: 780, cy: 400, len: 100, speed: 0.02, phase: 2.4 },
      { cx: 1100, cy: 300, len: 105, speed: -0.022, phase: 0.6 },
      { cx: 1280, cy: 200, len: 95, speed: 0.024, phase: 1.8 },
      { cx: 1600, cy: 400, len: 100, speed: -0.02, phase: 3.0 },
      { cx: 1780, cy: 300, len: 110, speed: 0.022, phase: 0.9 },
      { cx: 2100, cy: 200, len: 90, speed: -0.024, phase: 2.1 },
      { cx: 2280, cy: 400, len: 105, speed: 0.02, phase: 1.5 },
      { cx: 2600, cy: 300, len: 100, speed: -0.022, phase: 0.3 },
    ],
    turrets: [
      { x: 600, y: 300, angle: Math.PI, rate: 100, timer: 0, bullets: [] },
      { x: 1000, y: 100, angle: Math.PI/2, rate: 90, timer: 0, bullets: [] },
      { x: 1420, y: 500, angle: -Math.PI/2, rate: 95, timer: 0, bullets: [] },
      { x: 1800, y: 300, angle: 0, rate: 100, timer: 0, bullets: [] },
      { x: 2200, y: 100, angle: Math.PI/2, rate: 88, timer: 0, bullets: [] },
      { x: 2560, y: 500, angle: -Math.PI/2, rate: 92, timer: 0, bullets: [] },
    ],
    triggers: [
      { x: 300, type: 'meteorShower', duration: 340, fired: false },
      { x: 700, type: 'robotSwarm', duration: 400, fired: false },
      { x: 1200, type: 'turretOverdrive', duration: 320, fired: false },
      { x: 1700, type: 'meteorShower', duration: 360, fired: false },
      { x: 2200, type: 'robotSwarm', duration: 420, fired: false },
      { x: 2600, type: 'turretOverdrive', duration: 340, fired: false },
    ],
    gravityTriggerX: 900,
  },
  {
    name: "Asteroid veins",
    goalX: 3000, goalY: 100, goalW: 40, goalH: 400,
    worldW: 3100,
    walls: [
      { x: 200, y: 100, w: 22, h: 400 },
      { x: 200, y: 0, w: 22, h: 40 },
      { x: 360, y: 0, w: 22, h: 300 },
      { x: 360, y: 500, w: 22, h: 100 },
      { x: 520, y: 200, w: 22, h: 400 },
      { x: 520, y: 0, w: 22, h: 140 },
      { x: 680, y: 0, w: 22, h: 280 },
      { x: 680, y: 420, w: 22, h: 180 },
      { x: 840, y: 160, w: 22, h: 440 },
      { x: 840, y: 0, w: 22, h: 100 },
      { x: 1000, y: 0, w: 22, h: 240 },
      { x: 1000, y: 380, w: 22, h: 220 },
      { x: 1160, y: 100, w: 22, h: 400 },
      { x: 1160, y: 0, w: 22, h: 40 },
      { x: 1320, y: 0, w: 22, h: 300 },
      { x: 1320, y: 500, w: 22, h: 100 },
      { x: 1480, y: 200, w: 22, h: 400 },
      { x: 1480, y: 0, w: 22, h: 140 },
      { x: 1640, y: 0, w: 22, h: 280 },
      { x: 1640, y: 420, w: 22, h: 180 },
      { x: 1800, y: 160, w: 22, h: 440 },
      { x: 1800, y: 0, w: 22, h: 100 },
      { x: 1960, y: 0, w: 22, h: 240 },
      { x: 1960, y: 380, w: 22, h: 220 },
      { x: 2120, y: 100, w: 22, h: 400 },
      { x: 2120, y: 0, w: 22, h: 40 },
      { x: 2280, y: 0, w: 22, h: 300 },
      { x: 2280, y: 500, w: 22, h: 100 },
      { x: 2440, y: 200, w: 22, h: 400 },
      { x: 2440, y: 0, w: 22, h: 140 },
      { x: 2600, y: 0, w: 22, h: 280 },
      { x: 2600, y: 420, w: 22, h: 180 },
      { x: 2760, y: 160, w: 22, h: 440 },
      { x: 2760, y: 0, w: 22, h: 100 },
    ],
    hazards: [
      { type: 'meteor', x: 260, y: -50, vx: 0.2, vy: 2.1, r: 14, baseVy: 2.1 },
      { type: 'meteor', x: 460, y: -60, vx: -0.25, vy: 2.3, r: 16, baseVy: 2.3 },
      { type: 'meteor', x: 660, y: -40, vx: 0.15, vy: 2.2, r: 13, baseVy: 2.2 },
      { type: 'meteor', x: 860, y: -70, vx: -0.2, vy: 2.1, r: 15, baseVy: 2.1 },
      { type: 'meteor', x: 1060, y: -50, vx: 0.25, vy: 2.3, r: 14, baseVy: 2.3 },
      { type: 'meteor', x: 1260, y: -60, vx: -0.15, vy: 2.2, r: 16, baseVy: 2.2 },
      { type: 'meteor', x: 1460, y: -40, vx: 0.2, vy: 2.1, r: 13, baseVy: 2.1 },
      { type: 'meteor', x: 1660, y: -70, vx: -0.25, vy: 2.3, r: 15, baseVy: 2.3 },
      { type: 'meteor', x: 1860, y: -50, vx: 0.15, vy: 2.2, r: 14, baseVy: 2.2 },
      { type: 'meteor', x: 2060, y: -60, vx: -0.2, vy: 2.1, r: 16, baseVy: 2.1 },
      { type: 'meteor', x: 2260, y: -40, vx: 0.25, vy: 2.3, r: 13, baseVy: 2.3 },
      { type: 'meteor', x: 2460, y: -70, vx: -0.15, vy: 2.2, r: 15, baseVy: 2.2 },
      { type: 'meteor', x: 2660, y: -50, vx: 0.2, vy: 2.1, r: 14, baseVy: 2.1 },
      { type: 'meteor', x: 2860, y: -60, vx: -0.25, vy: 2.3, r: 16, baseVy: 2.3 },
    ],
    rotatingLasers: [],
    turrets: [
      { x: 440, y: 100, angle: Math.PI/2, rate: 85, timer: 0, bullets: [] },
      { x: 760, y: 500, angle: -Math.PI/2, rate: 90, timer: 0, bullets: [] },
      { x: 1080, y: 100, angle: Math.PI/2, rate: 88, timer: 0, bullets: [] },
      { x: 1400, y: 500, angle: -Math.PI/2, rate: 84, timer: 0, bullets: [] },
      { x: 1720, y: 100, angle: Math.PI/2, rate: 88, timer: 0, bullets: [] },
      { x: 2040, y: 500, angle: -Math.PI/2, rate: 86, timer: 0, bullets: [] },
      { x: 2360, y: 100, angle: Math.PI/2, rate: 82, timer: 0, bullets: [] },
      { x: 2680, y: 500, angle: -Math.PI/2, rate: 84, timer: 0, bullets: [] },
    ],
    triggers: [
      { x: 300, type: 'robotSwarm', duration: 360, fired: false },
      { x: 700, type: 'meteorShower', duration: 340, fired: false },
      { x: 1200, type: 'turretOverdrive', duration: 320, fired: false },
      { x: 1700, type: 'robotSwarm', duration: 400, fired: false },
      { x: 2200, type: 'meteorShower', duration: 360, fired: false },
      { x: 2700, type: 'turretOverdrive', duration: 340, fired: false },
    ],
    gravityTriggerX: null,
  },
  {
    name: "The singularity",
    goalX: 3200, goalY: 240, goalW: 40, goalH: 120,
    worldW: 3300,
    walls: [
      { x: 220, y: 0, w: 22, h: 260 },
      { x: 220, y: 340, w: 22, h: 260 },
      { x: 380, y: 140, w: 22, h: 320 },
      { x: 380, y: 0, w: 22, h: 60 },
      { x: 540, y: 0, w: 22, h: 200 },
      { x: 540, y: 400, w: 22, h: 200 },
      { x: 700, y: 220, w: 22, h: 360 },
      { x: 700, y: 0, w: 22, h: 140 },
      { x: 860, y: 0, w: 22, h: 240 },
      { x: 860, y: 360, w: 22, h: 240 },
      { x: 1020, y: 160, w: 22, h: 440 },
      { x: 1020, y: 0, w: 22, h: 80 },
      { x: 1180, y: 0, w: 22, h: 300 },
      { x: 1180, y: 420, w: 22, h: 180 },
      { x: 1340, y: 200, w: 22, h: 400 },
      { x: 1340, y: 0, w: 22, h: 120 },
      { x: 1500, y: 0, w: 22, h: 260 },
      { x: 1500, y: 340, w: 22, h: 260 },
      { x: 1660, y: 140, w: 22, h: 320 },
      { x: 1660, y: 0, w: 22, h: 60 },
      { x: 1820, y: 0, w: 22, h: 200 },
      { x: 1820, y: 400, w: 22, h: 200 },
      { x: 1980, y: 220, w: 22, h: 360 },
      { x: 1980, y: 0, w: 22, h: 140 },
      { x: 2140, y: 0, w: 22, h: 240 },
      { x: 2140, y: 360, w: 22, h: 240 },
      { x: 2300, y: 160, w: 22, h: 440 },
      { x: 2300, y: 0, w: 22, h: 80 },
      { x: 2460, y: 0, w: 22, h: 300 },
      { x: 2460, y: 420, w: 22, h: 180 },
      { x: 2620, y: 200, w: 22, h: 400 },
      { x: 2620, y: 0, w: 22, h: 120 },
      { x: 2780, y: 0, w: 22, h: 260 },
      { x: 2780, y: 340, w: 22, h: 260 },
    ],
    hazards: [
      { type: 'meteor', x: 300, y: -50, vx: 0.2, vy: 2.2, r: 15, baseVy: 2.2 },
      { type: 'meteor', x: 600, y: -60, vx: -0.25, vy: 2.4, r: 16, baseVy: 2.4 },
      { type: 'meteor', x: 900, y: -40, vx: 0.15, vy: 2.3, r: 14, baseVy: 2.3 },
      { type: 'meteor', x: 1200, y: -70, vx: -0.2, vy: 2.2, r: 15, baseVy: 2.2 },
      { type: 'meteor', x: 1500, y: -50, vx: 0.25, vy: 2.4, r: 14, baseVy: 2.4 },
      { type: 'meteor', x: 1800, y: -60, vx: -0.15, vy: 2.3, r: 16, baseVy: 2.3 },
      { type: 'meteor', x: 2100, y: -40, vx: 0.2, vy: 2.2, r: 14, baseVy: 2.2 },
      { type: 'meteor', x: 2400, y: -70, vx: -0.25, vy: 2.4, r: 15, baseVy: 2.4 },
      { type: 'meteor', x: 2700, y: -50, vx: 0.15, vy: 2.3, r: 14, baseVy: 2.3 },
      { type: 'meteor', x: 3000, y: -60, vx: -0.2, vy: 2.2, r: 16, baseVy: 2.2 },
    ],
    rotatingLasers: [
      { cx: 300, cy: 300, len: 100, speed: 0.02, phase: 0 },
      { cx: 500, cy: 200, len: 90, speed: -0.022, phase: 1.5 },
      { cx: 780, cy: 400, len: 95, speed: 0.018, phase: 0.8 },
      { cx: 1100, cy: 300, len: 100, speed: -0.02, phase: 2.2 },
      { cx: 1400, cy: 200, len: 90, speed: 0.022, phase: 1.1 },
      { cx: 1700, cy: 400, len: 95, speed: -0.018, phase: 0.4 },
      { cx: 2000, cy: 300, len: 100, speed: 0.02, phase: 2.5 },
      { cx: 2300, cy: 200, len: 90, speed: -0.022, phase: 1.8 },
      { cx: 2600, cy: 400, len: 95, speed: 0.018, phase: 0.6 },
      { cx: 2900, cy: 300, len: 100, speed: -0.02, phase: 2.0 },
    ],
    turrets: [
      { x: 460, y: 80, angle: Math.PI/2, rate: 80, timer: 0, bullets: [] },
      { x: 780, y: 520, angle: -Math.PI/2, rate: 85, timer: 0, bullets: [] },
      { x: 1100, y: 80, angle: Math.PI/2, rate: 82, timer: 0, bullets: [] },
      { x: 1420, y: 520, angle: -Math.PI/2, rate: 80, timer: 0, bullets: [] },
      { x: 1740, y: 80, angle: Math.PI/2, rate: 82, timer: 0, bullets: [] },
      { x: 2060, y: 520, angle: -Math.PI/2, rate: 80, timer: 0, bullets: [] },
      { x: 2380, y: 80, angle: Math.PI/2, rate: 82, timer: 0, bullets: [] },
      { x: 2700, y: 520, angle: -Math.PI/2, rate: 80, timer: 0, bullets: [] },
      { x: 3000, y: 80, angle: Math.PI/2, rate: 82, timer: 0, bullets: [] },
    ],
    triggers: [
      { x: 300, type: 'meteorShower', duration: 360, fired: false },
      { x: 700, type: 'turretOverdrive', duration: 320, fired: false },
      { x: 1100, type: 'robotSwarm', duration: 420, fired: false },
      { x: 1500, type: 'meteorShower', duration: 380, fired: false },
      { x: 1900, type: 'turretOverdrive', duration: 340, fired: false },
      { x: 2300, type: 'robotSwarm', duration: 420, fired: false },
      { x: 2700, type: 'meteorShower', duration: 360, fired: false },
      { x: 3100, type: 'turretOverdrive', duration: 320, fired: false },
    ],
    gravityTriggerX: 400,
  },
];

let sectorIndex = 0;
let sector = null;
let time = 0;
let deaths = 0;
let gameRunning = false;
let gameWon = false;
let paused = false;
let gravityActive = false;
let alertTimeout = null;

let score = 0;
let combo = 1;
let comboDecayTimer = 0;
const MAX_COMBO = 8;
let screenShake = 0;
let hitstop = 0;

let camX = 0;
const CAM_LOOKAHEAD = 0.35;

let rotLasers = [];
let particles = [];
let pickups = [];

function showAlert(text, color = '#ffd36b') {
  alertEl.textContent = text;
  alertEl.style.color = color;
  alertEl.classList.add('show');
  if (alertTimeout) clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => alertEl.classList.remove('show'), 2200);
}

function addScore(pts) {
  score += pts * combo;
  document.getElementById('score').textContent = score;
  combo = Math.min(MAX_COMBO, combo + 1);
  const comboEl = document.getElementById('combo');
  comboEl.textContent = 'x' + combo;
  comboEl.classList.remove('pulse');
  void comboEl.offsetWidth;
  comboEl.classList.add('pulse');
  comboDecayTimer = 180;
  const pop = document.getElementById('comboPop');
  pop.textContent = '+' + (pts * combo);
  pop.classList.remove('show');
  void pop.offsetWidth;
  pop.classList.add('show');
  clearTimeout(pop._t);
  pop._t = setTimeout(() => pop.classList.remove('show'), 500);
}

function shake(amount) { screenShake = Math.max(screenShake, amount); }

function spawnPickup() {
  if (!sector) return;
  const worldW = sector.worldW || W;
  for (let tries = 0; tries < 30; tries++) {
    const x = rand(clamp(camX + 80, 80, worldW - 80), clamp(camX + W - 80, 80, worldW - 80));
    const y = rand(80, H - 80);
    let bad = false;
    for (const w of sector.walls) {
      if (x > w.x - 20 && x < w.x + w.w + 20 && y > w.y - 20 && y < w.y + w.h + 20) { bad = true; break; }
    }
    if (bad) continue;
    if (dist(x, y, ship.x, ship.y) < 120) continue;
    pickups.push({ x, y, r: 10, phase: rand(0, Math.PI*2), life: 600 });
    return;
  }
}

function loadSector(i) {
  sectorIndex = i;
  sector = SECTORS[i];
  resetShip();
  camX = 0;
  rotLasers = sector.rotatingLasers.map(l => ({ ...l, angle: l.phase }));
  sector.turrets.forEach(t => { t.timer = 0; t.bullets = []; });
  sector.hazards.forEach(m => { if (m.baseVy) m.vy = m.baseVy; });
  sector.triggers.forEach(t => t.fired = false);
  particles.length = 0;
  pickups.length = 0;
  effects.robots = [];
  effects.meteorShowerTimer = 0;
  effects.meteorSpeedMultiplier = 1;
  effects.turretOverdriveTimer = 0;
  effects.robotSwarmTimer = 0;

  if (i === 5) gravityActive = true;
  else if (i === 0) gravityActive = false;
  if (i === 3) gravityActive = false;

  for (let k = 0; k < 4; k++) spawnPickup();

  document.getElementById('sector').textContent = i + 1;
}

function respawn() {
  if (!gameRunning || paused) return;
  deaths++;
  document.getElementById('deaths').textContent = deaths;
  resetShip();
}

const pauseBtn = document.getElementById('pauseBtn');
function togglePause() {
  if (!gameRunning) return;
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  if (paused) {
    showOverlay("Paused", "Press P or click Resume to continue.", "Resume");
  } else {
    hideOverlay();
  }
}
pauseBtn.addEventListener('click', togglePause);

function spawnRobot() {
  if (!sector) return;
  const worldW = sector.worldW || W;
  const edge = Math.floor(Math.random() * 4);
  let x, y;
  if (edge === 0) { x = rand(40, worldW - 40); y = -20; }
  else if (edge === 1) { x = camX + W + 20; y = rand(40, H - 40); }
  else if (edge === 2) { x = rand(40, worldW - 40); y = H + 20; }
  else { x = camX - 20; y = rand(40, H - 40); }
  effects.robots.push({
    x, y, vx: 0, vy: 0, r: 13,
    speed: 1.4 + Math.random() * 0.8,
    hp: 1, phase: Math.random() * Math.PI * 2,
  });
}

function updateRobots(dt) {
  if (!ship.alive) return;
  for (let i = effects.robots.length - 1; i >= 0; i--) {
    const rb = effects.robots[i];
    const dx = ship.x - rb.x;
    const dy = ship.y - rb.y;
    const d = Math.hypot(dx, dy) || 0.001;
    rb.vx = (dx / d) * rb.speed;
    rb.vy = (dy / d) * rb.speed;
    rb.phase += 0.1;
    rb.vx += Math.cos(rb.phase) * 0.3;
    rb.vy += Math.sin(rb.phase * 1.3) * 0.3;
    rb.x += rb.vx;
    rb.y += rb.vy;

    for (const w of sector.walls) {
      if (rb.x + rb.r > w.x && rb.x - rb.r < w.x + w.w &&
          rb.y + rb.r > w.y && rb.y - rb.r < w.y + w.h) {
        const cx = clamp(rb.x, w.x, w.x + w.w);
        const cy = clamp(rb.y, w.y, w.y + w.h);
        const ddx = rb.x - cx, ddy = rb.y - cy;
        const dd = Math.hypot(ddx, ddy) || 0.001;
        rb.x = cx + (ddx / dd) * rb.r;
        rb.y = cy + (ddy / dd) * rb.r;
      }
    }

    if (isVulnerable() && dist(rb.x, rb.y, ship.x, ship.y) < rb.r + ship.r) {
      killShip();
      return;
    }
  }
}

function update(dt) {
  if (!gameRunning || paused) return;
  time += dt / 1000;
  document.getElementById('time').textContent = time.toFixed(1);

  if (!ship.alive) return;
  if (ship.invuln > 0) ship.invuln--;
  if (ship.dashCooldown > 0) ship.dashCooldown--;
  if (ship.dashActive > 0) ship.dashActive--;
  if (ship.nearMissCd > 0) ship.nearMissCd--;

  if (comboDecayTimer > 0) {
    comboDecayTimer--;
    if (comboDecayTimer === 0) {
      combo = 1;
      document.getElementById('combo').textContent = 'x1';
    }
  }

  const dashPct = 1 - ship.dashCooldown / ship.dashMaxCooldown;
  const dashFill = document.getElementById('dashFill');
  dashFill.style.width = (dashPct * 100) + '%';
  dashFill.classList.toggle('empty', ship.dashCooldown > 0);

  if (effects.meteorShowerTimer > 0) {
    effects.meteorShowerTimer--;
    effects.meteorSpeedMultiplier = 2.4;
    if (effects.meteorShowerTimer === 0) effects.meteorSpeedMultiplier = 1;
  }
  if (effects.turretOverdriveTimer > 0) effects.turretOverdriveTimer--;
  if (effects.robotSwarmTimer > 0) {
    effects.robotSwarmTimer--;
    if (effects.robotSwarmTimer % 40 === 0) spawnRobot();
  }

  for (const tr of sector.triggers) {
    if (!tr.fired && ship.x >= tr.x) {
      tr.fired = true;
      if (tr.type === 'meteorShower') {
        effects.meteorShowerTimer = tr.duration;
        effects.meteorSpeedMultiplier = 2.4;
        showAlert('Meteor shower', '#ffa060');
      } else if (tr.type === 'turretOverdrive') {
        effects.turretOverdriveTimer = tr.duration;
        showAlert('Turret overdrive', '#ff6a88');
      } else if (tr.type === 'robotSwarm') {
        effects.robotSwarmTimer = tr.duration;
        showAlert('Robot swarm', '#b488ff');
      }
    }
  }

  if (sector.gravityTriggerX !== null && !gravityActive && ship.x >= sector.gravityTriggerX) {
    gravityActive = true;
    showAlert('Gravity field engaged', '#66ddff');
  }

  const accel = ship.thrustPower;
  if (keys['ArrowLeft'])  ship.vx -= accel;
  if (keys['ArrowRight']) ship.vx += accel;
  if (keys['ArrowUp'])    ship.vy -= accel;
  if (keys['ArrowDown'])  ship.vy += accel;

  if (gravityActive) ship.vy += effects.gravityStrength;

  ship.vx *= ship.drag;
  ship.vy *= ship.drag;

  const sp = Math.hypot(ship.vx, ship.vy);
  const maxSp = ship.maxSpeed + (gravityActive ? 1.5 : 0);
  if (sp > maxSp) {
    ship.vx = (ship.vx / sp) * maxSp;
    ship.vy = (ship.vy / sp) * maxSp;
  }

  ship.x += ship.vx;
  ship.y += ship.vy;

  if (sp > 0.3) {
    const targetAngle = Math.atan2(ship.vy, ship.vx);
    let diff = targetAngle - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.angle += diff * 0.18;
  } else {
    let diff = 0 - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.angle += diff * 0.08;
  }

  ship.trail.push({ x: ship.x, y: ship.y, a: 1 });
  if (ship.trail.length > 20) ship.trail.shift();
  ship.trail.forEach(t => t.a *= 0.88);

  const worldW = sector.worldW || W;
  if (ship.x < ship.r) { ship.x = ship.r; ship.vx *= -0.4; }
  if (ship.x > worldW - ship.r) { ship.x = worldW - ship.r; ship.vx *= -0.4; }
  if (ship.y < ship.r) { ship.y = ship.r; ship.vy *= -0.4; }
  if (ship.y > H - ship.r) { ship.y = H - ship.r; ship.vy *= -0.4; }

  for (const w of sector.walls) resolveCircleRect(ship, w);

  for (const l of rotLasers) {
    l.angle += l.speed;
    const ex = l.cx + Math.cos(l.angle) * l.len;
    const ey = l.cy + Math.sin(l.angle) * l.len;
    if (isVulnerable() && lineCircle(l.cx, l.cy, ex, ey, ship.x, ship.y, ship.r + 2)) {
      killShip(); return;
    }
  }

  for (const m of sector.hazards) {
    if (m.type !== 'meteor') continue;
    const vy = m.baseVy * effects.meteorSpeedMultiplier;
    m.y += vy;
    m.x += m.vx;
    if (m.y > H + 60) { m.y = -60; m.x = rand(40, worldW - 40); }
    if (m.x < -60) m.x = worldW + 60;
    if (m.x > worldW + 60) m.x = -60;
    const d = dist(m.x, m.y, ship.x, ship.y);
    if (isVulnerable() && d < m.r + ship.r) { killShip(); return; }
    if (isVulnerable() && d < m.r + ship.r + 14 && ship.nearMissCd <= 0) {
      ship.nearMissCd = 30;
      addScore(5);
    }
  }

  for (const t of sector.turrets) {
    const rate = effects.turretOverdriveTimer > 0 ? Math.max(15, t.rate / 4) : t.rate;
    const bulletSpeed = effects.turretOverdriveTimer > 0 ? 5.0 : 3.4;
    t.timer++;
    if (t.timer >= rate) {
      t.timer = 0;
      t.bullets.push({
        x: t.x, y: t.y,
        vx: Math.cos(t.angle) * bulletSpeed,
        vy: Math.sin(t.angle) * bulletSpeed,
        life: 320,
      });
    }
    for (let i = t.bullets.length - 1; i >= 0; i--) {
      const b = t.bullets[i];
      b.x += b.vx; b.y += b.vy; b.life--;
      if (b.life <= 0 || b.x < -20 || b.x > worldW + 20 || b.y < -20 || b.y > H + 20) {
        t.bullets.splice(i, 1); continue;
      }
      let hitWall = false;
      for (const w of sector.walls) {
        if (b.x > w.x && b.x < w.x + w.w && b.y > w.y && b.y < w.y + w.h) {
          hitWall = true; break;
        }
      }
      if (hitWall) { t.bullets.splice(i, 1); continue; }
      if (isVulnerable() && dist(b.x, b.y, ship.x, ship.y) < ship.r + 3) {
        killShip(); return;
      }
    }
  }

  updateRobots(dt);

  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.phase += 0.1;
    p.life--;
    if (p.life <= 0) { pickups.splice(i, 1); continue; }
    if (dist(p.x, p.y, ship.x, ship.y) < p.r + ship.r + 2) {
      addScore(20);
      ship.dashCooldown = 0;
      for (let k = 0; k < 10; k++) {
        particles.push({
          x: p.x, y: p.y,
          vx: rand(-4, 4), vy: rand(-4, 4),
          life: 25 + rand(0, 20), maxLife: 45,
          color: '#a0ffcc', size: rand(1, 2.5),
        });
      }
      pickups.splice(i, 1);
      if (Math.random() < 0.6) setTimeout(spawnPickup, 2000);
      continue;
    }
  }
  if (pickups.length < 2 && Math.random() < 0.005) spawnPickup();

  const camTarget = clamp(ship.x - W * 0.5 + ship.vx * W * CAM_LOOKAHEAD * 0.1, 0, worldW - W);
  camX += (camTarget - camX) * 0.08;

  const g = sector;
  if (ship.x + ship.r > g.goalX && ship.x - ship.r < g.goalX + g.goalW &&
      ship.y + ship.r > g.goalY && ship.y - ship.r < g.goalY + g.goalH) {
    if (sectorIndex < SECTORS.length - 1) {
      loadSector(sectorIndex + 1);
    } else {
      gameWon = true;
      gameRunning = false;
      showOverlay(
        "Escaped",
        `You cleared the belt in ${time.toFixed(1)}s with ${deaths} death${deaths === 1 ? '' : 's'} · ${score} points`,
        "Play again"
      );
    }
  }
}

function resolveCircleRect(c, r) {
  const nx = clamp(c.x, r.x, r.x + r.w);
  const ny = clamp(c.y, r.y, r.y + r.h);
  const dx = c.x - nx, dy = c.y - ny;
  const d2 = dx*dx + dy*dy;
  if (d2 < c.r * c.r) {
    const d = Math.sqrt(d2) || 0.0001;
    const overlap = c.r - d;
    const ux = dx / d, uy = dy / d;
    c.x += ux * overlap;
    c.y += uy * overlap;
    const dot = c.vx * ux + c.vy * uy;
    if (dot < 0) {
      c.vx -= 1.6 * dot * ux;
      c.vy -= 1.6 * dot * uy;
      c.vx *= 0.5;
      c.vy *= 0.5;
    }
  }
}

function killShip() {
  if (!ship.alive || ship.invuln > 0 || ship.dashActive > 0) return;
  ship.alive = false;
  shake(14);
  hitstop = 8;
  combo = 1;
  comboDecayTimer = 0;
  document.getElementById('combo').textContent = 'x1';
  for (let i = 0; i < 28; i++) {
    particles.push({
      x: ship.x, y: ship.y,
      vx: rand(-5, 5), vy: rand(-5, 5),
      life: 40 + rand(0, 30),
      maxLife: 70,
      color: ['#ff6644','#ffaa33','#ff4466','#88ccff'][i % 4],
      size: rand(1.5, 3.5),
    });
  }
  setTimeout(() => {
    if (gameRunning && !paused) {
      deaths++;
      document.getElementById('deaths').textContent = deaths;
      resetShip();
    }
  }, 700);
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.96; p.vy *= 0.96;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

let bgStars = [];
for (let i = 0; i < 260; i++) {
  bgStars.push({
    x: rand(0, W), y: rand(0, H),
    s: rand(0.4, 1.6),
    p: rand(0, Math.PI * 2),
    sp: rand(0.005, 0.02),
  });
}

function draw(t) {
  const grad = ctx.createRadialGradient(W/2, H/2, 100, W/2, H/2, W*0.8);
  grad.addColorStop(0, '#0a1224');
  grad.addColorStop(1, '#020409');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (gravityActive) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 30; i++) {
      const gx = (i * 47 + (t * 1.5) % 47) % W;
      const gy = ((t * 2) + i * 23) % H;
      ctx.strokeStyle = '#66ddff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const s of bgStars) {
    const tw = 0.5 + 0.5 * Math.sin(t * s.sp + s.p);
    ctx.fillStyle = `rgba(180, 210, 255, ${0.15 + tw * 0.5})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!sector) return;

  ctx.save();
  ctx.translate(-camX, 0);

  const g = sector;
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.08);
  ctx.save();
  ctx.shadowBlur = 25;
  ctx.shadowColor = `rgba(120, 255, 180, ${0.6 + pulse * 0.4})`;
  ctx.fillStyle = `rgba(80, 220, 140, ${0.15 + pulse * 0.15})`;
  ctx.fillRect(g.goalX, g.goalY, g.goalW, g.goalH);
  ctx.strokeStyle = `rgba(120, 255, 180, ${0.5 + pulse * 0.4})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(g.goalX + 0.5, g.goalY + 0.5, g.goalW - 1, g.goalH - 1);
  ctx.fillStyle = `rgba(160, 255, 200, ${0.6 + pulse * 0.4})`;
  for (let y = g.goalY + 20; y < g.goalY + g.goalH - 20; y += 26) {
    ctx.beginPath();
    ctx.moveTo(g.goalX + 8, y);
    ctx.lineTo(g.goalX + 20, y + 8);
    ctx.lineTo(g.goalX + 8, y + 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  for (const w of sector.walls) {
    if (w.x + w.w < camX - 50 || w.x > camX + W + 50) continue;
    ctx.save();
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(100, 140, 220, 0.5)';
    ctx.fillStyle = '#1a2a44';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = '#2a3f5e';
    ctx.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
    ctx.strokeStyle = 'rgba(140, 180, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    ctx.restore();
  }

  for (const l of rotLasers) {
    if (l.cx < camX - 200 || l.cx > camX + W + 200) continue;
    const ex = l.cx + Math.cos(l.angle) * l.len;
    const ey = l.cy + Math.sin(l.angle) * l.len;
    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff2a6d';
    ctx.strokeStyle = 'rgba(255, 42, 109, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(l.cx, l.cy); ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 180, 210, 0.95)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(l.cx, l.cy); ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = '#ffb0c8';
    ctx.beginPath();
    ctx.arc(l.cx, l.cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const showerActive = effects.meteorShowerTimer > 0;
  for (const m of sector.hazards) {
    if (m.type !== 'meteor') continue;
    if (m.x < camX - 100 || m.x > camX + W + 100) continue;
    ctx.save();
    const tailMult = showerActive ? 4 : 2.5;
    const tailGrad = ctx.createRadialGradient(m.x, m.y - m.baseVy * 4, 0, m.x, m.y, m.r * tailMult);
    tailGrad.addColorStop(0, showerActive ? 'rgba(255, 100, 40, 0.8)' : 'rgba(255, 140, 60, 0.5)');
    tailGrad.addColorStop(1, 'rgba(255, 140, 60, 0)');
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r * tailMult, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = showerActive ? 30 : 20;
    ctx.shadowColor = showerActive ? '#ff4400' : '#ff8833';
    ctx.fillStyle = showerActive ? '#6a3020' : '#5a4030';
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.arc(m.x - m.r*0.3, m.y - m.r*0.2, m.r*0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(m.x + m.r*0.35, m.y + m.r*0.25, m.r*0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = showerActive ? '#ffcc44' : '#ffaa55';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const overdrive = effects.turretOverdriveTimer > 0;
  for (const tur of sector.turrets) {
    if (tur.x < camX - 80 || tur.x > camX + W + 80) continue;
    ctx.save();
    ctx.shadowBlur = overdrive ? 25 : 15;
    ctx.shadowColor = overdrive ? '#ff2266' : '#ff4466';
    ctx.fillStyle = overdrive ? '#5a1030' : '#3a2030';
    ctx.beginPath();
    ctx.arc(tur.x, tur.y, overdrive ? 16 : 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = overdrive ? '#ff2266' : '#ff6688';
    ctx.lineWidth = overdrive ? 6 : 5;
    ctx.beginPath();
    ctx.moveTo(tur.x, tur.y);
    ctx.lineTo(tur.x + Math.cos(tur.angle) * 22, tur.y + Math.sin(tur.angle) * 22);
    ctx.stroke();
    ctx.fillStyle = overdrive ? '#ffddaa' : '#ffaacc';
    ctx.beginPath();
    ctx.arc(tur.x, tur.y, overdrive ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const b of tur.bullets) {
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = overdrive ? '#ffdd44' : '#ff4466';
      ctx.fillStyle = overdrive ? '#ffeeaa' : '#ffddee';
      ctx.beginPath();
      ctx.arc(b.x, b.y, overdrive ? 3.5 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (const rb of effects.robots) {
    if (rb.x < camX - 80 || rb.x > camX + W + 80) continue;
    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#a060ff';
    ctx.translate(rb.x, rb.y);
    ctx.rotate(Math.sin(t * 0.05 + rb.phase) * 0.4);
    ctx.fillStyle = '#5a2a90';
    ctx.beginPath();
    ctx.arc(0, 0, rb.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c090ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rb.r * 0.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffdd44';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a060ff';
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + t * 0.08;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rb.r, Math.sin(a) * rb.r);
      ctx.lineTo(Math.cos(a) * (rb.r + 6), Math.sin(a) * (rb.r + 6));
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const p of pickups) {
    if (p.x < camX - 40 || p.x > camX + W + 40) continue;
    const pl = 0.6 + 0.4 * Math.sin(p.phase);
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#a0ffcc';
    ctx.fillStyle = `rgba(120, 255, 180, ${0.25 + pl * 0.3})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 6 * pl, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0fff0';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - p.r);
    ctx.lineTo(p.x + p.r, p.y);
    ctx.lineTo(p.x, p.y + p.r);
    ctx.lineTo(p.x - p.r, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (ship.alive) {
    for (let i = 0; i < ship.trail.length; i++) {
      const tr = ship.trail[i];
      ctx.fillStyle = `rgba(100, 180, 255, ${tr.a * 0.4})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 3 * tr.a, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    if ((ship.invuln > 0 && Math.floor(ship.invuln / 6) % 2 === 0) || ship.dashActive > 0) {
      ctx.globalAlpha = 0.45;
    }

    ctx.shadowBlur = ship.dashActive > 0 ? 35 : 20;
    ctx.shadowColor = ship.dashActive > 0 ? '#a0f0ff' : '#3a9eff';

    const flameLen = 8 + Math.random() * 6 + (ship.dashActive > 0 ? 12 : 0);
    const flameGrad = ctx.createLinearGradient(-18, 0, -18 - flameLen, 0);
    flameGrad.addColorStop(0, 'rgba(255, 200, 100, 0.95)');
    flameGrad.addColorStop(0.5, 'rgba(255, 120, 50, 0.7)');
    flameGrad.addColorStop(1, 'rgba(255, 60, 30, 0)');
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-18 - flameLen, 0);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4aa0ff';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#a0d0ff';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0f0ff';
    ctx.shadowColor = '#a0d0ff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(2, 0, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore(); 

  drawEffectBar();
}

function drawEffectBar() {
  const items = [];
  if (effects.meteorShowerTimer > 0) items.push({ label: 'Meteor shower', t: effects.meteorShowerTimer, max: 360, c: '#ffa060' });
  if (effects.turretOverdriveTimer > 0) items.push({ label: 'Turret overdrive', t: effects.turretOverdriveTimer, max: 300, c: '#ff6a88' });
  if (effects.robotSwarmTimer > 0) items.push({ label: 'Robot swarm', t: effects.robotSwarmTimer, max: 420, c: '#b488ff' });
  if (gravityActive) items.push({ label: 'Gravity', t: 1, max: 1, c: '#66ddff' });

  let x = W / 2 - (items.length * 140) / 2;
  for (const it of items) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 15, 25, 0.8)';
    ctx.fillRect(x, 60, 130, 16);
    ctx.fillStyle = it.c;
    const w = it.max === 1 ? 130 : (it.t / it.max) * 130;
    ctx.fillRect(x, 60, w, 16);
    ctx.fillStyle = '#fff';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(it.label, x + 65, 72);
    ctx.restore();
    x += 140;
  }
}

const overlay = document.getElementById('overlay');
const ovTitle = document.getElementById('ovTitle');
const ovSub = document.getElementById('ovSub');
const ovBtn = document.getElementById('ovBtn');

function showOverlay(title, sub, btnText) {
  ovTitle.textContent = title;
  ovSub.innerHTML = sub;
  ovBtn.textContent = btnText;
  overlay.classList.add('show');
}
function hideOverlay() { overlay.classList.remove('show'); }

ovBtn.addEventListener('click', () => {
  if (paused) { togglePause(); return; }
  hideOverlay();
  deaths = 0;
  time = 0;
  score = 0;
  combo = 1;
  comboDecayTimer = 0;
  gameWon = false;
  paused = false;
  gravityActive = false;
  pauseBtn.textContent = 'Pause';
  document.getElementById('deaths').textContent = '0';
  document.getElementById('time').textContent = '0.0';
  document.getElementById('score').textContent = '0';
  document.getElementById('combo').textContent = 'x1';
  particles.length = 0;
  pickups.length = 0;
  loadSector(0);
  gameRunning = true;
});

let lastT = performance.now();
function loop(now) {
  const rawDt = Math.min(now - lastT, 50);
  lastT = now;
  let dt = rawDt;
  if (hitstop > 0) { hitstop--; dt = 0; }
  const t = now * 0.06;

  if (gameRunning && !paused && dt > 0) update(dt);
  updateParticles();

  ctx.save();
  if (screenShake > 0.3) {
    ctx.translate(rand(-screenShake, screenShake), rand(-screenShake, screenShake));
    screenShake *= 0.88;
  } else {
    screenShake = 0;
  }
  draw(t);
  ctx.restore();

  if (gameRunning && sector && !paused) {
    ctx.save();
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(140, 170, 210, 0.55)';
    ctx.textAlign = 'center';
    ctx.fillText(sector.name, W / 2, H - 26);
    ctx.restore();
  }

  requestAnimationFrame(loop);
}

loadSector(0);
showOverlay(
  "Starfarer",
  "Six sectors, one run. Thread the belt.<br><br>" +
  "Collect green cells · near-miss meteors for combo · " +
  "<b>Space</b> to dash with brief invulnerability<br><br>" +
  "Gravity shifts in sectors 2, 4, and 6 — you can dash against it.",
  "Launch"
);
requestAnimationFrame(loop);

})();