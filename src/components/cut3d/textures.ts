import * as THREE from 'three';

function finalizeAlbedo(c: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

function finalizeLinear(c: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

/* ---------------------------------------------------------------------
   WORKSTATION & TOOL PBR TEXTURE PAIRS (Albedo sRGB + Linear Bump/Rough)
   --------------------------------------------------------------------- */

export function makeEndGrainMapleMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 680;
  const ca = document.createElement('canvas');
  ca.width = W; ca.height = H;
  const a = ca.getContext('2d')!;

  const cb = document.createElement('canvas');
  cb.width = W; cb.height = H;
  const b = cb.getContext('2d')!;

  const cr = document.createElement('canvas');
  cr.width = W; cr.height = H;
  const r = cr.getContext('2d')!;

  // End-grain butcher-block checkerboard tiles (warm maple & honey oak variation)
  const cols = 12;
  const rows = 8;
  const tw = W / cols;
  const th = H / rows;
  const palette = ['#ebd9b8', '#e3cca4', '#dec293', '#e7d2ae', '#d9bb8a', '#e5cfa7'];

  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);
  r.fillStyle = '#a8a8a8';
  r.fillRect(0, 0, W, H);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * 5 + col * 3 + (row % 2) * 2) % palette.length;
      const x = col * tw;
      const y = row * th;
      a.fillStyle = palette[idx];
      a.fillRect(x, y, tw, th);

      // Subtle per-tile roughness variation (0.58..0.76)
      const rv = 152 + ((row * 17 + col * 29) % 40);
      r.fillStyle = `rgb(${rv},${rv},${rv})`;
      r.fillRect(x, y, tw, th);

      // Organic arched end-grain growth rings inside each tile
      const cx = x + tw * (0.2 + ((col * 7 + row * 3) % 6) * 0.12);
      const cy = y + th * (row % 2 === 0 ? -0.2 : 1.2);
      for (let g = 1; g <= 7; g++) {
        const rad = g * (th * 0.22);
        a.strokeStyle = `rgba(122, 82, 42, ${0.07 + (g % 2) * 0.05})`;
        a.lineWidth = 1.1;
        a.beginPath();
        a.arc(cx, cy, rad, 0, Math.PI * 2);
        a.stroke();

        b.strokeStyle = g % 2 === 0 ? 'rgba(95,95,95,0.22)' : 'rgba(160,160,160,0.18)';
        b.lineWidth = 1;
        b.beginPath();
        b.arc(cx, cy, rad, 0, Math.PI * 2);
        b.stroke();
      }

      // Tile glue-joint hairline
      a.strokeStyle = 'rgba(104, 68, 34, 0.22)';
      a.lineWidth = 1.2;
      a.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1);
      b.strokeStyle = 'rgba(55,55,55,0.38)';
      b.lineWidth = 1.5;
      b.strokeRect(x + 0.5, y + 0.5, tw - 1, th - 1);
    }
  }

  // Soft recessed perimeter juice groove channel (shaded dark bevel)
  const pad = 34;
  a.strokeStyle = 'rgba(92, 58, 26, 0.34)';
  a.lineWidth = 11;
  a.beginPath();
  a.roundRect(pad, pad, W - pad * 2, H - pad * 2, 22);
  a.stroke();
  a.strokeStyle = 'rgba(255, 244, 218, 0.38)';
  a.lineWidth = 2.5;
  a.beginPath();
  a.roundRect(pad + 5, pad + 5, W - (pad + 5) * 2, H - (pad + 5) * 2, 18);
  a.stroke();

  b.strokeStyle = '#303030';
  b.lineWidth = 12;
  b.beginPath();
  b.roundRect(pad, pad, W - pad * 2, H - pad * 2, 22);
  b.stroke();

  // Inlaid dark-walnut & antique-brass 0..80mm caliper bar along front inside margin
  const ruleW = W * 0.52;
  const rx0 = (W - ruleW) / 2;
  const ry = H - 64;
  a.fillStyle = '#241b14';
  a.beginPath();
  a.roundRect(rx0 - 22, ry - 13, ruleW + 44, 26, 7);
  a.fill();
  a.strokeStyle = '#e5bf6e';
  a.lineWidth = 1.4;
  a.stroke();
  a.fillStyle = '#f4d38c';
  a.font = '700 13px ui-monospace, SFMono-Regular, monospace';
  a.textAlign = 'center';
  for (let mm = 0; mm <= 80; mm += 10) {
    const tx = rx0 + (mm / 80) * ruleW;
    a.strokeStyle = '#f4d38c';
    a.lineWidth = mm % 20 === 0 ? 1.8 : 1.0;
    a.beginPath();
    a.moveTo(tx, ry - 10);
    a.lineTo(tx, ry - (mm % 20 === 0 ? 1 : 5));
    a.stroke();
    if (mm % 20 === 0) a.fillText(`${mm}mm`, tx, ry + 10);
  }
  // Metallic sheen on brass rule
  r.fillStyle = '#555555';
  r.fillRect(rx0 - 22, ry - 13, ruleW + 44, 26);

  return {
    map: finalizeAlbedo(ca),
    bumpMap: finalizeLinear(cb),
    roughnessMap: finalizeLinear(cr),
  };
}

