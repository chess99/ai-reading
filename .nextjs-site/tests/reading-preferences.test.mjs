import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
  PREFERENCES_INIT_SCRIPT,
  resolveTheme,
} from '../lib/reading-preferences.ts';

test('reading preferences normalize invalid inputs and resolve system theme', () => {
  assert.deepEqual(normalizePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(normalizePreferences({ theme: 'sepia', fontSize: 'huge' }), DEFAULT_PREFERENCES);
  assert.deepEqual(normalizePreferences({ theme: 'dark', fontSize: 'xl' }), { theme: 'dark', fontSize: 'xl' });
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.match(PREFERENCES_INIT_SCRIPT, /dataset\.theme=t/);
  assert.match(PREFERENCES_INIT_SCRIPT, /dataset\.fontSize=f/);
});

test('layout injects pre-hydration preferences script and globals define dark & font-size tokens', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
  const settings = readFileSync(new URL('../components/SettingsContent.tsx', import.meta.url), 'utf8');

  assert.match(layout, /PREFERENCES_INIT_SCRIPT/);
  assert.match(layout, /suppressHydrationWarning/);
  assert.match(css, /html\[data-theme="dark"\]/);
  assert.match(css, /html\[data-font-size="xl"\]/);
  assert.match(css, /font-size:\s*var\(--reader-font-size\)/);
  assert.match(settings, /阅读外观/);
  assert.match(settings, /正文字号/);
  assert.doesNotMatch(settings, /\balert\(|\bconfirm\(/);
});
