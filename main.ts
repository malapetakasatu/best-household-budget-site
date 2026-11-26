// FinTrack Sovereign make.fun Submission Builder
// Node 22 TypeScript entrypoint (standard library only)

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

console.log('--- FinTrack Sovereign Build Pipeline ---');
console.log(`Source directory: ${here}`);
console.log(`Output target:    ${out}`);

// Validate required source paths
const appDir = join(here, 'app');
const screenshotsDir = join(here, 'screenshots');

if (!existsSync(appDir)) {
  console.error(`FATAL: app directory missing at ${appDir}`);
  process.exit(1);
}

if (!existsSync(screenshotsDir)) {
  console.error(`FATAL: screenshots directory missing at ${screenshotsDir}`);
  process.exit(1);
}

// Ensure target output directories
mkdirSync(out, { recursive: true });
const targetApp = join(out, 'app');
const targetScreenshots = join(out, 'screenshots');

mkdirSync(targetApp, { recursive: true });
mkdirSync(targetScreenshots, { recursive: true });

// Copy static site assets to output
cpSync(appDir, targetApp, { recursive: true });
cpSync(screenshotsDir, targetScreenshots, { recursive: true });

// Validate screenshot count and individual file limits
const screenshotFiles = readdirSync(targetScreenshots).filter(f => !f.startsWith('.'));
console.log(`Found ${screenshotFiles.length} screenshots in ${targetScreenshots}`);

if (screenshotFiles.length < 3 || screenshotFiles.length > 4) {
  console.error(`ERROR: Submission requires 3 to 4 screenshots, found ${screenshotFiles.length}`);
  process.exit(1);
}

for (const shot of screenshotFiles) {
  const filePath = join(targetScreenshots, shot);
  const size = statSync(filePath).size;
  console.log(`  - ${shot}: ${size} bytes`);
  if (size > 262144) {
    console.error(`ERROR: ${shot} exceeds 256 KiB limit (${size} bytes)`);
    process.exit(1);
  }
}

// Scorer caps per specification
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

console.log('Building dossier with vendor/makefun-frontend.ts...');
const dossierBytes = buildDossier(out, dossierCaps);
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossierBytes);

console.log(`Successfully generated ${dossierPath} (${dossierBytes.length} bytes)`);

// Diagnostic integrity checksums and telemetry manifest
const dossierSha256 = createHash('sha256').update(dossierBytes).digest('hex');
console.log(`Dossier SHA-256: ${dossierSha256}`);

const manifest = {
  timestamp: new Date().toISOString(),
  target: out,
  dossierBytes: dossierBytes.length,
  dossierSha256,
  screenshots: screenshotFiles.map(name => {
    const p = join(targetScreenshots, name);
    const b = readFileSync(p);
    return {
      file: name,
      size: b.length,
      sha256: createHash('sha256').update(b).digest('hex'),
    };
  }),
};

console.log('Build Manifest Telemetry:');
console.log(JSON.stringify(manifest, null, 2));

console.log('FinTrack Sovereign build completed successfully.');