export function makeLinenTwillMaps(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const S = 256;
  const ca = document.createElement('canvas'); ca.width = S; ca.height = S;
  const a = ca.getContext('2d')!;
  const cb = document.createElement('canvas'); cb.width = S; cb.height = S;
  const b = cb.getContext('2d')!;

  a.fillStyle = '#dadfd5';
  a.fillRect(0, 0, S, S);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, S, S);

  for (let i = 0; i < S; i += 4) {
    a.strokeStyle = i % 8 === 0 ? 'rgba(90, 108, 92, 0.14)' : 'rgba(255, 255, 252, 0.24)';
    a.lineWidth = 1.5;
    a.beginPath(); a.moveTo(0, i); a.lineTo(S, i); a.stroke();
    a.beginPath(); a.moveTo(i, 0); a.lineTo(i, S); a.stroke();

    b.strokeStyle = i % 8 === 0 ? 'rgba(55,55,55,0.36)' : 'rgba(205,205,205,0.32)';
    b.lineWidth = 1.6;
    b.beginPath(); b.moveTo(0, i); b.lineTo(S, i); b.stroke();
    b.beginPath(); b.moveTo(i, 0); b.lineTo(i, S); b.stroke();
  }
  // Subtle woven culinary border stripe
  a.fillStyle = 'rgba(53, 94, 71, 0.24)';
  a.fillRect(0, 18, S, 6);
  a.fillRect(0, S - 24, S, 6);

  return { map: finalizeAlbedo(ca, true), bumpMap: finalizeLinear(cb, true) };
}

