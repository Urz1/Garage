import * as THREE from "three";

/**
 * Generates a repeating zig-zag winter tire tread normal map on an offscreen canvas.
 */
export function createWinterTreadNormalMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Neutral normal base (#8080FF)
  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, size, size);

  // Circumferential main drainage grooves (darker blue/purple normal edges)
  const grooves = [120, 256, 392];
  grooves.forEach((gx) => {
    const grad = ctx.createLinearGradient(gx - 14, 0, gx + 14, 0);
    grad.addColorStop(0, "rgb(80, 128, 230)");
    grad.addColorStop(0.5, "rgb(128, 128, 175)");
    grad.addColorStop(1, "rgb(176, 128, 230)");
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 14, 0, 28, size);
  });

  // Zig-zag winter sipes across tread blocks
  ctx.lineWidth = 4;
  for (let y = -32; y < size + 32; y += 32) {
    // Left shoulder angled blocks
    ctx.strokeStyle = "rgb(100, 165, 220)";
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(104, y + 18);
    ctx.stroke();

    // Center zig-zag sipes
    ctx.strokeStyle = "rgb(155, 95, 215)";
    ctx.beginPath();
    ctx.moveTo(136, y + 10);
    ctx.lineTo(195, y);
    ctx.lineTo(240, y + 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(272, y + 14);
    ctx.lineTo(325, y);
    ctx.lineTo(376, y + 10);
    ctx.stroke();

    // Right shoulder angled blocks
    ctx.strokeStyle = "rgb(156, 165, 220)";
    ctx.beginPath();
    ctx.moveTo(408, y + 18);
    ctx.lineTo(496, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle brushed aluminum normal map for rim & loyalty card.
 */
export function createBrushedMetalNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const y = Math.random() * size;
    const len = 30 + Math.random() * 140;
    const x = Math.random() * size;
    const shade = 116 + Math.floor(Math.random() * 24);
    ctx.strokeStyle = `rgb(${shade}, 128, 245)`;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp "SALTLINE" caliper paint decal texture.
 */
export function createCaliperDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#E84C16";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle machined edge highlight
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = "#F4F1EA";
  ctx.font = "900 58px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SALTLINE", canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
