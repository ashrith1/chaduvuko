import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Detect node & npm binaries
const defaultNode = 'C:\\Program Files\\nodejs\\node.exe';
const defaultNpm = 'C:\\Program Files\\nodejs\\npm.cmd';

const nodeCmd = fs.existsSync(defaultNode) ? defaultNode : 'node';
const npmCmd = fs.existsSync(defaultNpm) ? defaultNpm : 'npm';

console.log('\x1b[36m%s\x1b[0m', '🚀 Launching Chaduvuko Study Tracker (Backend + Frontend)...');

// 1. Start backend server
const server = spawn(nodeCmd, ['index.js'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true
});

// 2. Start client dev server
const client = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true
});

process.on('SIGINT', () => {
  server.kill();
  client.kill();
  process.exit();
});
