// Shared pieces of the interface: rounded panels, chips, text helpers and number
// formatting. Every screen draws through these so the task banner, the map, the passport
// and the title card share one visual language.

export const UI_FONT = '"DejaVu Sans", system-ui, sans-serif';

export function font(size, weight = 700) {
  return `${weight} ${size}px ${UI_FONT}`;
}

export function panel(ctx, x, y, width, height, options = {}) {
  const radius = options.radius ?? 10;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = options.fill ?? 'rgba(10, 20, 26, 0.86)';
  ctx.fill();
  if (options.stroke !== false) {
    ctx.strokeStyle = options.stroke ?? 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = options.lineWidth ?? 1.5;
    ctx.stroke();
  }
  if (options.accent) {
    ctx.fillStyle = options.accent;
    ctx.beginPath();
    ctx.roundRect(x, y, 5, height, [radius, 0, 0, radius]);
    ctx.fill();
  }
  ctx.restore();
}

export function chip(ctx, x, y, width, height, text, options = {}) {
  const radius = options.radius ?? 7;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = options.fill ?? '#ffd23f';
  ctx.fill();
  if (options.stroke) {
    ctx.strokeStyle = options.stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.fillStyle = options.colour ?? '#20242a';
  ctx.font = font(options.size ?? 12, options.weight ?? 700);
  ctx.textAlign = options.align ?? 'center';
  ctx.textBaseline = 'middle';
  const textX = options.align === 'left' ? x + 9 : options.align === 'right' ? x + width - 9 : x + width / 2;
  ctx.fillText(text, textX, y + height / 2 + 0.5);
  ctx.restore();
}

export function text(ctx, value, x, y, options = {}) {
  ctx.save();
  ctx.font = font(options.size ?? 13, options.weight ?? 700);
  ctx.fillStyle = options.colour ?? '#ffffff';
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  if (options.shadow) {
    ctx.shadowColor = options.shadow;
    ctx.shadowBlur = options.shadowBlur ?? 6;
  }
  ctx.fillText(value, x, y);
  ctx.restore();
}

export function wrapLines(ctx, value, maxWidth) {
  const words = String(value).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function formatMetres(metres) {
  if (metres >= 1000) return `${(metres / 1000).toFixed(2)} km`;
  return `${Math.round(metres)} m`;
}

export function pad2(value) {
  return String(value).padStart(2, '0');
}

export function drawKeyHint(ctx, x, y, key, label, options = {}) {
  ctx.save();
  ctx.font = font(11, 700);
  const keyWidth = Math.max(20, ctx.measureText(key).width + 12);
  chip(ctx, x, y, keyWidth, 20, key, { fill: options.keyFill ?? '#f2f6f8', colour: '#1a2228', size: 11 });
  ctx.fillStyle = options.colour ?? 'rgba(240, 248, 250, 0.86)';
  ctx.font = font(11, 600);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + keyWidth + 7, y + 10);
  ctx.restore();
  return keyWidth + 7 + ctx.measureText(label).width;
}

export function drawTaskSegments(ctx, x, y, width, height, tasks, completed, activeIndex) {
  const gap = 2;
  const cell = (width - gap * (tasks.length - 1)) / tasks.length;
  for (let i = 0; i < tasks.length; i++) {
    const cx = x + i * (cell + gap);
    ctx.fillStyle = i < completed ? '#ffd23f' : i === activeIndex ? 'rgba(255, 210, 63, 0.55)' : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.roundRect(cx, y, cell, height, 2);
    ctx.fill();
  }
}

export function drawVignette(ctx, width, height) {
  const gradient = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.36, width / 2, height / 2, Math.max(width, height) * 0.72);
  gradient.addColorStop(0, 'rgba(6, 12, 16, 0)');
  gradient.addColorStop(1, 'rgba(6, 12, 16, 0.42)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
