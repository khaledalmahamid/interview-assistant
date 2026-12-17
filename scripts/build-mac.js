const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { packager } = require('@electron/packager');

const root = path.resolve(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const dist = path.join(root, 'dist');
const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
const appName = pkg.productName;

async function build() {
  fs.rmSync(dist, { recursive: true, force: true });
  const [appPath] = await packager({
    dir: root,
    name: appName,
    out: dist,
    platform: 'darwin',
    arch,
    electronVersion: pkg.devDependencies.electron.replace(/^[^0-9]*/, ''),
    appBundleId: pkg.appId,
    appVersion: pkg.version,
    // Electron Packager appends the platform icon extension itself.
    icon: path.join(root, 'build', 'icon'),
    overwrite: true,
    prune: true,
    appCategoryType: 'public.app-category.productivity',
    darwinDarkModeSupport: false,
    ignore: [
      /^\/\.git(?:\/|$)/,
      /^\/\.local(?:\/|$)/,
      /^\/dist(?:\/|$)/,
      /^\/node_modules(?:\/|$)/,
      /^\/scripts(?:\/|$)/,
      /^\/docs(?:\/|$)/,
      /^\/tests(?:\/|$)/,
      /^\/\.github(?:\/|$)/,
      /^\/build\/icon\.(icns|svg)$/,
      /^\/README\.md$/,
      /^\/LICENSE$/,
      /^\/CHANGELOG\.md$/,
      /^\/CONTRIBUTING\.md$/,
      /^\/SECURITY\.md$/,
      /^\/THIRD_PARTY_NOTICES\.md$/
    ]
  });

  const dmg = path.join(dist, `${appName}-${pkg.version}-${arch}.dmg`);
  if (process.platform === 'darwin') {
    execFileSync('hdiutil', [
      'create', '-volname', appName, '-srcfolder', appPath,
      '-ov', '-format', 'UDZO', dmg
    ], { stdio: 'inherit' });
  } else {
    console.warn('DMG creation is available only on macOS; packaged app:', appPath);
  }
}

build().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
