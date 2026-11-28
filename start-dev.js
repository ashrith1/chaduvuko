import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\x1b[36m%s\x1b[0m', '🚀 Launching Chaduvuko Study Tracker (Backend + Frontend)...');

// 1. Start backend server using the exact running node executable directly
const server = spawn(process.execPath, ['index.js'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit'
});

// 2. Start client dev server using npm-cli directly (avoids cmd.exe space & DEP0190 warnings)
const npmCliPath = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');

let client;
if (fs.existsSync(npmCliPath)) {
  client = spawn(process.execPath, [npmCliPath, 'run', 'dev'], {
    cwd: path.join(__dirname, 'client'),
    stdio: 'inherit'
  });
} else {
  client = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'client'),
    stdio: 'inherit',
    shell: true
  });
}

server.on('error', (err) => console.error('Failed to start backend server:', err));
client.on('error', (err) => console.error('Failed to start client dev server:', err));

process.on('SIGINT', () => {
  server.kill();
  client.kill();
  process.exit();
});
