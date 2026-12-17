const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('package metadata and macOS build identity are generic', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.name, 'interview-assistant');
  assert.equal(pkg.author, 'Khaled Almahamid');
  assert.equal(pkg.maintainer, 'Khaled Almahamid');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.productName, 'Interview Assistant');
  assert.equal(pkg.appId, 'com.ai.interviewassistant');
  assert.equal(pkg.engines.node, '>=18');
  assert.equal(pkg.scripts['build:mac'], 'node scripts/build.js mac');
  assert.equal(pkg.scripts['build:win'], 'node scripts/build.js win');
  assert.ok(fs.existsSync(path.join(root, 'build', 'icon.ico')));
});

test('renderer has a restrictive provider allowlist and safe markdown escaping', () => {
  const html = read('index.html');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /connect-src[^;]*api\.groq\.com[^;]*api\.openai\.com[^;]*api\.anthropic\.com/);
  assert.match(html, /function esc\(t\)/);
  assert.match(html, /function fetchWithTimeout\(/);
});

test('main process keeps renderer IPC and credential storage guarded', () => {
  const main = read('main.js');
  assert.match(main, /contextIsolation: true/);
  assert.match(main, /nodeIntegration: false/);
  assert.match(main, /sandbox: true/);
  assert.match(main, /function requireTrustedRenderer\(event\)/);
  assert.match(main, /safeStorage\.isAsyncEncryptionAvailable/);
  assert.match(main, /safeStorage\.encryptStringAsync/);
  assert.match(main, /safeStorage\.decryptStringAsync/);
  assert.doesNotMatch(main, /safeStorage\.isEncryptionAvailable\(/);
  assert.doesNotMatch(main, /safeStorage\.encryptString\(/);
  assert.doesNotMatch(main, /safeStorage\.decryptString\(/);
  assert.doesNotMatch(main, /profile-defaults\.json/);
});

test('personal defaults and build artifacts are not tracked inputs', () => {
  assert.ok(!fs.existsSync(path.join(root, '.local', 'profile-defaults.json')));
  const ignore = read('.gitignore');
  for (const value of ['node_modules/', 'dist/', '.local/', 'credentials.bin']) assert.match(ignore, new RegExp(value.replace('.', '\\.')));
});
