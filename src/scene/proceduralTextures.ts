import * as THREE from 'three';
import type { LifeMemory } from '../data/portfolio';

function configureColorTexture(tex: THREE.CanvasTexture, maxAnisotropy: number): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the iconic LEGO face expression on warm ABS yellow (#F4C430)
 * so the liquid reveal shader can seamlessly morph between LEGO face and real portrait.
 */
export function createLegoFaceTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base ABS yellow gradient with soft studio warmth
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.42, 40, size * 0.5, size * 0.5, size * 0.65);
  grad.addColorStop(0, '#FFD747');
  grad.addColorStop(0.75, '#F4C430');
  grad.addColorStop(1, '#E0AE1E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Expressive dark eyebrows
  ctx.strokeStyle = '#1E1A14';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;

  ctx.beginPath();
  ctx.moveTo(148, 178);
  ctx.quadraticCurveTo(186, 158, 222, 174);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(290, 174);
  ctx.quadraticCurveTo(326, 158, 364, 178);
  ctx.stroke();

  // Classic LEGO eyes with crisp white specular dots
  const drawEye = (cx: number, cy: number) => {
    ctx.fillStyle = '#171410';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 8, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Secondary micro catchlight
    ctx.beginPath();
    ctx.arc(cx + 7, cy + 7, 3.2, 0, Math.PI * 2);
    ctx.fill();
  };

  drawEye(188, 232);
  drawEye(324, 232);

  // Subtle warm cheek blush
  ctx.fillStyle = 'rgba(176, 58, 91, 0.14)';
  ctx.beginPath();
  ctx.ellipse(145, 286, 28, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(367, 286, 28, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Confident friendly grin
  ctx.strokeStyle = '#171410';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(192, 314);
  ctx.quadraticCurveTo(256, 362, 322, 314);
  ctx.stroke();

  // Subtle chin dimple / expression line
  ctx.strokeStyle = 'rgba(23, 20, 16, 0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(238, 362);
  ctx.quadraticCurveTo(256, 368, 274, 362);
  ctx.stroke();

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Generates Gonçalo's Deep Pine Green (#0D3B3E) crewneck torso print with subtle GF crest.
 */
export function createLegoTorsoTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Deep Pine Green fabric base
  ctx.fillStyle = '#0D3B3E';
  ctx.fillRect(0, 0, size, size);

  // Subtle knit texture bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < size; y += 8) {
    ctx.fillRect(0, y, size, 2);
  }

  // Crewneck collar shadow & white tee hint
  ctx.fillStyle = '#FAFAFB';
  ctx.beginPath();
  ctx.ellipse(256, 22, 92, 48, 0, 0, Math.PI);
  ctx.fill();

  ctx.strokeStyle = '#092B2E';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(256, 20, 102, 56, 0, 0.08, Math.PI - 0.08);
  ctx.stroke();

  // Minimalist Warm Crest Gold + Berry Crimson chest badge
  ctx.fillStyle = '#D4A843';
  ctx.fillRect(310, 134, 62, 4);
  ctx.fillStyle = '#B03A5B';
  ctx.fillRect(310, 142, 38, 3);

  ctx.fillStyle = '#FAFAFB';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('GF', 310, 124);

  // Subtle jacket seam / hem rib
  ctx.fillStyle = '#082527';
  ctx.fillRect(0, size - 44, size, 44);

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Generates the Deep Pine Green (#0D3B3E) 3D perspective road surface with crisp architectural grid
 * and Warm Crest Gold (#D4A843) lane dashes.
 */
export function createRoadTrackTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const width = 512;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep Pine Green surface
  ctx.fillStyle = '#0D3B3E';
  ctx.fillRect(0, 0, width, height);

  // Fine architectural grid lines
  ctx.strokeStyle = 'rgba(250, 250, 251, 0.1)';
  ctx.lineWidth = 2;
  const cols = 8;
  const rows = 16;
  for (let i = 1; i < cols; i++) {
    const x = (i / cols) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = (j / rows) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer Warm Crest Gold edge stripes
  ctx.fillStyle = '#D4A843';
  ctx.fillRect(18, 0, 10, height);
  ctx.fillRect(width - 28, 0, 10, height);

  // Center dashed Warm Crest Gold guide markers
  ctx.fillStyle = 'rgba(212, 168, 67, 0.72)';
  for (let y = 24; y < height; y += 96) {
    ctx.fillRect(width / 2 - 4, y, 8, 48);
  }

  const tex = configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

/**
 * Generates crisp editorial artwork / documentary photo cards for Section 4's 3D helical gallery.
 */
export function createMemoryPhotoTexture(memory: LifeMemory, maxAnisotropy = 4): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Pure white archival print border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const pad = 24;
  const imgW = w - pad * 2;
  const imgH = 470;

  // Background gradient inside photo frame
  const [c1, c2, c3] = memory.palette;
  const bgGrad = ctx.createLinearGradient(pad, pad, pad, pad + imgH);
  bgGrad.addColorStop(0, c1);
  bgGrad.addColorStop(0.65, c2);
  bgGrad.addColorStop(1, c3);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(pad, pad, imgW, imgH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, imgW, imgH);
  ctx.clip();

  // Domain-specific architectural/scenic illustration per memory
  if (memory.theme === 'porto') {
    // Sunset sun + Dom Luis bridge arch over Douro
    ctx.fillStyle = 'rgba(255, 224, 150, 0.85)';
    ctx.beginPath();
    ctx.arc(pad + imgW * 0.72, pad + imgH * 0.34, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(15, 37, 68, 0.9)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(pad + imgW * 0.5, pad + imgH * 0.85, 190, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 37, 68, 0.88)';
    ctx.fillRect(pad, pad + imgH * 0.45, imgW, 8);
    ctx.fillStyle = 'rgba(15, 37, 68, 0.65)';
    ctx.fillRect(pad, pad + imgH * 0.72, imgW, imgH * 0.28);
  } else if (memory.theme === 'feup') {
    // Modernist campus facade grid + graduation cap silhouette
    ctx.fillStyle = 'rgba(250, 250, 251, 0.16)';
    for (let x = pad + 20; x < pad + imgW - 20; x += 48) {
      ctx.fillRect(x, pad + 70, 28, 220);
    }
    ctx.fillStyle = '#D4A843';
    ctx.beginPath();
    ctx.moveTo(pad + imgW * 0.5, pad + 170);
    ctx.lineTo(pad + imgW * 0.76, pad + 205);
    ctx.lineTo(pad + imgW * 0.5, pad + 240);
    ctx.lineTo(pad + imgW * 0.24, pad + 205);
    ctx.closePath();
    ctx.fill();
  } else if (memory.theme === 'music') {
    // Stylized piano keyboard + warm spotlight
    const spot = ctx.createRadialGradient(pad + imgW * 0.5, pad + 150, 10, pad + imgW * 0.5, pad + 150, 210);
    spot.addColorStop(0, 'rgba(212, 168, 67, 0.45)');
    spot.addColorStop(1, 'rgba(212, 168, 67, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(pad, pad, imgW, imgH);

    const keyY = pad + 290;
    const keyW = imgW / 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = '#FAFAFB';
      ctx.fillRect(pad + i * keyW + 2, keyY, keyW - 4, 150);
    }
    for (let i = 0; i < 9; i++) {
      if (i !== 2 && i !== 6) {
        ctx.fillStyle = '#12181B';
        ctx.fillRect(pad + (i + 0.68) * keyW, keyY, keyW * 0.64, 92);
      }
    }
  } else if (memory.theme === 'football') {
    // Stadium floodlight beams + pitch chalk lines
    ctx.fillStyle = 'rgba(250, 250, 251, 0.18)';
    ctx.beginPath();
    ctx.moveTo(pad + 40, pad + 30);
    ctx.lineTo(pad + 260, pad + imgH);
    ctx.lineTo(pad + 80, pad + imgH);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(250, 250, 251, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pad + imgW * 0.5, pad + imgH * 0.72, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pad, pad + imgH * 0.72);
    ctx.lineTo(pad + imgW, pad + imgH * 0.72);
    ctx.stroke();
  } else if (memory.theme === 'trail') {
    // Layered mountain ridges
    ctx.fillStyle = 'rgba(13, 59, 62, 0.55)';
    ctx.beginPath();
    ctx.moveTo(pad, pad + imgH);
    ctx.lineTo(pad, pad + 230);
    ctx.lineTo(pad + 140, pad + 140);
    ctx.lineTo(pad + 290, pad + 210);
    ctx.lineTo(pad + imgW, pad + 120);
    ctx.lineTo(pad + imgW, pad + imgH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(13, 59, 62, 0.85)';
    ctx.beginPath();
    ctx.moveTo(pad, pad + imgH);
    ctx.lineTo(pad, pad + 310);
    ctx.lineTo(pad + 190, pad + 225);
    ctx.lineTo(pad + 360, pad + 290);
    ctx.lineTo(pad + imgW, pad + 240);
    ctx.lineTo(pad + imgW, pad + imgH);
    ctx.closePath();
    ctx.fill();
  } else if (memory.theme === 'poker') {
    // Overlapping minimalist playing card & chip stack
    ctx.fillStyle = '#FAFAFB';
    ctx.fillRect(pad + 120, pad + 110, 120, 170);
    ctx.fillRect(pad + 210, pad + 135, 120, 170);
    ctx.fillStyle = '#B03A5B';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('A♥', pad + 140, pad + 170);
    ctx.fillStyle = '#0D3B3E';
    ctx.fillText('K♠', pad + 230, pad + 195);
  } else {
    // Cinema projector light & film frame
    ctx.fillStyle = 'rgba(250, 250, 251, 0.18)';
    ctx.beginPath();
    ctx.moveTo(pad + 40, pad + 100);
    ctx.lineTo(pad + imgW - 30, pad + 40);
    ctx.lineTo(pad + imgW - 30, pad + 380);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D4A843';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad + 90, pad + 120, imgW - 180, 200);
  }
  ctx.restore();

  // Archival caption footer strip
  ctx.fillStyle = '#0D3B3E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(memory.title, pad, 542);

  ctx.fillStyle = '#52636B';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(`${memory.date} · ${memory.location}`, pad, 578);

  // Thin Berry Crimson archival corner accent
  ctx.fillStyle = '#B03A5B';
  ctx.fillRect(pad, 600, 56, 4);

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Generates the "Thanks for visiting" wooden/pine signpost texture for Section 6.
 */
export function createSignpostTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Pine green inner border & gold header strip
  ctx.strokeStyle = '#0D3B3E';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = '#D4A843';
  ctx.fillRect(28, 28, w - 56, 8);

  ctx.fillStyle = '#0D3B3E';
  ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thanks for visiting', w / 2, 128);

  ctx.fillStyle = '#B03A5B';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('PORTO · FEUP · SWE & DATA', w / 2, 178);

  return configureColorTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

/**
 * Soft radial ground contact shadow texture (zero Z-fighting).
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(13, 59, 62, 0.34)');
  grad.addColorStop(0.55, 'rgba(13, 59, 62, 0.14)');
  grad.addColorStop(1, 'rgba(13, 59, 62, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
