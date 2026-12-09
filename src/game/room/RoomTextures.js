import * as THREE from 'three';

function makeCanvasTex(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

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

let roomTexturesCache = null;

export function getRoomTextures() {
  if (roomTexturesCache || typeof document === 'undefined') return roomTexturesCache;

  // Warm wooden wall planks
  const woodWall = makeCanvasTex(
    64,
    64,
    (ctx, w, h) => {
      const tones = ['#6B3E23', '#754427', '#5E351E', '#7F4B2C'];
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = tones[(x / 16) % tones.length];
        ctx.fillRect(x, 0, 16, h);
        // Vertical plank seam
        ctx.fillStyle = '#381E10';
        ctx.fillRect(x, 0, 1, h);
        // Subtle pixel wood grain
        ctx.fillStyle = 'rgba(255, 224, 178, 0.08)';
        ctx.fillRect(x + 4, 8, 2, 18);
        ctx.fillRect(x + 10, 28, 2, 22);
        ctx.fillStyle = 'rgba(36, 26, 22, 0.14)';
        ctx.fillRect(x + 7, 16, 2, 14);
        ctx.fillRect(x + 12, 4, 2, 16);
      }
      // Horizontal plank divider
      ctx.fillStyle = '#381E10';
      ctx.fillRect(0, 32, w, 1);
    },
    4,
    2
  );

  // Rich warm wooden desk/floor surface
  const woodDesk = makeCanvasTex(
    64,
    32,
    (ctx, w, h) => {
      const tones = ['#7A4728', '#854E2D', '#6D3E22', '#8D5532'];
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = tones[(y / 8) % tones.length];
        ctx.fillRect(0, y, w, 8);
        ctx.fillStyle = '#3A2012';
        ctx.fillRect(0, y, w, 1);
        ctx.fillStyle = 'rgba(255, 240, 197, 0.09)';
        ctx.fillRect((y * 3) % 40, y + 3, 18, 2);
      }
    },
    3,
    2
  );

  // Woven red/orange/amber checkered rug matching reference foreground
  const carpet = makeCanvasTex(32, 16, (ctx, w, h) => {
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(0, 0, w, h);
    // Border trim
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(1, 1, w - 2, h - 2);
    ctx.fillStyle = '#7C2D12';
    ctx.fillRect(2, 2, w - 4, h - 4);
    // Geometric inner checkerboard
    for (let y = 3; y < h - 3; y += 2) {
      for (let x = 3; x < w - 3; x += 2) {
        const checker = ((x + y) >> 1) % 3;
        ctx.fillStyle =
          checker === 0 ? '#DC2626' : checker === 1 ? '#F59E0B' : '#EA580C';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  // Framed pixel-art excavator illustration for right wall
  const framedArt = makeCanvasTex(48, 40, (ctx) => {
    // Cream mat
    ctx.fillStyle = '#FFF0C5';
    ctx.fillRect(0, 0, 48, 40);
    ctx.strokeStyle = '#D6B982';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 38);
    // Pixel excavator inside frame
    ctx.fillStyle = '#241A16';
    ctx.fillRect(9, 28, 16, 4);
    ctx.fillStyle = '#FFC928';
    ctx.fillRect(11, 29, 3, 2);
    ctx.fillRect(19, 29, 3, 2);
    ctx.fillRect(9, 21, 15, 7);
    ctx.fillStyle = '#50301F';
    ctx.fillRect(13, 13, 8, 8);
    ctx.fillStyle = '#39A9F5';
    ctx.fillRect(15, 15, 5, 5);
    ctx.fillStyle = '#FF8A00';
    ctx.fillRect(24, 17, 7, 4);
    ctx.fillStyle = '#FFC928';
    ctx.fillRect(29, 10, 6, 7);
    ctx.fillStyle = '#FF8A00';
    ctx.fillRect(34, 12, 4, 10);
    ctx.fillStyle = '#50301F';
    ctx.fillRect(33, 22, 6, 6);
  });

  // TV lower plaque "JCB DIGGER"
  const tvPlaque = makeCanvasTex(256, 48, (ctx, w, h) => {
    ctx.fillStyle = '#3B2C2E';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#241A16';
    ctx.fillRect(8, 4, w - 16, h - 8);
    ctx.fillStyle = '#FFF0C5';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JCB DIGGER', w / 2, h / 2 + 1);
  });

  // Speaker grille dots
  const speakerGrille = makeCanvasTex(16, 12, (ctx, w, h) => {
    ctx.fillStyle = '#3B2C2E';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#191112';
    for (let y = 2; y < h - 1; y += 3) {
      for (let x = 2; x < w - 1; x += 3) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  // Left console arrow deck decal
  const leftPadDecal = makeCanvasTex(64, 64, (ctx) => {
    ctx.fillStyle = '#3B2B28';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#94A3B8';
    // Left arrow
    ctx.fillRect(8, 28, 12, 8);
    // Right arrow
    ctx.fillStyle = '#FFF0C5';
    ctx.fillRect(44, 28, 12, 8);
    // Down arrow
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(28, 46, 8, 10);
  });

  // Right console front excavator emblem
  const miniLogo = makeCanvasTex(64, 32, (ctx) => {
    ctx.fillStyle = '#FFC928';
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = '#241A16';
    ctx.fillRect(14, 18, 22, 6);
    ctx.fillRect(18, 12, 12, 6);
    ctx.fillRect(32, 8, 12, 5);
    ctx.fillRect(42, 11, 5, 9);
  });

  roomTexturesCache = {
    woodWall,
    woodDesk,
    carpet,
    framedArt,
    tvPlaque,
    speakerGrille,
    leftPadDecal,
    miniLogo,
  };
  return roomTexturesCache;
}
