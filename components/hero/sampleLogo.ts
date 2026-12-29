// Reads the logo PNGs and returns the particle data, with the logo `height` units tall.
const LAYERS = ["superiore", "inferiore", "s", "m"].map((n) => `/images/logo/${n}.png`);

export interface LogoPoints {
  positions: Float32Array;
  scatter: Float32Array;
  colors: Float32Array;
  randoms: Float32Array;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image failed to load: ${src}`));
    img.src = src;
  });
}

export async function sampleLogo(count: number, height = 3): Promise<LogoPoints> {
  const images = await Promise.all(LAYERS.map(loadImage));
  const h = 700;
  const w = Math.round((images[0].naturalWidth / images[0].naturalHeight) * h);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas not available");
  images.forEach((img) => ctx.drawImage(img, 0, 0, w, h));
  const { data } = ctx.getImageData(0, 0, w, h);

  const filled: number[] = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 128) filled.push(i);

  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const randoms = new Float32Array(count);

  for (let n = 0; n < count; n++) {
    // One particle per slice of the filled pixels: even coverage, no clumps
    const px = filled[Math.floor(((n + Math.random()) / count) * filled.length)];
    positions[n * 3] = (((px % w) + Math.random() - w / 2) / h) * height;
    positions[n * 3 + 1] = -((Math.floor(px / w) + Math.random() - h / 2) / h) * height;
    positions[n * 3 + 2] = (Math.random() - 0.5) * 0.12;

    // Random direction on a sphere, radius between 1.5 and 5
    const theta = Math.random() * Math.PI * 2;
    const z = Math.random() * 2 - 1;
    const flat = Math.sqrt(1 - z * z);
    const radius = 1.5 + Math.random() * 3.5;
    scatter[n * 3] = Math.cos(theta) * flat * radius;
    scatter[n * 3 + 1] = Math.sin(theta) * flat * radius;
    scatter[n * 3 + 2] = z * radius * 0.6;

    colors[n * 3] = data[px * 4] / 255;
    colors[n * 3 + 1] = data[px * 4 + 1] / 255;
    colors[n * 3 + 2] = data[px * 4 + 2] / 255;
    randoms[n] = Math.random();
  }
  return { positions, scatter, colors, randoms };
}
