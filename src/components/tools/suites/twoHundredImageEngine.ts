export interface ImageRenderOutput {
  infoText: string;
  asciiText?: string;
  palette?: { hex: string; nearestName: string }[];
  dpiSummary?: { printWIn: string; printHIn: string; printWCm: string; printHCm: string; megapixels: string };
}

const PANTONE_REF: { name: string; rgb: [number, number, number] }[] = [
  { name: 'Pantone 2728 C (Indigo Blue)', rgb: [79, 70, 229] },
  { name: 'Pantone 185 C (Crimson Red)', rgb: [228, 0, 43] },
  { name: 'Pantone 354 C (Emerald Green)', rgb: [0, 177, 64] },
  { name: 'Pantone 116 C (Warm Yellow)', rgb: [255, 205, 0] },
  { name: 'Pantone 266 C (Royal Violet)', rgb: [117, 59, 189] },
  { name: 'Pantone 299 C (Cyan Sky)', rgb: [0, 163, 224] },
  { name: 'Pantone 1585 C (Vibrant Orange)', rgb: [255, 106, 19] },
  { name: 'Pantone 432 C (Slate Charcoal)', rgb: [51, 63, 72] },
  { name: 'Pantone Cool Gray 3 C', rgb: [200, 201, 199] },
  { name: 'Pantone Black C', rgb: [45, 41, 38] },
];

function nearestPantoneName(r: number, g: number, b: number): string {
  let best = PANTONE_REF[0].name;
  let bestDist = Infinity;
  for (const p of PANTONE_REF) {
    const d = (r - p.rgb[0]) ** 2 + (g - p.rgb[1]) ** 2 + (b - p.rgb[2]) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = p.name;
    }
  }
  return best;
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

