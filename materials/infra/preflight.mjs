import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, loadConfig, destinations, siteIds, awsJson, aws, certificateCovers, backend, buildRoot } from './lib.mjs';

export async function preflight(config, { offline = false } = {}) {
  const version = JSON.parse(run('terraform', ['version', '-json'], { capture: true })).terraform_version;
  const [major, minor] = version.split('.').map(Number);
  assert.ok(major > 1 || major === 1 && minor >= 10, 'Terraform >=1.10 is required');
  const report = {
    checked_at: new Date().toISOString(), offline, terraform_version: version,
    aws_cli: run('aws', ['--version'], { capture: true }),
    expected_account: config.account_id, profile: config.aws_profile, region: config.aws_region,
    destinations: destinations(config),
  };
  if (!offline) {
    const identity = awsJson(config, ['sts', 'get-caller-identity']);
    assert.equal(identity.Account, config.account_id, `Unexpected AWS account ${identity.Account}`);
    report.account_verified = true;
    // ACM is global to CloudFront but the certificate must be in us-east-1.
    const cert = JSON.parse(run('aws', ['acm', 'describe-certificate', '--region', 'us-east-1',
      '--certificate-arn', config.acm_certificate_arn, '--profile', config.aws_profile,
      '--no-cli-pager', '--output', 'json'], { capture: true })).Certificate;
    assert.equal(cert.Status, 'ISSUED', 'ACM certificate must be issued');
    const names = cert.SubjectAlternativeNames || [cert.DomainName];
    for (const target of Object.values(destinations(config))) {
      const hostname = new URL(target.url).hostname;
      assert.ok(names.some(pattern => certificateCovers(hostname, pattern)), `Certificate does not cover ${hostname}`);
    }
    report.certificate_verified = true;
    const zones = awsJson(config, ['route53', 'list-hosted-zones-by-name', '--dns-name', config.dns_zone_name]).HostedZones;
    const matches = zones.filter(zone => zone.Name === `${config.dns_zone_name}.` && !zone.Config.PrivateZone);
    assert.equal(matches.length, 1, `Expected exactly one public hosted zone for ${config.dns_zone_name}`);
    report.zone_id = matches[0].Id;
    if (config.domain_suffix !== config.dns_zone_name) {
      const records = awsJson(config, ['route53', 'list-resource-record-sets', '--hosted-zone-id', report.zone_id,
        '--start-record-name', config.domain_suffix, '--start-record-type', 'NS', '--max-items', '1']).ResourceRecordSets;
      assert.ok(!records.some(record => record.Name === `${config.domain_suffix}.` && record.Type === 'NS'),
        `${config.domain_suffix} is delegated: set dns_zone_name to the authoritative child zone`);
    }
    report.existing_dns_records = {};
    for (const id of siteIds) {
      const hostname = new URL(destinations(config)[id].url).hostname;
      const records = awsJson(config, ['route53', 'list-resource-record-sets', '--hosted-zone-id', report.zone_id,
        '--start-record-name', hostname, '--max-items', '3']).ResourceRecordSets;
      report.existing_dns_records[id] = records.filter(record => record.Name === `${hostname}.`).map(record => record.Type);
    }
    aws(config, ['s3api', 'head-bucket', '--bucket', backend.bucket, '--expected-bucket-owner', config.account_id], true);
    report.state_bucket_accessible = true;
  }
  await mkdir(buildRoot, { recursive: true });
  await writeFile(path.join(buildRoot, 'preflight.json'), JSON.stringify(report, null, 2) + '\n');
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  assert.ok(args.every(arg => arg === '--offline'), 'Usage: node preflight.mjs [--offline]');
  console.log(JSON.stringify(await preflight(loadConfig(), { offline: args.includes('--offline') }), null, 2));
}
