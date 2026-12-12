import assert from 'node:assert/strict';
import { loadConfig, readManifest, destinations, selectSites, terraformTargets, uploadCommands, aws, awsJson } from './lib.mjs';
import { preflight } from './preflight.mjs';

const args = process.argv.slice(2);
const selectedSites = selectSites(args, ['--dry-run', '--execute']);
assert.ok(!(args.includes('--dry-run') && args.includes('--execute')), 'Choose --dry-run or --execute');
const config = loadConfig();
const manifest = await readManifest(config);
const execute = args.includes('--execute');
if (!execute) {
  for (const id of selectedSites) {
    const target = destinations(config)[id];
    console.log(JSON.stringify({ site: id, ...target, file_count: manifest.sites[id].files.length,
      commands: uploadCommands(id, target, manifest.sites[id].files) }, null, 2));
  }
  console.log('Dry run only. No AWS calls, Terraform initialization, plan, apply, uploads or invalidations.');
} else {
  await preflight(config);
  const targets = terraformTargets(config);
  const invalidations = [];
  for (const id of selectedSites) {
    const target = targets[id];
    for (const command of uploadCommands(id, target, manifest.sites[id].files)) aws(config, command);
    const invalidation = awsJson(config, ['cloudfront', 'create-invalidation', '--distribution-id', target.distribution_id, '--paths', '/*']);
    invalidations.push({ target, id: invalidation.Invalidation.Id });
    console.log(`Uploaded ${id}: ${target.url}`);
  }
  for (const { target, id } of invalidations) {
    aws(config, ['cloudfront', 'wait', 'invalidation-completed', '--distribution-id', target.distribution_id, '--id', id]);
  }
  const selector = selectedSites.length === 1 ? ` --site=${selectedSites[0]}` : '';
  console.log(`Uploads and invalidations completed. Run node materials/infra/verify.mjs${selector} to verify the published release.`);
}