export function renderTwoHundredImageTool(params: {
  toolId: string;
  canvas: HTMLCanvasElement;
  primaryImg: HTMLImageElement;
  secondaryImg: HTMLImageElement | null;
  intensity: number; // 0..100
  mode: string;
  splitPercent: number; // 0..100
  dpiTarget: number;
}): ImageRenderOutput {
  const { toolId, canvas, primaryImg, secondaryImg, intensity, mode, splitPercent, dpiTarget } = params;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { infoText: '2D canvas context unavailable.' };

  const w = Math.min(720, Math.max(360, primaryImg.naturalWidth || 640));
  const aspect = (primaryImg.naturalHeight || 420) / Math.max(1, primaryImg.naturalWidth || 640);
  const h = Math.min(540, Math.max(240, Math.round(w * aspect)));

  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);

  const amount = Math.max(0, Math.min(1, intensity / 100));

  switch (toolId) {
    case 'image-lut-cube-color-grading': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        let tr = r, tg = g, tb = b;
        if (mode === 'teal-orange') {
          tr = lum < 128 ? r * 0.85 : r * 1.15;
          tg = g * 0.98;
          tb = lum < 128 ? b * 1.25 : b * 0.82;
        } else if (mode === 'bw-silver') {
          const c = clampByte((lum - 128) * 1.25 + 128);
          tr = tg = tb = c;
        } else {
          // Fuji-style vivid contrast
          tr = clampByte((r - 128) * 1.18 + 130);
          tg = clampByte((g - 128) * 1.12 + 128);
          tb = clampByte((b - 128) * 1.15 + 124);
        }
        d[i] = clampByte(r + (tr - r) * amount);
        d[i + 1] = clampByte(g + (tg - g) * amount);
        d[i + 2] = clampByte(b + (tb - b) * amount);
      }
      ctx.putImageData(data, 0, 0);
      return { infoText: `Applied 3D color LUT (${mode}) at ${intensity}% intensity (${w}x${h}px).` };
    }

    case 'image-hdr-tonemapping-enhancer': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      const exposure = 1 + amount * 1.4;
      for (let i = 0; i < d.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          const lin = (d[i + c] / 255) * exposure;
          const mapped = lin / (1 + lin * 0.45);
          d[i + c] = clampByte(Math.pow(mapped, 0.92) * 255);
        }
      }
      ctx.putImageData(data, 0, 0);
      return { infoText: `Reinhard HDR tonemapping applied (exposure factor ${exposure.toFixed(2)}x).` };
    }

    case 'image-dominant-pantone-matcher': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
      for (let i = 0; i < d.length; i += 16) {
        const rq = Math.round(d[i] / 32) * 32;
        const gq = Math.round(d[i + 1] / 32) * 32;
        const bq = Math.round(d[i + 2] / 32) * 32;
        const key = `${rq},${gq},${bq}`;
        const cur = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
        cur.r += d[i]; cur.g += d[i + 1]; cur.b += d[i + 2]; cur.count += 1;
        buckets.set(key, cur);
      }
      const top = Array.from(buckets.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map((c) => {
          const r = Math.round(c.r / c.count);
          const g = Math.round(c.g / c.count);
          const b = Math.round(c.b / c.count);
          const hex = `#${[r, g, b].map((v) => clampByte(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
          return { hex, nearestName: nearestPantoneName(r, g, b) };
        });
      return {
        infoText: `Extracted top ${top.length} quantized color clusters and mapped nearest Pantone equivalents.`,
        palette: top,
      };
    }

    case 'image-iso-grain-synthesizer': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      const amp = amount * 65;
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() + Math.random() - 1) * amp;
        d[i] = clampByte(d[i] + n);
        d[i + 1] = clampByte(d[i + 1] + n);
        d[i + 2] = clampByte(d[i + 2] + n);
      }
      ctx.putImageData(data, 0, 0);
      return { infoText: `Synthesized analog ISO film grain (noise amplitude ±${Math.round(amp / 2)}).` };
    }

    case 'image-anamorphic-lens-flare-generator': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const cy = h * 0.42;
      const grad = ctx.createLinearGradient(0, cy, w, cy);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.5, `rgba(99, 179, 237, ${(0.75 * amount).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, cy - 10, w, 20);
      const glow = ctx.createRadialGradient(w * 0.5, cy, 4, w * 0.5, cy, 110);
      glow.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * amount).toFixed(2)})`);
      glow.addColorStop(0.35, `rgba(59, 130, 246, ${(0.45 * amount).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return { infoText: `Rendered horizontal anamorphic optical streak flare at ${intensity}% gain.` };
    }

    case 'image-stereoscopic-anaglyph-creator':
    case 'image-chromatic-aberration-prism': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const src = ctx.getImageData(0, 0, w, h);
      const out = ctx.createImageData(w, h);
      const shift = Math.max(2, Math.round(amount * 18));
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const rx = Math.min(w - 1, x + shift);
          const bx = Math.max(0, x - shift);
          out.data[i] = src.data[(y * w + rx) * 4];
          out.data[i + 1] = src.data[i + 1];
          out.data[i + 2] = src.data[(y * w + bx) * 4 + 2];
          out.data[i + 3] = src.data[i + 3];
        }
      }
      ctx.putImageData(out, 0, 0);
      return { infoText: `Applied ${shift}px red/cyan RGB horizontal displacement.` };
    }

    case 'image-dither-matrix-retro-converter': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      const d = data.data;
      const bayer4 = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
      ];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const threshold = ((bayer4[y & 3][x & 3] + 0.5) / 16) * 255;
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const val = lum > threshold ? 245 : 18;
          d[i] = d[i + 1] = d[i + 2] = val;
        }
      }
      ctx.putImageData(data, 0, 0);
      return { infoText: `Applied 4x4 Bayer ordered dithering bitmap quantization.` };
    }

    case 'image-focal-blur-tilt-shift-simulator': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const blurCanvas = document.createElement('canvas');
      blurCanvas.width = w;
      blurCanvas.height = h;
      const bctx = blurCanvas.getContext('2d');
      if (bctx) {
        bctx.filter = `blur(${Math.max(2, Math.round(amount * 10))}px) saturate(1.25)`;
        bctx.drawImage(primaryImg, 0, 0, w, h);
        // Paint blurred top and bottom strips
        const bandTop = Math.round(h * 0.3);
        const bandBot = Math.round(h * 0.68);
        ctx.drawImage(blurCanvas, 0, 0, w, bandTop, 0, 0, w, bandTop);
        ctx.drawImage(blurCanvas, 0, bandBot, w, h - bandBot, 0, bandBot, w, h - bandBot);
      }
      return { infoText: `Simulated miniature tilt-shift focal band (center sharp zone 30%..68%).` };
    }

    case 'image-circular-fisheye-barrel-corrector': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const src = ctx.getImageData(0, 0, w, h);
      const out = ctx.createImageData(w, h);
      const k = (amount - 0.3) * 0.6;
      const cx = w / 2, cy = h / 2, maxR = Math.hypot(cx, cy);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = (x - cx) / maxR, dy = (y - cy) / maxR;
          const r2 = dx * dx + dy * dy;
          const f = 1 + k * r2;
          const sx = Math.round(cx + dx * f * maxR);
          const sy = Math.round(cy + dy * f * maxR);
          const dstIdx = (y * w + x) * 4;
          if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
            const srcIdx = (sy * w + sx) * 4;
            out.data[dstIdx] = src.data[srcIdx];
            out.data[dstIdx + 1] = src.data[srcIdx + 1];
            out.data[dstIdx + 2] = src.data[srcIdx + 2];
            out.data[dstIdx + 3] = src.data[srcIdx + 3];
          }
        }
      }
      ctx.putImageData(out, 0, 0);
      return { infoText: `Applied radial barrel/pincushion lens distortion warp (k=${k.toFixed(2)}).` };
    }

    case 'image-ascii-colored-canvas-renderer': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const chars = '@%#*+=-:. ';
      const cellW = 8, cellH = 12;
      const lines: string[] = [];
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);
      ctx.font = 'bold 10px monospace';
      for (let y = 0; y < h; y += cellH) {
        let row = '';
        for (let x = 0; x < w; x += cellW) {
          const i = (y * w + x) * 4;
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const ch = chars[Math.min(chars.length - 1, Math.floor((lum / 255) * (chars.length - 1)))];
          row += ch;
          ctx.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;
          ctx.fillText(ch, x, y + 10);
        }
        lines.push(row);
      }
      return { infoText: `Rendered colored ASCII matrix (${lines[0]?.length || 0} cols x ${lines.length} rows).`, asciiText: lines.join('\n') };
    }

    case 'image-seamless-texture-tile-tester': {
      const tw = Math.floor(w / 2), th = Math.floor(h / 2);
      ctx.drawImage(primaryImg, 0, 0, tw, th);
      ctx.drawImage(primaryImg, tw, 0, tw, th);
      ctx.drawImage(primaryImg, 0, th, tw, th);
      ctx.drawImage(primaryImg, tw, th, tw, th);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(tw, 0, 0.5, h);
      ctx.strokeRect(0, th, w, 0.5);
      ctx.setLineDash([]);
      return { infoText: `2x2 seamless repeating tile preview rendered with seam crosshairs.` };
    }

    case 'image-normal-bump-map-generator': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const src = ctx.getImageData(0, 0, w, h);
      const out = ctx.createImageData(w, h);
      const strength = 1 + amount * 4;
      const lumAt = (x: number, y: number) => {
        const cx = Math.max(0, Math.min(w - 1, x));
        const cy = Math.max(0, Math.min(h - 1, y));
        const i = (cy * w + cx) * 4;
        return (0.299 * src.data[i] + 0.587 * src.data[i + 1] + 0.114 * src.data[i + 2]) / 255;
      };
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = (lumAt(x + 1, y) - lumAt(x - 1, y)) * strength;
          const dy = (lumAt(x, y + 1) - lumAt(x, y - 1)) * strength;
          const dz = 1.0;
          const len = Math.hypot(dx, dy, dz);
          const i = (y * w + x) * 4;
          out.data[i] = clampByte(((-dx / len) * 0.5 + 0.5) * 255);
          out.data[i + 1] = clampByte(((-dy / len) * 0.5 + 0.5) * 255);
          out.data[i + 2] = clampByte(((dz / len) * 0.5 + 0.5) * 255);
          out.data[i + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
      return { infoText: `Generated tangent-space Sobel normal map (strength ${strength.toFixed(1)}).` };
    }

    case 'image-spritesheet-grid-packer': {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      const cols = 4, rows = 2;
      const cw = Math.floor(w / cols), ch = Math.floor(h / rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.drawImage(primaryImg, c * cw + 4, r * ch + 4, cw - 8, ch - 8);
          ctx.strokeStyle = 'rgba(129,140,248,0.6)';
          ctx.strokeRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
        }
      }
      const atlas = JSON.stringify({ grid: { cols, rows, frameWidth: cw, frameHeight: ch, sheetWidth: w, sheetHeight: h } }, null, 2);
      return { infoText: `Packed 4x2 sprite atlas (${cw}x${ch} per frame).`, asciiText: atlas };
    }

    case 'image-diff-visual-comparison-slider': {
      const splitX = Math.round((splitPercent / 100) * w);
      ctx.drawImage(primaryImg, 0, 0, w, h);
      if (secondaryImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, w - splitX, h);
        ctx.clip();
        ctx.drawImage(secondaryImg, 0, 0, w, h);
        ctx.restore();
      } else {
        // Apply high-contrast filtered comparison on right side when only 1 image is loaded
        const rightData = ctx.getImageData(splitX, 0, Math.max(1, w - splitX), h);
        for (let i = 0; i < rightData.data.length; i += 4) {
          const lum = 0.299 * rightData.data[i] + 0.587 * rightData.data[i + 1] + 0.114 * rightData.data[i + 2];
          rightData.data[i] = rightData.data[i + 1] = rightData.data[i + 2] = clampByte(lum);
        }
        ctx.putImageData(rightData, splitX, 0);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(splitX - 1, 0, 2, h);
      return {
        infoText: secondaryImg
          ? `Comparing primary vs secondary image at ${splitPercent}% split.`
          : `Split comparison at ${splitPercent}% (upload a second image to compare two distinct files).`,
      };
    }

    case 'image-vignette-feather-radial-blender': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.55);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(0.9 * amount).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      return { infoText: `Applied radial feathered vignette at ${intensity}% darkness.` };
    }

    case 'image-dpi-print-dimension-calculator': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const nw = primaryImg.naturalWidth || w;
      const nh = primaryImg.naturalHeight || h;
      const dpi = Math.max(72, dpiTarget || 300);
      const printWIn = (nw / dpi).toFixed(2);
      const printHIn = (nh / dpi).toFixed(2);
      return {
        infoText: `Source Dimensions: ${nw} x ${nh} px | At ${dpi} DPI = ${printWIn}" x ${printHIn}" (${(Number(printWIn) * 2.54).toFixed(1)} x ${(Number(printHIn) * 2.54).toFixed(1)} cm).`,
        dpiSummary: {
          printWIn,
          printHIn,
          printWCm: (Number(printWIn) * 2.54).toFixed(1),
          printHCm: (Number(printHIn) * 2.54).toFixed(1),
          megapixels: ((nw * nh) / 1_000_000).toFixed(2),
        },
      };
    }

    case 'image-halftone-cmyk-dot-screen-generator': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      const step = Math.max(6, Math.round(6 + amount * 8));
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          const rad = ((1 - lum) * step) / 1.8;
          if (rad > 0.4) {
            ctx.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;
            ctx.beginPath();
            ctx.arc(x + step / 2, y + step / 2, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      return { infoText: `Rendered CMYK-style halftone dot matrix (pitch ${step}px).` };
    }

    case 'image-exif-geotag-privacy-remover': {
      ctx.drawImage(primaryImg, 0, 0, w, h);
      return { infoText: `Decoded & re-rendered raw RGBA pixels onto a clean HTML5 canvas. Downloading strips all EXIF GPS, camera serial, and IPTC metadata.` };
    }

    case 'image-perspective-four-point-keystone':
    default: {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      const skew = (amount - 0.5) * 0.28;
      ctx.save();
      ctx.setTransform(1, skew * 0.5, skew, 1 - Math.abs(skew) * 0.35, w * 0.05, h * 0.05);
      ctx.drawImage(primaryImg, 0, 0, w * 0.9, h * 0.9);
      ctx.restore();
      return { infoText: `Applied affine perspective keystone transform (skew=${skew.toFixed(2)}).` };
    }
  }
}
