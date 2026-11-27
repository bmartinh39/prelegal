import fs from 'node:fs';
import path from 'node:path';
import git from 'isomorphic-git';

const dir = process.cwd();
const message = process.argv.slice(2).join(' ') || 'checkpoint';
const skippedDirectories = new Set([
  '.git',
  '.next',
  '.data',
  'node_modules',
  'coverage',
  'test-results',
  'playwright-report',
  'blob-report',
]);
const skippedFiles = new Set(['next-env.d.ts', 'tsconfig.tsbuildinfo']);

function listFiles(directory, base = '') {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (skippedDirectories.has(entry.name)) continue;
      files.push(...listFiles(path.join(directory, entry.name), relative));
      continue;
    }
    if (!entry.isFile()) continue;
    if (skippedFiles.has(entry.name)) continue;
    if (entry.name.startsWith('.env') && entry.name !== '.env.example') continue;
    files.push(relative);
  }
  return files;
}

await git.init({ fs, dir, defaultBranch: 'main' });

const files = listFiles(dir);
for (const filepath of files) {
  await git.add({ fs, dir, filepath });
}

const sha = await git.commit({
  fs,
  dir,
  message,
  author: { name: 'Prelegal Builder', email: 'builder@prelegal.local' },
});

console.log(`checkpoint ${sha.slice(0, 7)} — ${message}`);
