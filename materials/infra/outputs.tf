output "sites" {
  description = "Static distributions for the backend workshop slides and React client"
  value = {
    for site, config in local.sites : site => {
      url             = "https://${config.hostname}"
      bucket          = aws_s3_bucket.site[site].id
      distribution_id = aws_cloudfront_distribution.site[site].id
      cloudfront_host = aws_cloudfront_distribution.site[site].domain_name
    }
  }
}

output "state_key" {
  description = "Workshop-only backend key; the reference deployment is separate"
  value       = "webpage/oai-sc-2026-03/terraform.tfstate"
}