export function makeStonewareGlazeTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#f5efe6');
  g.addColorStop(0.65, '#ece2d3');
  g.addColorStop(1, '#dfd2be');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Subtle wheel-thrown horizontal ribs
  for (let y = 0; y < S; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(130,104,76,0.06)' : 'rgba(255,252,246,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
  }
  // Artisan iron stoneware speckles
  for (let i = 0; i < 480; i++) {
    const x = (i * 113 + (i % 7) * 19) % S;
    const y = (i * 197 + (i % 5) * 23) % S;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(84, 58, 42, 0.42)' : 'rgba(128, 92, 66, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + (i % 3) * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeAlbedo(c, true);
}

export function makeBrushedSteelMaps(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const S = 256;
  const ca = document.createElement('canvas'); ca.width = S; ca.height = S;
  const a = ca.getContext('2d')!;
  const cr = document.createElement('canvas'); cr.width = S; cr.height = S;
  const r = cr.getContext('2d')!;

  a.fillStyle = '#d4dae0';
  a.fillRect(0, 0, S, S);
  r.fillStyle = '#4c4c4c';
  r.fillRect(0, 0, S, S);

  for (let i = 0; i < 240; i++) {
    const y = (i * 17) % S;
    a.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(92,102,114,0.12)';
    a.lineWidth = 1;
    a.beginPath(); a.moveTo(0, y); a.lineTo(S, y); a.stroke();

    const rv = 56 + ((i * 23) % 44);
    r.strokeStyle = `rgb(${rv},${rv},${rv})`;
    r.lineWidth = 1.2;
    r.beginPath(); r.moveTo(0, y); r.lineTo(S, y); r.stroke();
  }
  return { map: finalizeAlbedo(ca, true), roughnessMap: finalizeLinear(cr, true) };
}

export function makeScraperSteelTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#cfd6dd');
  g.addColorStop(0.5, '#e2e7ec');
  g.addColorStop(1, '#bcc5ce');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 3) {
    ctx.strokeStyle = y % 6 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(60,72,84,0.08)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Etched culinary cm rule along scraping edge
  ctx.strokeStyle = 'rgba(42, 48, 56, 0.55)';
  ctx.fillStyle = 'rgba(42, 48, 56, 0.62)';
  ctx.font = '700 16px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'center';
  for (let cm = 1; cm <= 14; cm++) {
    const x = (cm / 15) * W;
    const h = cm % 5 === 0 ? 44 : 26;
    ctx.lineWidth = cm % 5 === 0 ? 2.4 : 1.5;
    ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x, H - h); ctx.stroke();
    if (cm % 2 === 0) ctx.fillText(`${cm}`, x, H - h - 8);
  }
  return finalizeAlbedo(c);
}

export function makeTsuchimeBumpTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a8a8a8';
  ctx.fillRect(0, 0, S, S);
  // Hammered Japanese tsuchime dimple field (upper half of Nakiri blade)
  const step = 22;
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 13; col++) {
      const cx = col * step + (row % 2) * (step * 0.5) + (((row * 7 + col * 11) % 5) - 2);
      const cy = 18 + row * 19 + (((row * 3 + col * 5) % 5) - 2);
      const gr = ctx.createRadialGradient(cx, cy, 1, cx, cy, 9.5);
      gr.addColorStop(0, '#383838');
      gr.addColorStop(0.68, '#787878');
      gr.addColorStop(1, '#b0b0b0');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeLinear(c, true);
}

export function makeDamascusRoughnessTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#484848';
  ctx.fillRect(0, 0, S, S);
  for (let band = 0; band < 18; band++) {
    const y0 = (band / 18) * S;
    ctx.strokeStyle = band % 2 === 0 ? '#2e2e2e' : '#6c6c6c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 8) {
      const y = y0 + Math.sin(x * 0.045 + band * 0.8) * 8 + Math.cos(x * 0.09 - band) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  return finalizeLinear(c, true);
}

export function makeMoistureDecalTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 12, S / 2, S / 2, S * 0.46);
  g.addColorStop(0, 'rgba(255,255,255,0.68)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.28)');
  g.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Small organic mist droplets around center
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = S * (0.28 + (i % 3) * 0.07);
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.arc(S / 2 + Math.cos(a) * rad, S / 2 + Math.sin(a) * rad, 3 + (i % 4) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeLinear(c);
}

/* ---------------------------------------------------------------------
   6 PRODUCE SKIN & CROSS-SECTION PBR TEXTURES
   --------------------------------------------------------------------- */

export function makeSkinBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeLinear(c, true);
}

