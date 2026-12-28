// One canvas over every page: dust and a few small falling leaves, fireflies in the credits.
const COLORS = ['#a9774f', '#8a5a3c', '#cfa883', '#b98a66', '#e0c4a4'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('#air'), draw = canvas.getContext('2d');
let leaves = [], lights = [], mode = '', last = 0, nextLeaf = 0;

// A firefly's soft light, drawn once.
const halo = document.createElement('canvas');
halo.width = halo.height = 64;
const light = halo.getContext('2d'), fall = light.createRadialGradient(32, 32, 0, 32, 32, 32);
fall.addColorStop(0, 'rgba(255,217,138,.7)');
fall.addColorStop(1, 'rgba(255,217,138,0)');
light.fillStyle = fall;
light.fillRect(0, 0, 64, 64);

function fit() {
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  draw.setTransform(ratio, 0, 0, ratio, 0, 0);
}
fit();
addEventListener('resize', fit);

const addLeaf = y => leaves.push({
  x: Math.random() * innerWidth * 1.15, y, life: 0, size: 3 + Math.random() * 3.4, turn: Math.random() * 6, pace: 0.7 + Math.random() * 0.6,
  spin: (Math.random() - 0.5) * 2.4, flip: Math.random() * 6, color: COLORS[Math.floor(Math.random() * COLORS.length)],
});

// Few enough to stay light: about 24 on a computer, 11 on a phone.
const amount = () => Math.round(Math.min(24, 7 + innerWidth / 85));

export function air(next) {
  if (next === mode) return;
  mode = calm.matches ? '' : next;
  lights = mode ? Array.from({ length: mode === 'leaves' ? 34 : 30 }, () => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * 6, pace: 0.4 + Math.random(), size: 0.8 + Math.random() * 1.5,
  })) : [];
  if (mode === 'leaves') while (leaves.length < amount() * 0.7) addLeaf(Math.random() * innerHeight);
}

function paintLeaf(l) {
  draw.save();
  draw.globalAlpha = Math.min(0.85, l.life * 1.5, (innerHeight - l.y) / 90);
  if (draw.globalAlpha <= 0) return draw.restore();
  draw.translate(l.x, l.y);
  draw.rotate(l.turn);
  draw.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(l.life * 1.5 + l.flip)));
  draw.fillStyle = l.color;
  draw.beginPath();
  draw.moveTo(-l.size, 0);
  draw.quadraticCurveTo(0, -l.size, l.size, 0);
  draw.quadraticCurveTo(0, l.size, -l.size, 0);
  draw.fill();
  draw.lineWidth = 0.7;
  draw.strokeStyle = 'rgba(42,24,16,.45)';
  draw.beginPath();
  draw.moveTo(-l.size * 1.4, 0);
  draw.lineTo(l.size * 0.7, 0);
  draw.stroke();
  draw.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  draw.clearRect(0, 0, innerWidth, innerHeight);
  if (mode === 'leaves' && leaves.length < amount() && now > nextLeaf) {
    nextLeaf = now + 350 + Math.random() * 700;
    addLeaf(-12);
  }
  leaves = mode === 'leaves' ? leaves.filter(l => l.y < innerHeight) : [];
  for (const l of leaves) {
    l.life += dt;
    l.x += (-14 + Math.sin(l.life * 1.1 + l.flip) * 26) * dt * l.pace;
    l.y += 38 * dt * l.pace;
    l.turn += l.spin * dt;
    paintLeaf(l);
  }
  const t = now / 1000, dust = mode === 'leaves';
  for (const p of lights) {
    const x = ((p.x + Math.sin(t * 0.13 * p.pace + p.phase) * 0.06 + 1) % 1) * innerWidth;
    const y = ((p.y - (dust ? t * 0.012 * p.pace : 0) + Math.sin(t * 0.21 * p.pace + p.phase) * 0.05 + 100) % 1) * innerHeight;
    const glow = dust ? 0.35 : Math.max(0, Math.sin(t * p.pace * 1.6 + p.phase));
    draw.globalAlpha = glow * 0.6;
    draw.fillStyle = dust ? '#fff0dc' : '#ffd98a';
    if (!dust) draw.drawImage(halo, x - p.size * 9, y - p.size * 9, p.size * 18, p.size * 18);
    draw.globalAlpha = glow;
    draw.beginPath(); draw.arc(x, y, p.size, 0, 7); draw.fill();
  }
  draw.globalAlpha = 1;
}
requestAnimationFrame(frame);
