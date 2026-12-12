variable "project_name" {
  description = "Resource prefix, independent of the reference deployment"
  type        = string
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,29}$", var.project_name))
    error_message = "Use 3-30 lowercase letters, digits, or hyphens, starting with a letter."
  }
}

variable "account_id" {
  description = "Expected AWS account; used to prevent deployment to another account"
  type        = string
  validation {
    condition     = can(regex("^[0-9]{12}$", var.account_id))
    error_message = "An AWS account ID must contain 12 digits."
  }
}

variable "aws_profile" {
  description = "Existing AWS shared configuration profile"
  type        = string
}

variable "aws_region" {
  description = "Region for the two private S3 origin buckets"
  type        = string
}

variable "dns_zone_name" {
  description = "Existing public Route 53 zone; use the delegated child zone if applicable"
  type        = string
}

variable "domain_suffix" {
  description = "Suffix covered by the existing ACM certificate"
  type        = string
  validation {
    condition     = var.domain_suffix == var.dns_zone_name || endswith(var.domain_suffix, ".${var.dns_zone_name}")
    error_message = "The domain suffix must belong to the selected DNS zone."
  }
}

variable "acm_certificate_arn" {
  description = "Existing CloudFront certificate in us-east-1, in the expected account"
  type        = string
  validation {
    condition     = can(regex("^arn:aws:acm:us-east-1:${var.account_id}:certificate/[0-9a-f-]+$", var.acm_certificate_arn))
    error_message = "Use an ACM certificate from us-east-1 in the expected AWS account."
  }
}

variable "site_subdomains" {
  description = "One DNS label for the workshop lecture and the student AI guide"
  type        = map(string)
  validation {
    condition = (
      toset(keys(var.site_subdomains)) == toset(["materials", "sample"]) &&
      alltrue([for label in values(var.site_subdomains) : can(regex("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", label))]) &&
      length(toset(values(var.site_subdomains))) == 2
    )
    error_message = "Provide two different DNS labels, with keys materials and sample."
  }
}