export function makeTomatoFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S * 0.14, S * 0.5, 18, S * 0.18, S * 0.5, S * 0.88);
  g.addColorStop(0, '#f7c1ac');
  g.addColorStop(0.24, '#e6543d');
  g.addColorStop(0.72, '#c5261a');
  g.addColorStop(1, '#98160f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Crisp outer pericarp wall
  ctx.strokeStyle = '#df3a28';
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.arc(S * 0.06, S * 0.5, S * 0.76, -Math.PI * 0.48, Math.PI * 0.48);
  ctx.stroke();
  // Deep translucent ruby gel locule pocket
  ctx.fillStyle = 'rgba(128, 14, 10, 0.76)';
  ctx.beginPath();
  ctx.ellipse(S * 0.43, S * 0.5, S * 0.25, S * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wet specular sheen streak across gel cavity
  ctx.fillStyle = 'rgba(255, 224, 210, 0.24)';
  ctx.beginPath();
  ctx.ellipse(S * 0.39, S * 0.42, S * 0.12, S * 0.18, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Pale central placenta columella
  ctx.fillStyle = 'rgba(250, 206, 188, 0.88)';
  ctx.beginPath();
  ctx.ellipse(S * 0.11, S * 0.5, S * 0.11, S * 0.31, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glossy teardrop seeds suspended in gel
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.145 : 0.082;
    const sx = S * (0.43 + Math.cos(a) * rad * 0.9);
    const sy = S * (0.5 + Math.sin(a) * rad * 1.48);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a + 0.4);
    ctx.fillStyle = '#f8d97c';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 5.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d1';
    ctx.beginPath(); ctx.ellipse(-2.2, -1.6, 3.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return finalizeAlbedo(c);
}

export function makeOnionSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#4f142e');
  g.addColorStop(0.25, '#8c2a57');
  g.addColorStop(0.68, '#732044');
  g.addColorStop(0.92, '#531a32');
  g.addColorStop(1, '#c8b290');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 58; i++) {
    const x = (i / 58) * S;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(246, 196, 224, 0.25)' : 'rgba(48, 10, 26, 0.3)';
    ctx.lineWidth = i % 4 === 0 ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + Math.sin(i) * 8, S * 0.35, x - Math.sin(i) * 8, S * 0.65, x, S);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeOnionFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fcf6f9';
  ctx.fillRect(0, 0, S, S);
  for (let r = 10; r >= 1; r--) {
    const u = r / 10;
    ctx.strokeStyle = r % 2 === 0 ? '#781946' : '#ba487c';
    ctx.lineWidth = r === 10 ? 20 : 11;
    ctx.beginPath();
    ctx.moveTo(u * S * 0.16, 0);
    ctx.quadraticCurveTo(u * S * 1.15, S * 0.5, u * S * 0.18, S);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 248, 252, 0.88)';
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(u * S * 0.16 - 8, 0);
    ctx.quadraticCurveTo(u * S * 1.15 - 12, S * 0.5, u * S * 0.18 - 8, S);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8c29e';
  ctx.fillRect(0, S - 30, S * 0.38, 30);
  return finalizeAlbedo(c);
}

export function makeCarrotSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, '#a35d20');
  g.addColorStop(0.1, '#d15a14');
  g.addColorStop(0.5, '#ea701b');
  g.addColorStop(1, '#f3842d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 110; i++) {
    const x = (i * 41) % S;
    const y = (i * 79) % S;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(122,42,6,0.32)' : 'rgba(255,204,142,0.24)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 12 + (i % 14), y + 1.5); ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeCarrotFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ed7320';
  ctx.fillRect(0, 0, S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 16, S / 2, S / 2, S * 0.48);
  g.addColorStop(0, '#ffdc96');
  g.addColorStop(0.3, '#fcae48');
  g.addColorStop(0.45, '#d6560d');
  g.addColorStop(0.84, '#f27a24');
  g.addColorStop(1, '#c44a0b');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.48, 0, Math.PI * 2); ctx.fill();
  // Star-shaped xylem vascular core
  ctx.strokeStyle = 'rgba(255, 232, 164, 0.64)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? S * 0.24 : S * 0.14;
    const x = S / 2 + Math.cos(a) * rad;
    const y = S / 2 + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  return finalizeAlbedo(c);
}

