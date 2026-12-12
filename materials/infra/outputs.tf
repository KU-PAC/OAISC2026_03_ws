output "sites" {
  description = "Independent deployment destinations for the lecture and sample website"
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
  value       = "webpage/oai-sc-2026-02/terraform.tfstate"
}
