import * as THREE from 'three';

export const BOARD_W = 6.88;
export const BOARD_D = 4.44;
export const BOARD_THICKNESS = 0.08;

export function makeBoardTexture(showZones: boolean, leftHanded: boolean): THREE.CanvasTexture {
  const W = 1024;
  const H = 660;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, '#ead9bc');
  base.addColorStop(0.5, '#e2cca7');
  base.addColorStop(1, '#d8be92');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  const plankCount = 9;
  const pH = H / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = i % 3 === 0 ? 0.03 : i % 3 === 1 ? -0.025 : 0.01;
    ctx.fillStyle = shade > 0 ? `rgba(255,248,232,${shade})` : `rgba(110,74,38,${-shade})`;
    ctx.fillRect(0, i * pH, W, pH);
    ctx.strokeStyle = 'rgba(118,82,42,0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, i * pH);
    ctx.lineTo(W, i * pH);
    ctx.stroke();

    for (let g = 0; g < 6; g++) {
      const gy = i * pH + 8 + ((g * 13 + i * 7) % (pH - 14));
      ctx.strokeStyle = `rgba(130,90,48,${0.05 + (g % 2) * 0.04})`;
      ctx.lineWidth = 0.8 + (g % 3) * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(W * 0.3, gy + Math.sin(i + g) * 4, W * 0.7, gy - Math.cos(i + g) * 4, W, gy);
      ctx.stroke();
    }
  }

  if (showZones) {
    const wx = (x: number) => ((x + BOARD_W / 2) / BOARD_W) * W;
    const wz = (z: number) => ((z + BOARD_D / 2) / BOARD_D) * H;
    const m = leftHanded ? -1 : 1;

    // SCRAPS tray (upper corner, mirrored for left-handed)
    const sx0 = m > 0 ? wx(-3.22) : wx(1.62);
    const sx1 = m > 0 ? wx(-1.62) : wx(3.22);
    const sz0 = wz(-2.02);
    const sz1 = wz(-0.96);
    ctx.fillStyle = 'rgba(128, 72, 46, 0.09)';
    ctx.strokeStyle = 'rgba(140, 62, 40, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(sx0, sz0, sx1 - sx0, sz1 - sz0, 14);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(104, 52, 34, 0.78)';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SCRAPS', (sx0 + sx1) / 2, sz0 + 26);

    // READY AREA dashed mat
    const rx0 = m > 0 ? wx(-2.45) : wx(-2.05);
    const rx1 = m > 0 ? wx(2.05) : wx(2.45);
    const rz0 = wz(-0.78);
    const rz1 = wz(1.52);
    ctx.fillStyle = 'rgba(53, 94, 71, 0.05)';
    ctx.strokeStyle = 'rgba(53, 94, 71, 0.44)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.roundRect(rx0, rz0, rx1 - rx0, rz1 - rz0, 18);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(42, 76, 56, 0.78)';
    ctx.font = '700 17px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('READY AREA', rx0 + 18, rz1 - 14);

    // Safe knife park lane along outer dominant edge
    const px0 = m > 0 ? wx(2.34) : wx(-3.24);
    const px1 = m > 0 ? wx(3.24) : wx(-2.34);
    const pz0 = wz(-1.68);
    const pz1 = wz(1.52);
    ctx.fillStyle = 'rgba(28, 25, 23, 0.065)';
    ctx.strokeStyle = 'rgba(28, 25, 23, 0.34)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.roundRect(px0, pz0, px1 - px0, pz1 - pz0, 14);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate((px0 + px1) / 2, (pz0 + pz1) / 2);
    ctx.rotate(m > 0 ? -Math.PI / 2 : Math.PI / 2);
    ctx.fillStyle = 'rgba(28, 25, 23, 0.62)';
    ctx.font = '700 14px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PARK BLADE FLAT · EDGE AWAY', 0, 5);
    ctx.restore();

    // Front brass caliper rule 0..80mm
    const ruleX0 = wx(-2.0);
    const ruleX1 = wx(2.0);
    const ruleY = wz(1.88);
    ctx.fillStyle = '#241c16';
    ctx.beginPath();
    ctx.roundRect(ruleX0 - 20, ruleY - 14, ruleX1 - ruleX0 + 40, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#f4d38c';
    ctx.fillStyle = '#f4d38c';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    for (let mm = 0; mm <= 80; mm += 10) {
      const tx = ruleX0 + (mm / 80) * (ruleX1 - ruleX0);
      ctx.lineWidth = mm % 20 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(tx, ruleY - 11);
      ctx.lineTo(tx, ruleY - (mm % 20 === 0 ? 1 : 5));
      ctx.stroke();
      if (mm % 20 === 0) ctx.fillText(`${mm}mm`, tx, ruleY + 10);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeSkinBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeTomatoFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S * 0.14, S * 0.5, 20, S * 0.18, S * 0.5, S * 0.88);
  g.addColorStop(0, '#f3b7a0');
  g.addColorStop(0.28, '#e3553e');
  g.addColorStop(0.75, '#c6281c');
  g.addColorStop(1, '#9e1911');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#d93827';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(S * 0.06, S * 0.5, S * 0.76, -Math.PI * 0.48, Math.PI * 0.48);
  ctx.stroke();
  ctx.fillStyle = 'rgba(138, 19, 14, 0.72)';
  ctx.beginPath();
  ctx.ellipse(S * 0.42, S * 0.5, S * 0.24, S * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(248, 202, 184, 0.85)';
  ctx.beginPath();
  ctx.ellipse(S * 0.11, S * 0.5, S * 0.1, S * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.14 : 0.08;
    const sx = S * (0.42 + Math.cos(a) * rad * 0.9);
    const sy = S * (0.5 + Math.sin(a) * rad * 1.45);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a + 0.4);
    ctx.fillStyle = '#f6d57a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(-2, -1.5, 3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeOnionSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#5a1936');
  g.addColorStop(0.28, '#8a2b56');
  g.addColorStop(0.68, '#732145');
  g.addColorStop(1, '#4a182d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 52; i++) {
    const x = (i / 52) * S;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(244, 198, 224, 0.22)' : 'rgba(54, 12, 30, 0.28)';
    ctx.lineWidth = i % 4 === 0 ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + Math.sin(i) * 8, S * 0.35, x - Math.sin(i) * 8, S * 0.65, x, S);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeOnionFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbf4f7';
  ctx.fillRect(0, 0, S, S);
  for (let r = 9; r >= 1; r--) {
    const u = r / 9;
    ctx.strokeStyle = r % 2 === 0 ? '#7e1e4b' : '#b84c7c';
    ctx.lineWidth = r === 9 ? 18 : 11;
    ctx.beginPath();
    ctx.moveTo(u * S * 0.16, 0);
    ctx.quadraticCurveTo(u * S * 1.15, S * 0.5, u * S * 0.18, S);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 246, 250, 0.85)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(u * S * 0.16 - 8, 0);
    ctx.quadraticCurveTo(u * S * 1.15 - 12, S * 0.5, u * S * 0.18 - 8, S);
    ctx.stroke();
  }
  ctx.fillStyle = '#d5c1a3';
  ctx.fillRect(0, S - 28, S * 0.36, 28);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCarrotSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, '#c85513');
  g.addColorStop(0.45, '#e66c1a');
  g.addColorStop(1, '#f07f29');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const x = (i * 41) % S;
    const y = (i * 79) % S;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130,45,8,0.28)' : 'rgba(255,196,132,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10 + (i % 14), y + 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCarrotFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ed7320';
  ctx.fillRect(0, 0, S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 18, S / 2, S / 2, S * 0.48);
  g.addColorStop(0, '#ffd485');
  g.addColorStop(0.32, '#f9a944');
  g.addColorStop(0.46, '#d9580e');
  g.addColorStop(0.84, '#f07822');
  g.addColorStop(1, '#c84d0c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 224, 150, 0.56)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.22, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeDaikonSkinTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, 0);
  g.addColorStop(0, '#b5cfa4');
  g.addColorStop(0.28, '#e2e9d8');
  g.addColorStop(0.62, '#f6f2e9');
  g.addColorStop(1, '#ede5d6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 60; i++) {
    const x = (i * 53) % S;
    const y = (i * 97) % S;
    ctx.strokeStyle = 'rgba(138, 128, 108, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 8, y + 1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeDaikonFleshTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 16, S / 2, S / 2, S * 0.49);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.65, '#f6f3ea');
  g.addColorStop(0.92, '#e4e8d9');
  g.addColorStop(1, '#b8cca9');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(176, 184, 166, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(S / 2, S / 2);
    ctx.lineTo(S / 2 + Math.cos(a) * S * 0.45, S / 2 + Math.sin(a) * S * 0.45);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