export function makeDaikonSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, '#9fc489');
  g.addColorStop(0.24, '#dbe6ce');
  g.addColorStop(0.58, '#f7f4ec');
  g.addColorStop(1, '#ede6d8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 72; i++) {
    const x = (i * 53) % S;
    const y = (i * 97) % S;
    ctx.strokeStyle = 'rgba(128, 120, 102, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 9, y + 1); ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeDaikonFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 16, S / 2, S / 2, S * 0.49);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.65, '#f7f5ee');
  g.addColorStop(0.92, '#e2e9d6');
  g.addColorStop(1, '#acc599');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(170, 180, 160, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(S / 2, S / 2); ctx.lineTo(S / 2 + Math.cos(a) * S * 0.45, S / 2 + Math.sin(a) * S * 0.45); ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makePotatoSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#c89b52');
  g.addColorStop(0.5, '#d5ac64');
  g.addColorStop(1, '#b68640');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 320; i++) {
    const x = (i * 89) % S;
    const y = (i * 157) % S;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(104, 68, 28, 0.36)' : 'rgba(246, 224, 174, 0.2)';
    ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 4) * 0.9, 0, Math.PI * 2); ctx.fill();
  }
  // Subtle potato eyes
  for (let e = 0; e < 10; e++) {
    const x = 48 + ((e * 137) % (S - 96));
    const y = 60 + ((e * 97) % (S - 120));
    ctx.strokeStyle = 'rgba(92, 60, 24, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 8, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makePotatoFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S * 0.16, S * 0.5, 24, S * 0.22, S * 0.5, S * 0.88);
  g.addColorStop(0, '#fbf3cf');
  g.addColorStop(0.7, '#f4e3a7');
  g.addColorStop(0.92, '#e6cb7e');
  g.addColorStop(1, '#c4964c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Subtle starchy vascular line near skin rim
  ctx.strokeStyle = 'rgba(196, 162, 88, 0.34)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(S * 0.06, S * 0.5, S * 0.72, -Math.PI * 0.46, Math.PI * 0.46);
  ctx.stroke();
  return finalizeAlbedo(c);
}

export function makeCucumberSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#224f24');
  g.addColorStop(0.45, '#336b32');
  g.addColorStop(0.82, '#4f8a43');
  g.addColorStop(1, '#6ca354');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Longitudinal cucumber ridge highlights & fine dimples
  for (let i = 0; i < 16; i++) {
    const y = (i / 16) * S;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(156, 212, 128, 0.26)' : 'rgba(18, 46, 20, 0.32)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeCucumberFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 18, S / 2, S / 2, S * 0.49);
  g.addColorStop(0, '#d9efc9');
  g.addColorStop(0.46, '#e7f5dc');
  g.addColorStop(0.86, '#edf7e4');
  g.addColorStop(0.94, '#4e8a42');
  g.addColorStop(1, '#265427');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Translucent 3-chamber radial seed-gel pockets
  for (let chamber = 0; chamber < 3; chamber++) {
    const a = (chamber / 3) * Math.PI * 2 + Math.PI / 6;
    const cx = S / 2 + Math.cos(a) * S * 0.17;
    const cy = S / 2 + Math.sin(a) * S * 0.17;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = 'rgba(164, 214, 140, 0.45)';
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 32, 0, 0, Math.PI * 2); ctx.fill();
    for (const sy of [-12, 12]) {
      ctx.fillStyle = '#fbfbe8';
      ctx.beginPath(); ctx.ellipse(6, sy, 22, 8.5, sy > 0 ? 0.18 : -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 184, 122, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
  return finalizeAlbedo(c);
}

/* ---------------------------------------------------------------------
   6 NEW PRODUCE PBR ALBEDO TEXTURES (Mango, Bell Pepper, Orange, Lemon, Zucchini, Eggplant)
   --------------------------------------------------------------------- */

export function makeMangoSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#e07a24');
  g.addColorStop(0.28, '#f4ac28');
  g.addColorStop(0.72, '#f8c134');
  g.addColorStop(1, '#d89b1e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Warm coral blush shoulder & tiny golden lenticel dots
  const blush = ctx.createRadialGradient(S * 0.38, S * 0.72, 24, S * 0.38, S * 0.72, S * 0.42);
  blush.addColorStop(0, 'rgba(218, 72, 42, 0.38)');
  blush.addColorStop(1, 'rgba(218, 72, 42, 0)');
  ctx.fillStyle = blush;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 240; i++) {
    const x = (i * 83) % S;
    const y = (i * 139) % S;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(136, 78, 22, 0.24)' : 'rgba(255, 242, 186, 0.32)';
    ctx.beginPath(); ctx.arc(x, y, 1.1 + (i % 3) * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  return finalizeAlbedo(c);
}

export function makeMangoFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S * 0.14, S * 0.5, 18, S * 0.2, S * 0.5, S * 0.88);
  g.addColorStop(0, '#f8e6a6');
  g.addColorStop(0.24, '#ffc636');
  g.addColorStop(0.76, '#f6a818');
  g.addColorStop(0.95, '#e88d12');
  g.addColorStop(1, '#cf7010');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Subtle juicy fibrous lines radiating from the flat pit edge
  ctx.strokeStyle = 'rgba(255, 232, 148, 0.34)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 36; i++) {
    const y = (i / 36) * S;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(S * 0.5, y + Math.sin(i * 0.6) * 14, S, y + (i - 18) * 1.4);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeBellPepperSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#a81c16');
  g.addColorStop(0.45, '#d4291d');
  g.addColorStop(0.85, '#c42118');
  g.addColorStop(1, '#8f1812');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 160, 130, 0.1)' : 'rgba(92, 12, 10, 0.14)';
    ctx.fillRect(x, 0, S / 16, S);
  }
  return finalizeAlbedo(c);
}

