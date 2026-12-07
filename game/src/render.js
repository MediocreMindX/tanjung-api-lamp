// The painter: one dusk scene on a 2D canvas, drawn fresh every frame.
// Sky, sea, lighthouse, cottage, jetty, two characters, glowing hotspots,
// inventory strip, dialogue box, title and end screens. No images, no WebGL.
import { INVENTORY_SLOTS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { HOTSPOTS, ITEMS } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, '#241a4e');
    g.addColorStop(0.45, '#6e3560');
    g.addColorStop(0.8, '#d96a4a');
    g.addColorStop(1, '#f2a35e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_WIDTH, 330);
    // Stars fading in as dusk deepens.
    ctx.fillStyle = 'rgba(255,255,240,0.9)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 317) % 1280;
      const y = (i * 173) % 150;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Low sun, half sunk behind the sea.
    const sg = ctx.createRadialGradient(940, 268, 8, 940, 268, 120);
    sg.addColorStop(0, 'rgba(255,214,140,0.95)');
    sg.addColorStop(0.4, 'rgba(255,150,80,0.55)');
    sg.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(800, 130, 280, 200);
    ctx.fillStyle = '#ffd98c';
    ellipse(ctx, 940, 272, 46, 30);
    // Slow clouds.
    ctx.fillStyle = 'rgba(90,50,90,0.55)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + t * 6) % 1500) - 120;
      ellipse(ctx, cx, 70 + i * 42, 110, 16);
      ellipse(ctx, cx + 60, 78 + i * 42, 80, 13);
    }
  }

  function drawSea(t) {
    const g = ctx.createLinearGradient(0, 330, 0, 500);
    g.addColorStop(0, '#274b6d');
    g.addColorStop(1, '#10233d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 330, VIEW_WIDTH, 170);
    // Sun glitter on the water.
    ctx.strokeStyle = 'rgba(255,190,110,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const y = 350 + i * 20;
      const w = 60 + i * 22;
      const x = 940 - w / 2 + Math.sin(t * 1.3 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.stroke();
    }
    // Wave strokes.
    ctx.strokeStyle = 'rgba(180,220,255,0.18)';
    for (let i = 0; i < 9; i += 1) {
      const y = 345 + i * 17;
      ctx.beginPath();
      for (let x = 0; x <= VIEW_WIDTH; x += 32) {
        const yy = y + Math.sin(x / 90 + t + i) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Distant cape silhouette.
    ctx.fillStyle = '#1a2b4a';
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.lineTo(0, 300);
    ctx.lineTo(120, 268);
    ctx.lineTo(240, 300);
    ctx.lineTo(330, 330);
    ctx.closePath();
    ctx.fill();
    // A ship waiting out at sea for the lamp, tiny lantern at its mast.
    ctx.fillStyle = '#14203a';
    ctx.beginPath();
    ctx.moveTo(168, 372);
    ctx.lineTo(232, 372);
    ctx.lineTo(222, 384);
    ctx.lineTo(178, 384);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(198, 340, 4, 32);
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath();
    ctx.arc(200, 336, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGround() {
    // Sandy shore and the path up to the cottage.
    const g = ctx.createLinearGradient(0, 480, 0, VIEW_HEIGHT);
    g.addColorStop(0, '#8a6b4a');
    g.addColorStop(1, '#5d4630');
    ctx.fillStyle = g;
    ctx.fillRect(0, 480, VIEW_WIDTH, 240);
    ctx.fillStyle = '#a8875f';
    ctx.beginPath();
    ctx.moveTo(560, 720);
    ctx.lineTo(660, 500);
    ctx.lineTo(760, 500);
    ctx.lineTo(860, 720);
    ctx.closePath();
    ctx.fill();
    // Tufts of grass.
    ctx.strokeStyle = '#4a6b3a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 137) % 1280;
      const y = 500 + ((i * 61) % 200);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 10);
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 8, y - 9);
      ctx.stroke();
    }
  }

  function drawLighthouse(state, t) {
    const lit = state.flags.lampLit;
    // Rocky point.
    ctx.fillStyle = '#3a3a4a';
    ctx.beginPath();
    ctx.moveTo(960, 500);
    ctx.lineTo(1010, 380);
    ctx.lineTo(1120, 380);
    ctx.lineTo(1180, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c2c3a';
    ellipse(ctx, 1030, 470, 46, 18);
    ellipse(ctx, 1130, 480, 56, 20);
    // Tower: white with red bands, tapering upward.
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath();
    ctx.moveTo(1022, 380);
    ctx.lineTo(1036, 210);
    ctx.lineTo(1100, 210);
    ctx.lineTo(1114, 380);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b23a2e';
    ctx.beginPath();
    ctx.moveTo(1028, 330);
    ctx.lineTo(1032, 292);
    ctx.lineTo(1104, 292);
    ctx.lineTo(1108, 330);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1033, 258);
    ctx.lineTo(1036, 228);
    ctx.lineTo(1100, 228);
    ctx.lineTo(1103, 258);
    ctx.closePath();
    ctx.fill();
    // Gallery and lamp room.
    ctx.fillStyle = '#2e2e3a';
    ctx.fillRect(1028, 200, 80, 12);
    ctx.fillStyle = lit ? '#ffe9a8' : '#22303f';
    ctx.fillRect(1040, 158, 56, 44);
    ctx.strokeStyle = '#1c1c26';
    ctx.lineWidth = 3;
    ctx.strokeRect(1040, 158, 56, 44);
    ctx.beginPath();
    ctx.moveTo(1040, 158);
    ctx.lineTo(1068, 138);
    ctx.lineTo(1096, 158);
    ctx.closePath();
    ctx.fillStyle = '#b23a2e';
    ctx.fill();
    if (lit) {
      // Glow around the lamp room.
      const glow = ctx.createRadialGradient(1068, 180, 6, 1068, 180, 120);
      glow.addColorStop(0, 'rgba(255,230,150,0.85)');
      glow.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(940, 50, 260, 260);
      // Sweeping beam.
      const ang = t * 0.5;
      ctx.save();
      ctx.translate(1068, 180);
      ctx.rotate(Math.sin(ang) * 0.5 - 0.5);
      const beam = ctx.createLinearGradient(0, 0, -520, 0);
      beam.addColorStop(0, 'rgba(255,240,180,0.55)');
      beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-520, -90);
      ctx.lineTo(-520, 90);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCottage(state) {
    // Walls, terracotta roof, warm windows, door with the key hook.
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(120, 420, 280, 140);
    ctx.fillStyle = '#a34a2e';
    ctx.beginPath();
    ctx.moveTo(100, 424);
    ctx.lineTo(260, 330);
    ctx.lineTo(420, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7c3418';
    ctx.fillRect(100, 420, 320, 8);
    // Windows, lit from inside.
    ctx.fillStyle = '#ffd98c';
    ctx.fillRect(150, 452, 52, 52);
    ctx.fillRect(318, 452, 52, 52);
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 452, 52, 52);
    ctx.strokeRect(318, 452, 52, 52);
    ctx.beginPath();
    ctx.moveTo(176, 452); ctx.lineTo(176, 504);
    ctx.moveTo(150, 478); ctx.lineTo(202, 478);
    ctx.moveTo(344, 452); ctx.lineTo(344, 504);
    ctx.moveTo(318, 478); ctx.lineTo(370, 478);
    ctx.stroke();
    // Door.
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(228, 452, 56, 108);
    ctx.fillStyle = '#4a3018';
    ctx.beginPath();
    ctx.arc(274, 510, 4, 0, Math.PI * 2);
    ctx.fill();
    // Porch table with the oil can.
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(268, 528, 76, 8);
    ctx.fillRect(276, 536, 8, 22);
    ctx.fillRect(328, 536, 8, 22);
    if (!state.flags.oilTaken) drawOilCan(292, 492, 1);
    // Brass key on its hook by the door (until taken).
    if (!state.flags.keyTaken) {
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(330, 436);
      ctx.lineTo(330, 446);
      ctx.stroke();
      drawKey(330, 452, 1);
    }
    // Old chest by the cottage wall.
    ctx.fillStyle = state.flags.chestOpen ? '#8a6a42' : '#6b4a26';
    rr(ctx, 428, 540, 96, 66, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2a12';
    ctx.lineWidth = 3;
    rr(ctx, 428, 540, 96, 66, 6);
    ctx.stroke();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(428, 566, 96, 8);
    ctx.fillRect(468, 540, 16, 66);
    if (state.flags.chestOpen) {
      ctx.fillStyle = '#4a3018';
      ctx.fillRect(434, 522, 84, 20);
      if (!state.flags.flintTaken) drawFlint(476, 528, 1);
    } else {
      ctx.fillStyle = '#d8b45a';
      ctx.beginPath();
      ctx.arc(476, 566, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTelescope(state) {
    // Pak Darman's old brass telescope on a wooden tripod, by the path.
    const x = 574;
    const y = 548;
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y - 60);
    ctx.lineTo(x - 22, y);
    ctx.moveTo(x, y - 60);
    ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 60);
    ctx.lineTo(x, y);
    ctx.stroke();
    // Brass tube, angled up toward the sea.
    ctx.save();
    ctx.translate(x, y - 72);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#b08a3a';
    rr(ctx, -34, -9, 68, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#d8b45a';
    rr(ctx, -34, -9, 14, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#22303f';
    ctx.beginPath();
    ctx.arc(34, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (state.flags.scoped) {
      ctx.fillStyle = 'rgba(255,233,168,0.9)';
      ctx.beginPath();
      ctx.arc(608, 430, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawOilCan(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#b23a2e';
    rr(ctx, -14, -16, 30, 32, 4);
    ctx.fill();
    ctx.fillStyle = '#8a2a20';
    ctx.fillRect(-14, -16, 30, 6);
    ctx.strokeStyle = '#5d1a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(26, -22);
    ctx.lineTo(30, -18);
    ctx.lineTo(16, 0);
    ctx.stroke();
    ctx.strokeStyle = '#5d1a12';
    ctx.beginPath();
    ctx.arc(-2, -22, 7, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawKey(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -6, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, 20);
    ctx.moveTo(0, 14);
    ctx.lineTo(8, 14);
    ctx.moveTo(0, 20);
    ctx.lineTo(8, 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawFlint(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-4, -10);
    ctx.lineTo(10, -8);
    ctx.lineTo(14, 6);
    ctx.lineTo(2, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a5e64';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.lineTo(12, -20);
    ctx.lineTo(14, -13);
    ctx.lineTo(20, -16);
    ctx.lineTo(15, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawJetty(state, t) {
    // Planks out into the sea, where Pak Darman fishes.
    ctx.fillStyle = '#6b4a2a';
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(700 + i * 36, 500 + i * 6, 34, 12);
    }
    ctx.strokeStyle = '#4a3018';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) ctx.strokeRect(700 + i * 36, 500 + i * 6, 34, 12);
    drawFisherman(state, t);
  }

  function drawFisherman(state, t) {
    const x = 880;
    const y = 500;
    const bob = Math.sin(t * 1.2) * 2;
    // Fishing rod.
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 30 + bob);
    ctx.lineTo(x + 90, y - 95 + bob);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230,230,230,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 90, y - 95 + bob);
    ctx.lineTo(x + 96, y - 20);
    ctx.stroke();
    // Seated body: robe and hat.
    ctx.fillStyle = '#5a6b8a';
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 28);
    ctx.lineTo(x - 18, y - 28 + bob);
    ctx.lineTo(x + 18, y - 28 + bob);
    ctx.lineTo(x + 30, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c9a0';
    ctx.beginPath();
    ctx.arc(x, y - 40 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#d8b45a';
    ellipse(ctx, x, y - 50 + bob, 22, 7);
    ctx.beginPath();
    ctx.arc(x, y - 52 + bob, 11, Math.PI, 0);
    ctx.fill();
    // Grey beard.
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 32 + bob);
    ctx.lineTo(x + 8, y - 32 + bob);
    ctx.lineTo(x, y - 18 + bob);
    ctx.closePath();
    ctx.fill();
  }

  function drawLaras(state, t) {
    const x = 640;
    const y = 560;
    const sway = Math.sin(t * 1.5) * 2;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, x, y + 62, 34, 8);
    // Dress, teal with a sash.
    ctx.fillStyle = '#2e7d6b';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 60);
    ctx.lineTo(x - 10, y - 10);
    ctx.lineTo(x + 10, y - 10);
    ctx.lineTo(x + 18, y + 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a34a';
    ctx.fillRect(x - 11, y + 8, 22, 6);
    // Arms: one holds a small lantern.
    ctx.strokeStyle = '#e8c9a0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 4);
    ctx.lineTo(x - 26, y + 14 + sway);
    ctx.moveTo(x + 8, y - 4);
    ctx.lineTo(x + 24, y + 10 + sway);
    ctx.stroke();
    // Lantern, warm glow.
    const lg = ctx.createRadialGradient(x + 28, y + 22 + sway, 2, x + 28, y + 22 + sway, 26);
    lg.addColorStop(0, 'rgba(255,210,130,0.8)');
    lg.addColorStop(1, 'rgba(255,210,130,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(x + 2, y - 4 + sway, 52, 52);
    ctx.fillStyle = '#3a2a18';
    rr(ctx, x + 20, y + 12 + sway, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd98c';
    ctx.fillRect(x + 23, y + 16 + sway, 10, 12);
    // Head and hair bun.
    ctx.fillStyle = '#e8c9a0';
    ctx.beginPath();
    ctx.arc(x, y - 24, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath();
    ctx.arc(x, y - 28, 13, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 38, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHotspots(state, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    for (const h of HOTSPOTS) {
      if (h.id === 'oil' && state.flags.oilTaken) continue;
      if (h.id === 'key' && state.flags.keyTaken) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const hovered = state.hover === h.id;
      ctx.strokeStyle = hovered ? 'rgba(255,220,120,1)' : `rgba(255,220,120,${0.45 + pulse * 0.35})`;
      ctx.lineWidth = hovered ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, h.w / 2 + 8 + pulse * 4, h.h / 2 + 8 + pulse * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Sparkle.
      ctx.fillStyle = `rgba(255,240,180,${0.6 + pulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(h.x + h.w - 4, h.y + 2, 3, 0, Math.PI * 2);
      ctx.fill();
      // Small label so the hotspot reads as usable at a glance.
      ctx.fillStyle = 'rgba(20,16,32,0.72)';
      const label = h.label;
      ctx.font = "600 13px Georgia, serif";
      const w = ctx.measureText(label).width + 16;
      rr(ctx, cx - w / 2, h.y + h.h + 4, w, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, h.y + h.h + 15);
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(16,12,28,0.72)';
    ctx.fillRect(0, 0, VIEW_WIDTH, 44);
    text(ctx, 'THE LAMP OF TANJUNG API', 24, 23, 18, '#ffd98c', 'left');
    text(ctx, state.hint, VIEW_WIDTH / 2, 23, 15, '#f2e8d0');
    const urgent = state.timeLeft < 60 && state.screen === 'play';
    text(ctx, `Night in ${mmss(state.timeLeft)}`, VIEW_WIDTH - 24, 23, 17, urgent ? '#ff8a6a' : '#f2e8d0', 'right');
  }

  function drawInventory(state) {
    const y = VIEW_HEIGHT - 64;
    ctx.fillStyle = 'rgba(20,14,8,0.85)';
    ctx.fillRect(0, y, VIEW_WIDTH, 64);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(0, y, VIEW_WIDTH, 3);
    text(ctx, 'INVENTORY', 24, y + 32, 14, '#c9a24a', 'left');
    for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
      const x = 180 + i * 84;
      const item = state.inventory[i];
      const selected = item && state.selected === item;
      ctx.fillStyle = selected ? '#3a2c14' : '#241c10';
      rr(ctx, x, y + 10, 68, 44, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd25a' : '#6b5326';
      ctx.lineWidth = selected ? 3 : 2;
      rr(ctx, x, y + 10, 68, 44, 8);
      ctx.stroke();
      if (item === 'oil') drawOilCan(x + 34, y + 32, 0.9);
      else if (item === 'key') drawKey(x + 34, y + 32, 0.9);
      else if (item === 'flint') drawFlint(x + 34, y + 32, 0.9);
      else text(ctx, '·', x + 34, y + 32, 20, '#6b5326');
    }
    // Item names under the strip's right side: what is selected, and the hint.
    const sel = state.selected ? ITEMS[state.selected] : null;
    text(ctx, sel ? `Holding: ${sel.name} — ${sel.hint} (click a hotspot to use it)` : 'Click an item to hold it, then click a hotspot. Keys 1-4 pick a slot.', 620, y + 32, 14, '#d8c9a0', 'left');
    text(ctx, `Steps: ${state.steps}`, VIEW_WIDTH - 24, y + 32, 14, '#d8c9a0', 'right');
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    // Just under the top bar, so the scene's hotspots stay visible; kept
    // narrow so the lamp hotspot on the right stays clear.
    const y = 52;
    ctx.fillStyle = 'rgba(248,238,210,0.96)';
    rr(ctx, 180, y, 680, 84, 12);
    ctx.fill();
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 2;
    rr(ctx, 180, y, 680, 84, 12);
    ctx.stroke();
    text(ctx, state.dialogue.speaker, 204, y + 20, 15, '#8a4a1a', 'left', '700');
    ctx.font = "400 17px Georgia, serif";
    ctx.fillStyle = '#2a2018';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    // Wrap the line to fit the box.
    const words = state.dialogue.text.split(' ');
    let line = '';
    let ly = y + 48;
    for (const w of words) {
      if (ctx.measureText(`${line} ${w}`).width > 620 && line) {
        ctx.fillText(line, 204, ly);
        line = w;
        ly += 22;
      } else line = line ? `${line} ${w}` : w;
    }
    ctx.fillText(line, 204, ly);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(12,8,24,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    text(ctx, 'THE LAMP OF', VIEW_WIDTH / 2, 190, 34, '#ffd98c', 'center', '400');
    text(ctx, 'TANJUNG API', VIEW_WIDTH / 2, 250, 64, '#ffe9a8', 'center', '700');
    text(ctx, 'A point-and-click tale from a foggy Javanese coast', VIEW_WIDTH / 2, 305, 19, '#f2e8d0');
    text(ctx, 'Laras, the young lighthouse keeper, has five minutes of dusk left.', VIEW_WIDTH / 2, 332, 17, '#d8c9a0');
    text(ctx, 'Find the oil, the brass key and the flint — and light the great lamp.', VIEW_WIDTH / 2, 356, 17, '#d8c9a0');
    const pulse = 0.6 + 0.4 * Math.sin(state.anim * 2);
    ctx.globalAlpha = pulse;
    text(ctx, 'Click or press Space to begin', VIEW_WIDTH / 2, 430, 22, '#ffffff');
    ctx.globalAlpha = 1;
    text(ctx, 'Mouse: click hotspots and inventory  •  Keys 1-4: hold an item  •  M: mute  •  R: restart', VIEW_WIDTH / 2, 480, 14, '#c9b896');
    if (best > 0) text(ctx, `Fastest finish: ${best}s of dusk to spare`, VIEW_WIDTH / 2, 512, 15, '#ffd98c');
  }

  function drawEnd(state, best, won) {
    ctx.fillStyle = won ? 'rgba(20,16,8,0.45)' : 'rgba(10,8,20,0.72)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (won) {
      text(ctx, 'THE LAMP BURNS BRIGHT!', VIEW_WIDTH / 2, 220, 46, '#ffe9a8', 'center', '700');
      text(ctx, 'The beam sweeps the sea. The boats find the cape. Tanjung Api is safe tonight.', VIEW_WIDTH / 2, 278, 18, '#f2e8d0');
      text(ctx, `Finished with ${mmss(state.timeLeft)} of dusk to spare  •  ${state.steps} steps  •  Score ${best}`, VIEW_WIDTH / 2, 322, 18, '#ffd98c');
    } else {
      text(ctx, 'NIGHT FELL ON TANJUNG API', VIEW_WIDTH / 2, 220, 40, '#ff9a7a', 'center', '700');
      text(ctx, 'The dark came down and the lamp stayed cold. The boats turned back.', VIEW_WIDTH / 2, 278, 18, '#f2e8d0');
      text(ctx, 'The keeper tries again tomorrow — and so can you.', VIEW_WIDTH / 2, 322, 17, '#d8c9a0');
    }
    const pulse = 0.6 + 0.4 * Math.sin(state.anim * 2);
    ctx.globalAlpha = pulse;
    text(ctx, 'Press R or click to play again', VIEW_WIDTH / 2, 400, 20, '#ffffff');
    ctx.globalAlpha = 1;
  }

  function draw(state, screen, best) {
    const t = state.anim;
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawSky(t);
    drawSea(t);
    drawGround();
    drawLighthouse(state, t);
    drawCottage(state);
    drawTelescope(state);
    drawJetty(state, t);
    drawLaras(state, t);
    drawHotspots(state, t);
    drawTopBar(state);
    if (screen !== SCREEN_TITLE) drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_WIN) drawEnd(state, state.won ? 100 + Math.round(state.timeLeft) * 2 + (state.flags.scoped ? 25 : 0) : 0, true);
    else if (screen === SCREEN_OVER) drawEnd(state, 0, false);
  }

  return { draw };
}
