// Automated screenshot capture script for FinTrack Sovereign
import { spawn, execSync } from 'node:child_process';
import { readFileSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const shotsConfigPath = join(here, 'shots.json');
const shots = JSON.parse(readFileSync(shotsConfigPath, 'utf8'));

const outDir = join(here, 'screenshots');
if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

const PORT = 8094;
console.log(`Starting server on port ${PORT}...`);
const serverProcess = spawn('node', ['--experimental-strip-types', 'serve.ts', '--port', String(PORT)], {
  cwd: here,
  stdio: 'inherit',
});

// Wait 1.5 seconds for server to be fully ready
await new Promise((r) => setTimeout(r, 1500));

let success = true;

try {
  for (const shot of shots) {
    const targetUrl = `http://127.0.0.1:${PORT}/${shot.path || ''}`;
    const outFile = join(outDir, shot.file);
    const { width, height } = shot.viewport;

    console.log(`Capturing ${shot.file} (${width}x${height}) at ${targetUrl}...`);

    const chromeCmd = [
      'google-chrome-stable',
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      `--window-size=${width},${height}`,
      '--hide-scrollbars',
      '--virtual-time-budget=3000',
      `--screenshot=${outFile}`,
      `"${targetUrl}"`,
    ].join(' ');

    execSync(chromeCmd, { stdio: 'pipe' });

    const stats = statSync(outFile);
    console.log(`Captured ${shot.file}: ${stats.size} bytes`);
    if (stats.size > 262144) {
      console.error(`ERROR: ${shot.file} size (${stats.size}) exceeds limit of 262,144 bytes!`);
      success = false;
    }
  }
} catch (err) {
  console.error('Screenshot capture failed:', err);
  success = false;
} finally {
  serverProcess.kill('SIGTERM');
  console.log('Terminated server process.');
}

if (!success) {
  process.exit(1);
}
console.log('All screenshots captured and verified successfully!');