export function makeBellPepperFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Crisp ruby outer wall + pale glossy inner cavity + white pith rib & golden seeds near core
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, '#faf0e2');
  g.addColorStop(0.18, '#f6ded4');
  g.addColorStop(0.55, '#eb604e');
  g.addColorStop(0.86, '#d92f22');
  g.addColorStop(1, '#a81c14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Seed cluster near upper core
  for (let i = 0; i < 14; i++) {
    const x = 34 + (i % 3) * 26 + ((i * 7) % 10);
    const y = S * 0.28 + Math.floor(i / 3) * 34;
    ctx.fillStyle = '#f6df96';
    ctx.beginPath(); ctx.ellipse(x, y, 11, 8, (i % 4) * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(180, 136, 56, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

function makeCitrusSkinTexture(topHex: string, midHex: string, botHex: string, poreHex: string): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, topHex);
  g.addColorStop(0.5, midHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 640; i++) {
    const x = (i * 73 + (i % 9) * 17) % S;
    const y = (i * 131 + (i % 7) * 13) % S;
    ctx.fillStyle = i % 2 === 0 ? poreHex : 'rgba(255, 250, 224, 0.22)';
    ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 3) * 0.65, 0, Math.PI * 2); ctx.fill();
  }
  return finalizeAlbedo(c);
}

