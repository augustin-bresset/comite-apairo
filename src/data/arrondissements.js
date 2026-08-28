// Carte schématique de Paris : centroïdes des 20 arrondissements (coordonnées
// dans la viewBox 10 30 920 700), surnoms, Seine, bois, monuments.

export const ARROND = [
  { n: 1,  x: 430, y: 430, nom: 'Louvre' },
  { n: 2,  x: 450, y: 330, nom: 'Sentier' },
  { n: 3,  x: 555, y: 350, nom: 'Haut-Marais' },
  { n: 4,  x: 545, y: 455, nom: 'Le Marais' },
  { n: 5,  x: 520, y: 565, nom: 'Quartier latin' },
  { n: 6,  x: 415, y: 540, nom: 'Saint-Germain' },
  { n: 7,  x: 305, y: 490, nom: 'Invalides' },
  { n: 8,  x: 320, y: 375, nom: 'Champs-Élysées' },
  { n: 9,  x: 405, y: 230, nom: 'Opéra – SoPi' },
  { n: 10, x: 555, y: 245, nom: 'Canal Saint-Martin' },
  { n: 11, x: 655, y: 420, nom: 'Oberkampf – Bastille' },
  { n: 12, x: 775, y: 520, nom: 'Bercy – Aligre' },
  { n: 13, x: 610, y: 640, nom: 'Butte-aux-Cailles' },
  { n: 14, x: 450, y: 655, nom: 'Montparnasse' },
  { n: 15, x: 290, y: 610, nom: 'Vaugirard' },
  { n: 16, x: 150, y: 480, nom: 'Passy' },
  { n: 17, x: 280, y: 260, nom: 'Batignolles' },
  { n: 18, x: 500, y: 130, nom: 'Montmartre' },
  { n: 19, x: 680, y: 190, nom: 'Buttes-Chaumont' },
  { n: 20, x: 720, y: 320, nom: 'Belleville – Ménilmuche' },
];

export const CITY = { cx: 462, cy: 392, rx: 392, ry: 342 };
export const VIEWBOX = '10 30 920 700';

export const SEINE_D =
  'M 862 605 C 760 615 700 540 615 515 C 545 493 505 512 470 492 ' +
  'C 430 469 372 418 315 432 C 258 446 245 515 185 552 C 158 568 130 572 100 578';

export function arrById(zid) {
  const n = parseInt(zid.slice(1), 10);
  return ARROND.find((a) => a.n === n) || null;
}
export function arrLabel(a) {
  return (a.n === 1 ? '1er' : a.n + 'e') + ' — ' + a.nom;
}
export function arrLabelById(zid) {
  const a = arrById(zid);
  return a ? arrLabel(a) : null;
}
