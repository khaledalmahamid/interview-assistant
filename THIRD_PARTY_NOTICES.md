# Third-party notices

The application uses Electron and `@electron/packager` as development and packaging tools. Their licenses and the licenses of transitive packages are recorded in `package-lock.json`.

- Electron: MIT license.
- `@electron/packager`: BSD-2-Clause license.

The final lockfile review found license metadata for all 52 installed package entries; none is missing a license field. The recorded license expressions are MIT, BSD-2-Clause, BlueOak-1.0.0, Apache-2.0, and ISC. No third-party source code is vendored in the application tree. A binary distributor should generate the exact notices required for the resolved lockfile and retain this file with the release materials.

The application icon in `build/` is an original project asset. No web fonts or remote font imports are bundled.

## Inherited application code

The initial independent application retained substantial portions of the existing Electron renderer and main-process implementation. The inherited `pyk-boo` copyright notice is therefore preserved in `LICENSE`; it is not project branding or a repository link. Current maintenance and subsequent original changes are by Khaled Almahamid.
