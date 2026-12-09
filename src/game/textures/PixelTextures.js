import * as THREE from 'three';

function createCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedTextures = null;

export function getPixelTextures() {
  if (cachedTextures || typeof document === 'undefined') return cachedTextures;

  const soil = createCanvasTexture(16, (ctx, s) => {
    const palette = ['#754326', '#8E542E', '#5B321A', '#A16339', '#4E2B16'];
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const idx = (x * 7 + y * 13 + ((x ^ y) % 5)) % palette.length;
        ctx.fillStyle = palette[idx];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  const grass = createCanvasTexture(
    16,
    (ctx, s) => {
      const palette = ['#64B947', '#73CA54', '#56A73B', '#82D962'];
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const idx = (x * 5 + y * 11 + ((x * y) % 7)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 2, 2);
        }
      }
    },
    20,
    20
  );

  const dirtPad = createCanvasTexture(
    16,
    (ctx, s) => {
      const palette = ['#D49E5A', '#C58E4B', '#E2AD6A', '#B57F3F'];
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const idx = (x * 3 + y * 9 + ((x + y) % 3)) % palette.length;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 2, 2);
        }
      }
    },
    8,
    8
  );

  const hazard = createCanvasTexture(16, (ctx, s) => {
    ctx.fillStyle = '#FFC928';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#241A16';
    for (let i = -s; i < s * 2; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 4, 0);
      ctx.lineTo(i - s + 4, s);
      ctx.lineTo(i - s, s);
      ctx.closePath();
      ctx.fill();
    }
  });

  const redWhite = createCanvasTexture(16, (ctx, s) => {
    ctx.fillStyle = '#FFF0C5';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#EF4444';
    for (let i = -s; i < s * 2; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 4, 0);
      ctx.lineTo(i - s + 4, s);
      ctx.lineTo(i - s, s);
      ctx.closePath();
      ctx.fill();
    }
  });

  const concrete = createCanvasTexture(16, (ctx, s) => {
    const palette = ['#D6C4A8', '#C5B397', '#E3D2B7', '#B4A184'];
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const idx = (x * 11 + y * 3) % palette.length;
        ctx.fillStyle = palette[idx];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  const woodCrate = createCanvasTexture(16, (ctx, s) => {
    ctx.fillStyle = '#945834';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#50301F';
    ctx.fillRect(0, 0, s, 2);
    ctx.fillRect(0, s - 2, s, 2);
    ctx.fillRect(0, 0, 2, s);
    ctx.fillRect(s - 2, 0, 2, s);
    ctx.fillStyle = '#754326';
    ctx.fillRect(2, 7, s - 4, 2);
  });

  cachedTextures = { soil, grass, dirtPad, hazard, redWhite, concrete, woodCrate };
  return cachedTextures;
}
