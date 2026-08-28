// Génère les polygones d'arrondissements : diagramme de Voronoï des centroïdes,
// découpé dans l'ellipse de la ville (Sutherland–Hodgman). Résultat : des
// quartiers adjacents aux frontières organiques, façon carte réelle.
import { Delaunay } from 'd3-delaunay';
import { ARROND, CITY } from './arrondissements.js';

function signedArea(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

function clipPolygon(subject, clip) {
  const sign = signedArea(clip) > 0 ? 1 : -1;
  let output = subject;
  for (let i = 0; i < clip.length && output.length; i++) {
    const A = clip[i];
    const B = clip[(i + 1) % clip.length];
    const input = output;
    output = [];
    const inside = (P) => sign * ((B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0])) >= 0;
    const inter = (P, Q) => {
      const a1 = B[1] - A[1], b1 = A[0] - B[0], c1 = a1 * A[0] + b1 * A[1];
      const a2 = Q[1] - P[1], b2 = P[0] - Q[0], c2 = a2 * P[0] + b2 * P[1];
      const det = a1 * b2 - a2 * b1;
      return det === 0 ? P : [(b2 * c1 - b1 * c2) / det, (a1 * c2 - a2 * c1) / det];
    };
    for (let j = 0; j < input.length; j++) {
      const P = input[j], Q = input[(j + 1) % input.length];
      const inP = inside(P), inQ = inside(Q);
      if (inP) { output.push(P); if (!inQ) output.push(inter(P, Q)); }
      else if (inQ) { output.push(inter(P, Q)); }
    }
  }
  return output;
}

function centroidOf(poly) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const cr = x1 * y2 - x2 * y1;
    a += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr;
  }
  if (Math.abs(a) < 1e-6) {
    const n = poly.length || 1;
    return [poly.reduce((s, p) => s + p[0], 0) / n, poly.reduce((s, p) => s + p[1], 0) / n];
  }
  return [cx / (3 * a), cy / (3 * a)];
}

export function computeCells() {
  const points = ARROND.map((a) => [a.x, a.y]);
  const voronoi = Delaunay.from(points).voronoi([
    CITY.cx - CITY.rx - 60, CITY.cy - CITY.ry - 60,
    CITY.cx + CITY.rx + 60, CITY.cy + CITY.ry + 60,
  ]);
  const ellipse = [];
  const N = 72;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    ellipse.push([CITY.cx + CITY.rx * Math.cos(t), CITY.cy + CITY.ry * Math.sin(t)]);
  }
  return ARROND.map((a, i) => {
    const cell = voronoi.cellPolygon(i).slice(0, -1);
    const clipped = clipPolygon(cell, ellipse);
    const d = 'M ' + clipped.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ') + ' Z';
    const [lx, ly] = centroidOf(clipped);
    return { ...a, d, lx, ly };
  });
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Lumières de ville : semis déterministe de points dans l'ellipse.
export function cityLights(seed, count = 130) {
  const rand = mulberry32(seed);
  const dots = [];
  let guard = 0;
  while (dots.length < count && guard++ < count * 20) {
    const x = CITY.cx + (rand() * 2 - 1) * CITY.rx * 0.96;
    const y = CITY.cy + (rand() * 2 - 1) * CITY.ry * 0.96;
    const nx = (x - CITY.cx) / CITY.rx, ny = (y - CITY.cy) / CITY.ry;
    if (nx * nx + ny * ny <= 0.92) {
      dots.push({ x, y, r: 0.8 + rand() * 1.6, o: 0.1 + rand() * 0.35, warm: rand() < 0.65 });
    }
  }
  return dots;
}
