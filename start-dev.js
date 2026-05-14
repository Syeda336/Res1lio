import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('🚀 Starting Flask backend and Vite dev server...\n');

// Start Flask server
const flaskProcess = spawn('python', ['OpenAI.py'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

// Start Vite dev server
const viteProcess = spawn('npm', ['run', 'vite'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⛔ Shutting down...');
  flaskProcess.kill();
  viteProcess.kill();
  process.exit(0);
});

// Handle process errors
flaskProcess.on('error', (err) => {
  console.error('❌ Flask error:', err);
});

viteProcess.on('error', (err) => {
  console.error('❌ Vite error:', err);
});

flaskProcess.on('exit', (code) => {
  console.log(`\n⚠️ Flask exited with code ${code}`);
});

viteProcess.on('exit', (code) => {
  console.log(`\n⚠️ Vite exited with code ${code}`);
});
