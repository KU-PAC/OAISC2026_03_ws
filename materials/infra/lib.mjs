import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir, lstat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const infraRoot = fileURLToPath(new URL('./', import.meta.url));
export const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
export const buildRoot = path.join(infraRoot, '.build');
export const siteIds = ['materials', 'sample'];
export function selectSites(args, allowedFlags = []) {
  assert.equal(new Set(args).size, args.length, 'Duplicate release argument');
  const selections = args.filter(arg => arg.startsWith('--site='));
  assert.ok(selections.length <= 1, 'Select at most one site');
  assert.ok(args.every(arg => allowedFlags.includes(arg) || arg.startsWith('--site=')), 'Unknown release argument');
  if (!selections.length) return [...siteIds];
  const id = selections[0].slice('--site='.length);
  assert.ok(siteIds.includes(id), 'Site must be materials or sample');
  return [id];
}
export const sources = { materials: 'materials/dist', sample: 'sample/web/dist' };
export const backend = {
  bucket: 'terraform-state-bucket-366950153268-ap-northeast-1-an',
  key: 'webpage/oai-sc-2026-03/terraform.tfstate',
  region: 'ap-northeast-1',
};
export const hash = data => createHash('sha256').update(data).digest('hex');

export function validateConfig(config) {
  assert.match(config.project_name, /^[a-z][a-z0-9-]{2,29}$/);
  assert.match(config.account_id, /^\d{12}$/);
  assert.ok(config.aws_profile && config.aws_region, 'AWS profile and region are required');
  assert.match(config.dns_zone_name, /^[a-z0-9.-]+$/);
  assert.match(config.domain_suffix, /^[a-z0-9.-]+$/);
  assert.ok(config.domain_suffix === config.dns_zone_name || config.domain_suffix.endsWith(`.${config.dns_zone_name}`), 'Domain suffix must belong to the Route 53 zone');
  assert.match(config.acm_certificate_arn, new RegExp(`^arn:aws:acm:us-east-1:${config.account_id}:certificate/[0-9a-f-]+$`));
  assert.deepEqual(Object.keys(config.site_subdomains).sort(), [...siteIds].sort());
  const labels = Object.values(config.site_subdomains);
  assert.equal(new Set(labels).size, siteIds.length, 'Sites must have distinct hostnames');
  for (const label of labels) assert.match(label, /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/);
  return config;
}

export function loadConfig(env = process.env) {
  const config = JSON.parse(readFileSync(path.join(infraRoot, 'terraform.tfvars.json'), 'utf8'));
  for (const key of Object.keys(config)) {
    if (env[`TF_VAR_${key}`] !== undefined) {
      config[key] = key === 'site_subdomains' ? JSON.parse(env[`TF_VAR_${key}`]) : env[`TF_VAR_${key}`];
    }
  }
  config.aws_profile = env.TF_VAR_aws_profile || env.AWS_PROFILE || config.aws_profile;
  return validateConfig(config);
}

export function destinations(config) {
  return Object.fromEntries(siteIds.map(id => [id, {
    url: `https://${config.site_subdomains[id]}.${config.domain_suffix}`,
    bucket: `${config.project_name}-${id}-${config.account_id}`,
  }]));
}

export function configHash(config) { return hash(JSON.stringify(config)); }

export function run(command, args, { capture = false, cwd = repoRoot, env = process.env } = {}) {
  const result = spawnSync(command, args, {
    cwd, env, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.slice(0, 3).join(' ')} failed (exit ${result.status}): ${result.stderr || ''}`.trim());
  return capture ? result.stdout.trim() : undefined;
}

export function aws(config, args, capture = false) {
  return run('aws', [...args, '--profile', config.aws_profile, '--region', config.aws_region, '--no-cli-pager'], {
    capture, env: { ...process.env, AWS_PAGER: '', AWS_PROFILE: config.aws_profile },
  });
}

export function awsJson(config, args) {
  return JSON.parse(aws(config, [...args, '--output', 'json'], true));
}

export function certificateCovers(name, pattern) {
  if (name === pattern) return true;
  if (!pattern.startsWith('*.')) return false;
  const suffix = pattern.slice(1);
  return name.endsWith(suffix) && !name.slice(0, -suffix.length).includes('.') && name.length > suffix.length;
}

export function contentType(key) {
  return ({
    '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.mjs': 'application/javascript',
    '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
    '.webp': 'image/webp', '.avif': 'image/avif', '.woff': 'font/woff', '.woff2': 'font/woff2',
    '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf',
    '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.zip': 'application/zip',
  })[path.extname(key).toLowerCase()] || 'application/octet-stream';
}

export function cacheControl(key) {
  return /^assets\/.+-[A-Za-z0-9_-]{8,}\.[a-z0-9.]+$/i.test(key)
    ? 'public,max-age=31536000,immutable' : 'no-cache';
}

export async function files(directory) {
  const result = [];
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const filename = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Build artifacts may not contain symlinks: ${filename}`);
    if (entry.isDirectory()) result.push(...await files(filename));
    else if (entry.isFile()) result.push(filename);
    else throw new Error(`Unexpected build entry: ${filename}`);
  }
  return result;
}

