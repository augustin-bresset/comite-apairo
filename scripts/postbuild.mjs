// Après `vite build` :
//  - docs/index.html  → copie du build complet (GitHub Pages sert /docs)
//  - dist/artifact.html → même contenu sans l'enveloppe doctype/html/head/body,
//    prêt à être publié comme Artifact claude.ai (la plateforme fournit le squelette)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const built = readFileSync('dist/index.html', 'utf8');

mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', built);

const head = built.match(/<head>([\s\S]*)<\/head>/)[1];
const body = built.match(/<body>([\s\S]*)<\/body>/)[1];
const content = (head + '\n' + body)
  .replace(/<meta charset="[^"]*"\s*\/?>/i, '')
  .trim() + '\n';
writeFileSync('dist/artifact.html', content);

console.log('postbuild ok — docs/index.html (Pages) + dist/artifact.html (claude.ai)');
