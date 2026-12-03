import * as THREE from 'three';

export function createPetalTexture(
  baseColorHex: string,
  accentColorHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, accentColorHex);
  grad.addColorStop(0.35, baseColorHex);
  grad.addColorStop(1, baseColorHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle botanical petal veins
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.6;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(128 + i * 6, 256);
    ctx.quadraticCurveTo(128 + i * 16, 130, 128 + i * 22, 10);
    ctx.stroke();
  }

  // Soft blush rim highlight
  const rimGrad = ctx.createRadialGradient(128, 30, 20, 128, 128, 160);
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createMeadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 270);
  baseGrad.addColorStop(0, '#A7CB9B');
  baseGrad.addColorStop(0.6, '#8FB885');
  baseGrad.addColorStop(1, '#7CA573');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Deterministic dappled sunlit patches and soft moss texture
  for (let i = 0; i < 180; i++) {
    const x = (i * 97) % 512;
    const y = (i * 173) % 512;
    const r = 10 + (i % 24);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(244, 250, 224, 0.14)' : 'rgba(92, 134, 86, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny wild meadow clover blossoms
  for (let i = 0; i < 45; i++) {
    const x = (i * 137 + 41) % 512;
    const y = (i * 211 + 29) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 226, 234, 0.55)' : 'rgba(255, 250, 240, 0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(62, 45, 52, 0.42)');
  grad.addColorStop(0.6, 'rgba(62, 45, 52, 0.14)');
  grad.addColorStop(1, 'rgba(62, 45, 52, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createButterflyWingTexture(
  primaryHex: string,
  secondaryHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Forewing + Hindwing silhouette on right side (x=0 is body hinge)
  ctx.save();
  const wingGrad = ctx.createLinearGradient(0, 0, 240, 240);
  wingGrad.addColorStop(0, secondaryHex);
  wingGrad.addColorStop(0.55, primaryHex);
  wingGrad.addColorStop(1, '#4A2535');

  // Upper forewing
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(4, 118);
  ctx.bezierCurveTo(40, 20, 210, 8, 242, 68);
  ctx.bezierCurveTo(250, 118, 175, 146, 12, 134);
  ctx.closePath();
  ctx.fill();

  // Lower hindwing
  ctx.beginPath();
  ctx.moveTo(6, 132);
  ctx.bezierCurveTo(130, 132, 198, 180, 168, 232);
  ctx.bezierCurveTo(135, 252, 42, 224, 6, 152);
  ctx.closePath();
  ctx.fill();

  // Delicate cream spots near wing tips
  ctx.fillStyle = 'rgba(255, 248, 245, 0.85)';
  const spots = [
    [206, 68, 9],
    [216, 92, 6],
    [186, 50, 7],
    [146, 206, 7],
    [122, 222, 5],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wing veins
  ctx.strokeStyle = 'rgba(74, 37, 53, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 122);
  ctx.quadraticCurveTo(110, 75, 220, 68);
  ctx.moveTo(10, 126);
  ctx.quadraticCurveTo(120, 108, 218, 108);
  ctx.moveTo(10, 138);
  ctx.quadraticCurveTo(90, 165, 154, 212);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