export async function inventory(directory) {
  const listing = [];
  for (const filename of await files(directory)) {
    const key = path.relative(directory, filename).split(path.sep).join('/');
    assert.ok(!/[\x00-\x1f*?\[\]\\]/.test(key), `Unsupported upload key: ${key}`);
    assert.ok(!key.split('/').some(part => part.startsWith('.')), `Hidden file must not be published: ${key}`);
    const bytes = await readFile(filename);
    listing.push({ key, size: bytes.length, sha256: hash(bytes), content_type: contentType(key), cache_control: cacheControl(key) });
  }
  assert.ok(listing.some(file => file.key === 'index.html'), `${directory} is missing index.html`);
  return listing;
}

export async function readManifest(config) {
  const manifest = JSON.parse(await readFile(path.join(buildRoot, 'manifest.json'), 'utf8'));
  assert.equal(manifest.version, 1);
  assert.equal(manifest.config_sha256, configHash(config), 'Configuration changed: rerun prepare.mjs');
  assert.deepEqual(Object.keys(manifest.sites).sort(), [...siteIds].sort());
  for (const id of siteIds) {
    assert.deepEqual(manifest.sites[id].destination, destinations(config)[id]);
    assert.deepEqual(await inventory(path.join(buildRoot, id)), manifest.sites[id].files, `${id}: staged artifacts changed; rerun prepare.mjs`);
    assert.ok((await lstat(path.join(buildRoot, id))).isDirectory());
  }
  return manifest;
}

export function validateTargets(config, targets) {
  assert.deepEqual(Object.keys(targets).sort(), [...siteIds].sort());
  for (const id of siteIds) {
    const expected = destinations(config)[id];
    assert.equal(targets[id].url, expected.url, `${id}: unexpected Terraform URL`);
    assert.equal(targets[id].bucket, expected.bucket, `${id}: unexpected Terraform bucket`);
    assert.match(targets[id].distribution_id, /^[A-Z0-9]+$/);
    assert.match(targets[id].cloudfront_host, /^[a-z0-9]+\.cloudfront\.net$/);
  }
  return targets;
}

export function terraformTargets(config) {
  return validateTargets(config, JSON.parse(run('terraform', [`-chdir=${infraRoot}`, 'output', '-json', 'sites'], {
    capture: true, env: { ...process.env, AWS_PROFILE: config.aws_profile, TF_VAR_aws_profile: config.aws_profile },
  })));
}

// All hashed files first, then stable filenames, with index.html committed last.
// Recursive cp refreshes metadata as well as content and never deletes old hashes.
export function uploadCommands(id, destination, listing) {
  const grouped = new Map();
  for (const item of listing.filter(item => item.key !== 'index.html')) {
    const groupKey = JSON.stringify([item.cache_control, item.content_type]);
    if (!grouped.has(groupKey)) grouped.set(groupKey, []);
    grouped.get(groupKey).push(item.key);
  }
  const groups = [...grouped].sort(([a], [b]) => Number(b.includes('immutable')) - Number(a.includes('immutable')) || a.localeCompare(b));
  const commands = [];
  for (const [groupKey, keys] of groups) {
    const [cache, type] = JSON.parse(groupKey);
    for (let start = 0; start < keys.length; start += 60) {
      commands.push(['s3', 'cp', `${path.join(buildRoot, id)}${path.sep}`, `s3://${destination.bucket}/`,
        '--recursive', '--exclude', '*', ...keys.slice(start, start + 60).flatMap(key => ['--include', key]),
        '--cache-control', cache, '--content-type', type, '--only-show-errors']);
    }
  }
  commands.push(['s3', 'cp', path.join(buildRoot, id, 'index.html'), `s3://${destination.bucket}/index.html`,
    '--content-type', 'text/html; charset=utf-8', '--cache-control', 'no-cache', '--only-show-errors']);
  return commands;
}
