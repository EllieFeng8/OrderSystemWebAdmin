import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));

async function collectFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(filename));
    else if (/\.jsx?$/.test(entry.name)) files.push(filename);
  }
  return files;
}

// Match the existing syntax check, using Vite's in-process transformer.
const files = [...await collectFiles(path.join(root, 'src')), path.join(root, 'vite.config.js')];
let failed = 0;
for (const filename of files) {
  try {
    await transformWithOxc(await readFile(filename, 'utf8'), filename);
  } catch (error) {
    failed += 1;
    console.error(`${path.relative(root, filename)}\n${error.message}`);
  }
}

if (failed > 0) {
  console.error(`Syntax check failed: ${failed} of ${files.length} files.`);
  process.exitCode = 1;
} else {
  console.log(`Syntax check passed: ${files.length} JavaScript/JSX files.`);
}
