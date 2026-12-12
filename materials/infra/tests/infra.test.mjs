import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, symlink, rm, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  loadConfig, validateConfig, destinations, certificateCovers, cacheControl, contentType,
  inventory, uploadCommands, validateTargets, selectSites, backend, infraRoot,
} from '../lib.mjs';

test('a release can target the slides or the React site', () => {
  assert.deepEqual(selectSites([]), ['materials', 'sample']);
  assert.deepEqual(selectSites(['--execute', '--site=sample'], ['--execute']), ['sample']);
  assert.deepEqual(selectSites(['--site=materials']), ['materials']);
  for (const args of [['--site=other'], ['--site='], ['--site=materials', '--site=sample'], ['--site=sample', '--site=sample'], ['--unknown']]) {
    assert.throws(() => selectSites(args));
  }
});

test('the lecture has its own host, bucket and workshop state', () => {
  const config = loadConfig({});
  assert.equal(config.account_id, '366950153268');
  assert.equal(config.aws_profile, 'kupac');
  assert.equal(config.aws_region, 'ap-northeast-1');
  const targets = destinations(config);
  assert.equal(targets.materials.url, 'https://backend-workshop.dev.kupac.org');
  assert.equal(targets.sample.url, 'https://question-box.dev.kupac.org');
  assert.equal(targets.materials.bucket, 'oai-sc-2026-03-materials-366950153268');
  assert.equal(backend.key, 'webpage/oai-sc-2026-03/terraform.tfstate');
});

test('additional sites, invalid labels and certificates in another account are rejected', () => {
  const config = loadConfig({});
  assert.throws(() => validateConfig({ ...config, site_subdomains: { materials: 'same', sample: 'same' } }));
  assert.throws(() => validateConfig({ ...config, site_subdomains: { materials: 'nested.name' } }));
  assert.throws(() => validateConfig({ ...config, account_id: '000000000000' }));
  assert.throws(() => validateConfig({ ...config, domain_suffix: 'other.example' }));
});

test('an ACM wildcard covers one DNS label, not nested hosts or lookalike suffixes', () => {
  assert.ok(certificateCovers('backend-workshop.dev.kupac.org', '*.dev.kupac.org'));
  assert.ok(certificateCovers('backend-workshop.dev.kupac.org', 'backend-workshop.dev.kupac.org'));
  assert.equal(certificateCovers('nested.backend-workshop.dev.kupac.org', '*.dev.kupac.org'), false);
  assert.equal(certificateCovers('dev.kupac.org', '*.dev.kupac.org'), false);
  assert.equal(certificateCovers('backend-workshop.dev.kupac.org.evil.example', '*.dev.kupac.org'), false);
});

test('stable-name documents and HTML revalidate; only hashed Vite assets are immutable', () => {
  for (const key of ['index.html', 'qr/1_ワークショップ_Luma登録.png', 'favicon.svg', 'assets/unhashed.js']) {
    assert.equal(cacheControl(key), 'no-cache', key);
  }
  assert.match(cacheControl('assets/index-B2XuYX65.js'), /immutable/);
  assert.match(cacheControl('assets/noto-sans-jp-400-ABCD_123.woff2'), /immutable/);
  assert.equal(contentType('qr/1_ワークショップ_Luma登録.png'), 'image/png');
  assert.equal(contentType('assets/index-12345678.js'), 'application/javascript');
  assert.equal(contentType('assets/noto-12345678.woff2'), 'font/woff2');
});

test('upload commands preserve old hashes, explicitly set metadata and replace index last', () => {
  const keys = ['index.html', 'qr/1_ワークショップ_Luma登録.png', 'favicon.svg', 'assets/index-12345678.js'];
  const listing = keys.map(key => ({ key, cache_control: cacheControl(key), content_type: contentType(key) }));
  const commands = uploadCommands('materials', destinations(loadConfig({})).materials, listing);
  assert.equal(commands[0][commands[0].indexOf('--cache-control') + 1], 'public,max-age=31536000,immutable');
  const final = commands.at(-1);
  assert.ok(final[2].endsWith('index.html'));
  assert.ok(final[3].endsWith('/index.html'));
  assert.equal(final[final.indexOf('--cache-control') + 1], 'no-cache');
  assert.ok(commands.every(command => !command.includes('--delete') && !command.includes('--acl')));
  const uploaded = commands.flatMap(command => command.flatMap((value, i) => value === '--include' ? [command[i + 1]] : []));
  assert.deepEqual(uploaded.sort(), keys.filter(key => key !== 'index.html').sort());
  assert.ok(commands.every(command => command.includes('--content-type')));
});

test('Terraform output cannot redirect an upload to a different bucket or host', () => {
  const config = loadConfig({});
  const targets = Object.fromEntries(Object.entries(destinations(config)).map(([id, target]) => [id, {
    ...target, distribution_id: 'E123456789ABCD', cloudfront_host: 'd123456789.cloudfront.net',
  }]));
  assert.deepEqual(validateTargets(config, targets), targets);
  assert.throws(() => validateTargets(config, { ...targets, materials: { ...targets.materials, bucket: 'signal-arcade-gomoku-366950153268' } }));
  assert.throws(() => validateTargets(config, { ...targets, materials: { ...targets.materials, url: 'https://elsewhere.example' } }));
});

test('inventory checks content hashes and excludes hidden files, symlinks and glob keys', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'workshop-infra-test-'));
  try {
    await writeFile(path.join(directory, 'index.html'), '<h1>sample</h1>');
    await mkdir(path.join(directory, 'assets'));
    const first = await inventory(directory);
    await writeFile(path.join(directory, 'index.html'), '<h1>changed</h1>');
    assert.notEqual((await inventory(directory))[0].sha256, first[0].sha256);
    await writeFile(path.join(directory, '.secret'), 'not public');
    await assert.rejects(inventory(directory), /Hidden file/);
    await rm(path.join(directory, '.secret'));
    await symlink(path.join(directory, 'index.html'), path.join(directory, 'linked.html'));
    await assert.rejects(inventory(directory), /symlinks/);
    await rm(path.join(directory, 'linked.html'));
    await writeFile(path.join(directory, 'wild*.js'), 'bad glob');
    await assert.rejects(inventory(directory), /Unsupported upload key/);
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('preparation and release scripts never initialize, plan or apply infrastructure', async () => {
  for (const name of ['prepare.mjs', 'deploy.mjs', 'preflight.mjs', 'verify.mjs', 'lib.mjs']) {
    const source = await readFile(path.join(infraRoot, name), 'utf8');
    assert.doesNotMatch(source, /(?:run|terraform)\([^\n]*\[\s*['"](?:init|plan|apply)['"]/);
  }
  const versions = await readFile(path.join(infraRoot, 'versions.tf'), 'utf8');
  assert.ok(versions.includes(`key          = "${backend.key}"`));
});
