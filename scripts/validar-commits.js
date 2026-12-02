#!/usr/bin/env node
/**
 * Verifica que los commits de un rango sigan Conventional Commits.
 * Uso: node scripts/validar-commits.js <desde> <hasta>
 *      node scripts/validar-commits.js --mensaje "feat(api): ..."
 */
import { execFileSync } from 'node:child_process';

export const TIPOS = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'];
const PATRON = new RegExp(`^(${TIPOS.join('|')})(\\([a-z0-9-]+\\))?!?: \\S.{0,98}$`);

export function esConvencional(mensaje) {
  const titulo = mensaje.split('\n')[0];
  return PATRON.test(titulo) || /^Merge /.test(titulo);
}

function principal(argumentos) {
  let mensajes;
  if (argumentos[0] === '--mensaje') {
    mensajes = [argumentos[1] ?? ''];
  } else {
    const [desde, hasta = 'HEAD'] = argumentos;
    if (!desde) {
      console.error('Uso: node scripts/validar-commits.js <desde> <hasta>');
      process.exit(2);
    }
    const salida = execFileSync('git', ['log', '--format=%s', `${desde}..${hasta}`], { encoding: 'utf8' });
    mensajes = salida.split('\n').filter(Boolean);
  }

  const invalidos = mensajes.filter((mensaje) => !esConvencional(mensaje));
  if (invalidos.length) {
    console.error('Commits que no siguen Conventional Commits:');
    for (const mensaje of invalidos) console.error(`  - ${mensaje}`);
    console.error(`Formato: tipo(alcance opcional): descripción. Tipos: ${TIPOS.join(', ')}.`);
    process.exit(1);
  }
  console.log(`${mensajes.length} commit(s) válidos.`);
}

if (import.meta.url === `file://${process.argv[1]}`) principal(process.argv.slice(2));