function makeCitrusFleshTexture(fleshBright: string, fleshDeep: string, rimHex: string): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S * 0.08, S * 0.5, 16, S * 0.08, S * 0.5, S * 0.92);
  g.addColorStop(0, '#fffaf0');
  g.addColorStop(0.12, fleshBright);
  g.addColorStop(0.76, fleshDeep);
  g.addColorStop(0.84, '#fbf5e8');
  g.addColorStop(0.94, '#f6ebd4');
  g.addColorStop(1, rimHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Crisp radial white citrus segment walls + translucent vesicles
  ctx.strokeStyle = 'rgba(255, 250, 236, 0.85)';
  ctx.lineWidth = 6;
  for (let i = -3; i <= 3; i++) {
    const a = (i / 4) * Math.PI * 0.44;
    ctx.beginPath();
    ctx.moveTo(S * 0.06, S * 0.5);
    ctx.lineTo(S * 0.06 + Math.cos(a) * S * 0.84, S * 0.5 + Math.sin(a) * S * 0.84);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeOrangeSkinTexture(): THREE.CanvasTexture {
  return makeCitrusSkinTexture('#d96810', '#f38c1c', '#d86e12', 'rgba(154, 62, 8, 0.28)');
}

export function makeOrangeFleshTexture(): THREE.CanvasTexture {
  return makeCitrusFleshTexture('#ffb238', '#f07d14', '#d86810');
}

export function makeLemonSkinTexture(): THREE.CanvasTexture {
  return makeCitrusSkinTexture('#d6b820', '#f5dc42', '#d2b21c', 'rgba(156, 128, 18, 0.24)');
}

export function makeLemonFleshTexture(): THREE.CanvasTexture {
  return makeCitrusFleshTexture('#fff4a4', '#ebd246', '#d8ba24');
}

export function makeZucchiniSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#1e4220');
  g.addColorStop(0.5, '#2d5c2b');
  g.addColorStop(1, '#234a24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 420; i++) {
    const x = (i * 89) % S;
    const y = (i * 151) % S;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(166, 206, 122, 0.28)' : 'rgba(20, 44, 20, 0.24)';
    ctx.beginPath(); ctx.ellipse(x, y, 3.2, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  return finalizeAlbedo(c);
}

export function makeZucchiniFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 16, S / 2, S / 2, S * 0.49);
  g.addColorStop(0, '#f3f2dc');
  g.addColorStop(0.58, '#eff0d8');
  g.addColorStop(0.88, '#dce6c0');
  g.addColorStop(0.95, '#3b6f36');
  g.addColorStop(1, '#1e4220');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ctx.fillStyle = '#fbfae6';
    ctx.beginPath();
    ctx.ellipse(S / 2 + Math.cos(a) * 68, S / 2 + Math.sin(a) * 68, 16, 7, a, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeAlbedo(c);
}

export function makeEggplantSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#2c1438');
  g.addColorStop(0.42, '#4a225c');
  g.addColorStop(0.82, '#3a1a4a');
  g.addColorStop(1, '#251030');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 12; i++) {
    const y = (i / 12) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(136, 86, 168, 0.08)' : 'rgba(20, 8, 28, 0.14)';
    ctx.fillRect(0, y, S, 18);
  }
  return finalizeAlbedo(c);
}

export function makeEggplantFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 18, S / 2, S / 2, S * 0.49);
  g.addColorStop(0, '#f5f0dc');
  g.addColorStop(0.68, '#ebe5ce');
  g.addColorStop(0.92, '#d9d3b8');
  g.addColorStop(0.96, '#582c6e');
  g.addColorStop(1, '#2c1438');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // Tiny spongy aubergine seed rings
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rad = 76 + (i % 3) * 28;
    ctx.fillStyle = 'rgba(176, 152, 102, 0.56)';
    ctx.beginPath();
    ctx.ellipse(S / 2 + Math.cos(a) * rad, S / 2 + Math.sin(a) * rad, 5.5, 3.2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeAlbedo(c);
}

export function makeYellowOnionSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#9e6322');
  g.addColorStop(0.28, '#d4953f');
  g.addColorStop(0.68, '#c58230');
  g.addColorStop(1, '#824d18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 6) {
    ctx.strokeStyle = x % 18 === 0 ? 'rgba(104,58,14,0.3)' : 'rgba(255,228,172,0.18)';
    ctx.lineWidth = x % 18 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + Math.sin(x * 0.04) * 5, S / 2, x, S);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeYellowOnionFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbf6e8';
  ctx.fillRect(0, 0, S, S);
  for (let r = 24; r < 248; r += 22) {
    ctx.strokeStyle = r > 205 ? 'rgba(196,138,56,0.52)' : 'rgba(208,184,126,0.44)';
    ctx.lineWidth = r > 205 ? 4 : 2.2;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeWhiteOnionSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#dbd4c6');
  g.addColorStop(0.32, '#f6f3eb');
  g.addColorStop(0.7, '#ede8dd');
  g.addColorStop(1, '#cec6b6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 7) {
    ctx.strokeStyle = x % 21 === 0 ? 'rgba(156,146,130,0.24)' : 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, S);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}

export function makeWhiteOnionFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fcfbf7';
  ctx.fillRect(0, 0, S, S);
  for (let r = 24; r < 248; r += 22) {
    ctx.strokeStyle = 'rgba(194,202,184,0.48)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finalizeAlbedo(c);
}
