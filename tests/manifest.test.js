import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');
const extensionDir = path.join(projectRoot, 'extension');

test('Manifest V3 Structure & Asset Verification', async (t) => {
  const manifestPath = path.join(extensionDir, 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'manifest.json must exist');

  const content = fs.readFileSync(manifestPath, 'utf-8');
  let manifest;
  assert.doesNotThrow(() => {
    manifest = JSON.parse(content);
  }, 'manifest.json must be valid JSON');

  await t.test('verifies Manifest V3 required properties', () => {
    assert.equal(manifest.manifest_version, 3, 'manifest_version must be 3');
    assert.ok(manifest.name, 'name must be specified');
    assert.ok(manifest.version, 'version must be specified');
    assert.ok(manifest.description, 'description must be specified');
  });

  await t.test('verifies service worker file exists', () => {
    assert.ok(manifest.background?.service_worker, 'background service_worker must be specified');
    const workerPath = path.join(extensionDir, manifest.background.service_worker);
    assert.ok(fs.existsSync(workerPath), `background worker file must exist at ${workerPath}`);
  });

  await t.test('verifies popup files exist', () => {
    assert.ok(manifest.action?.default_popup, 'default_popup must be specified');
    const popupPath = path.join(extensionDir, manifest.action.default_popup);
    assert.ok(fs.existsSync(popupPath), `default_popup must exist at ${popupPath}`);
  });

  await t.test('verifies options page file exists', () => {
    assert.ok(manifest.options_page, 'options_page must be specified');
    const optionsPath = path.join(extensionDir, manifest.options_page);
    assert.ok(fs.existsSync(optionsPath), `options_page must exist at ${optionsPath}`);
  });

  await t.test('verifies all icon files exist on disk', () => {
    const iconSizes = ['16', '32', '48', '128'];
    for (const size of iconSizes) {
      const relPath = manifest.icons?.[size];
      assert.ok(relPath, `manifest.icons must define size ${size}`);
      const iconPath = path.join(extensionDir, relPath);
      assert.ok(fs.existsSync(iconPath), `icon file must exist at ${iconPath}`);
      const stats = fs.statSync(iconPath);
      assert.ok(stats.size > 0, `icon ${size} must not be empty`);
    }
  });

  await t.test('verifies content scripts and css files exist', () => {
    assert.ok(Array.isArray(manifest.content_scripts), 'content_scripts must be an array');
    for (const cs of manifest.content_scripts) {
      for (const jsFile of (cs.js || [])) {
        const jsPath = path.join(extensionDir, jsFile);
        assert.ok(fs.existsSync(jsPath), `content script JS must exist: ${jsPath}`);
      }
      for (const cssFile of (cs.css || [])) {
        const cssPath = path.join(extensionDir, cssFile);
        assert.ok(fs.existsSync(cssPath), `content script CSS must exist: ${cssPath}`);
      }
    }
  });
});
