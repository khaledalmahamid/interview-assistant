const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { packager } = require('@electron/packager');

const root = path.resolve(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const target = process.argv[2] || (process.platform === 'win32' ? 'win' : 'mac');
const isWindows = target === 'win';
const platform = isWindows ? 'win32' : 'darwin';
const arch = isWindows ? 'x64' : (process.arch === 'arm64' ? 'arm64' : 'x64');
const appName = pkg.productName;
const dist = path.join(root, 'dist');
const electronVersion = pkg.devDependencies.electron.replace(/^[^0-9]*/, '');

const ignored = [
  /^\/\.git(?:\/|$)/,
  /^\/\.local(?:\/|$)/,
  /^\/dist(?:\/|$)/,
  /^\/node_modules(?:\/|$)/,
  /^\/scripts(?:\/|$)/,
  /^\/docs(?:\/|$)/,
  /^\/tests(?:\/|$)/,
  /^\/\.github(?:\/|$)/,
  /^\/build\/icon\.(icns|ico|svg)$/,
  /^\/README\.md$/,
  /^\/LICENSE$/,
  /^\/CHANGELOG\.md$/,
  /^\/CONTRIBUTING\.md$/,
  /^\/SECURITY\.md$/,
  /^\/THIRD_PARTY_NOTICES\.md$/
];

async function build() {
  if (target !== 'mac' && target !== 'win') throw new Error('Usage: node scripts/build.js <mac|win>');
  fs.rmSync(dist, { recursive: true, force: true });
  const options = {
    dir: root,
    name: appName,
    out: dist,
    platform,
    arch,
    electronVersion,
    appVersion: pkg.version,
    icon: path.join(root, 'build', isWindows ? 'icon.ico' : 'icon.icns'),
    overwrite: true,
    prune: true,
    ignore: ignored
  };
  if (isWindows) {
    options.win32metadata = {
      CompanyName: pkg.author,
      FileDescription: pkg.description,
      OriginalFilename: `${appName}.exe`,
      ProductName: appName,
      InternalName: appName,
      FileVersion: pkg.version,
      ProductVersion: pkg.version
    };
  } else {
    options.appBundleId = pkg.appId;
    options.appCategoryType = 'public.app-category.productivity';
    options.darwinDarkModeSupport = false;
  }

  const [appPath] = await packager(options);
  const archive = path.join(dist, `${appName}-${pkg.version}-${arch}.zip`);
  if (isWindows) {
    if (process.platform === 'win32') {
      const source = appPath.replace(/'/g, "''");
      const destination = archive.replace(/'/g, "''");
      execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
        `Compress-Archive -Path '${source}\\*' -DestinationPath '${destination}' -Force`], { stdio: 'inherit' });
    } else {
      execFileSync('zip', ['-qr', archive, path.basename(appPath)], {
        cwd: path.dirname(appPath),
        stdio: 'inherit'
      });
    }
    console.log(`created: ${archive}`);
    return;
  }

  const dmg = path.join(dist, `${appName}-${pkg.version}-${arch}.dmg`);
  execFileSync('hdiutil', [
    'create', '-volname', appName, '-srcfolder', appPath,
    '-ov', '-format', 'UDZO', dmg
  ], { stdio: 'inherit' });
  console.log(`created: ${dmg}`);
}

build().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
