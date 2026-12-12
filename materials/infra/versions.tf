terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # Reuse the existing state bucket, with a new key for this workshop only.
  # Never reuse ref/infra/.terraform, its state, or its saved plan.
  backend "s3" {
    bucket       = "terraform-state-bucket-366950153268-ap-northeast-1-an"
    key          = "webpage/oai-sc-2026-02/terraform.tfstate"
    region       = "ap-northeast-1"
    profile      = "kupac"
    encrypt      = true
    use_lockfile = true
  }
}
