locals {
  api_origin    = "question-box-origin.${var.domain_suffix}"
  api_bundle    = "${path.module}/.build/api.tar.gz"
  password_path = "/${var.project_name}/question-box"
}

data "aws_vpc" "default" { default = true }
data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
  filter {
    name   = "default-for-az"
    values = ["true"]
  }
}
data "aws_subnet" "runtime" { id = sort(data.aws_subnets.default.ids)[0] }
data "aws_ec2_managed_prefix_list" "cloudfront" { name = "com.amazonaws.global.cloudfront.origin-facing" }

resource "aws_s3_bucket" "runtime" { bucket = "${var.project_name}-api-releases-${var.account_id}" }
resource "aws_s3_bucket_public_access_block" "runtime" {
  bucket                  = aws_s3_bucket.runtime.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
resource "aws_s3_object" "runtime" {
  bucket                 = aws_s3_bucket.runtime.id
  key                    = "api/${filesha256(local.api_bundle)}.tar.gz"
  source                 = local.api_bundle
  source_hash            = filesha256(local.api_bundle)
  server_side_encryption = "AES256"
}

resource "aws_iam_role" "runtime" {
  name               = "${var.project_name}-api"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Principal = { Service = "ec2.amazonaws.com" }, Action = "sts:AssumeRole" }] })
}
resource "aws_iam_role_policy" "runtime" {
  role = aws_iam_role.runtime.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = "s3:GetObject", Resource = "${aws_s3_bucket.runtime.arn}/api/*" },
    { Effect = "Allow", Action = ["ssm:GetParameter", "ssm:PutParameter"], Resource = "arn:aws:ssm:${var.aws_region}:${var.account_id}:parameter${local.password_path}/*" },
    { Effect = "Allow", Action = ["ssm:UpdateInstanceInformation", "ssmmessages:CreateControlChannel", "ssmmessages:CreateDataChannel", "ssmmessages:OpenControlChannel", "ssmmessages:OpenDataChannel", "ssm:ListInstanceAssociations", "ssm:DescribeAssociation", "ssm:UpdateInstanceAssociationStatus", "ssm:PutComplianceItems", "ssm:GetDocument", "ssm:ListAssociations", "ssm:UpdateAssociationStatus", "ssm:DescribeDocument", "ssm:GetManifest"], Resource = "*" }
  ] })
}
resource "aws_iam_instance_profile" "runtime" {
  name = aws_iam_role.runtime.name
  role = aws_iam_role.runtime.name
}
resource "aws_security_group" "runtime" {
  name   = "${var.project_name}-api"
  vpc_id = data.aws_vpc.default.id
  ingress {
    description = "ACME HTTP-01 certificate challenge"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    description     = "HTTPS from CloudFront"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    prefix_list_ids = [data.aws_ec2_managed_prefix_list.cloudfront.id]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
resource "aws_instance" "runtime" {
  # Canonical Ubuntu 24.04 LTS, x86_64, Tokyo; pin the AMI to avoid implicit replacements.
  ami                         = "ami-007f48aa12f9dbe17"
  instance_type               = "t3.micro"
  subnet_id                   = data.aws_subnet.runtime.id
  associate_public_ip_address = true
  vpc_security_group_ids      = [aws_security_group.runtime.id]
  iam_instance_profile        = aws_iam_instance_profile.runtime.name
  metadata_options {
    http_tokens = "required"
  }
  root_block_device {
    encrypted   = true
    volume_type = "gp3"
    volume_size = 12
  }
  tags = { Name = "${var.project_name}-question-box" }
}
resource "aws_eip" "runtime" {
  domain   = "vpc"
  instance = aws_instance.runtime.id
}
resource "aws_route53_record" "api_origin" {
  zone_id         = data.aws_route53_zone.public.zone_id
  name            = local.api_origin
  type            = "A"
  ttl             = 60
  records         = [aws_eip.runtime.public_ip]
  allow_overwrite = false
}

resource "aws_ebs_volume" "sqlite" {
  availability_zone = data.aws_subnet.runtime.availability_zone
  encrypted         = true
  type              = "gp3"
  size              = 2
  tags              = { Name = "${var.project_name}-sqlite" }
  lifecycle { prevent_destroy = true }
}
resource "aws_volume_attachment" "sqlite" {
  device_name = "/dev/sdf"
  volume_id   = aws_ebs_volume.sqlite.id
  instance_id = aws_instance.runtime.id
}
resource "aws_ssm_document" "install" {
  name          = "${var.project_name}-install"
  document_type = "Command"
  content = jsonencode({
    schemaVersion = "2.2"
    mainSteps = [{ action = "aws:runShellScript", name = "release", inputs = {
      timeoutSeconds = "900"
      runCommand = [templatefile("${path.module}/runtime/install.sh.tftpl", {
        region        = var.aws_region
        bucket        = aws_s3_bucket.runtime.id
        object        = aws_s3_object.runtime.key
        digest        = filesha256(local.api_bundle)
        volume_serial = replace(aws_ebs_volume.sqlite.id, "-", "")
        origin        = local.api_origin
        site          = local.sites.sample.hostname
        password_path = local.password_path
      })]
    } }]
  })
}
resource "aws_ssm_association" "install" {
  name                             = aws_ssm_document.install.name
  document_version                 = aws_ssm_document.install.latest_version
  wait_for_success_timeout_seconds = 900
  targets {
    key    = "InstanceIds"
    values = [aws_instance.runtime.id]
  }
  depends_on = [aws_volume_attachment.sqlite, aws_route53_record.api_origin, aws_iam_role_policy.runtime]
}
output "api_instance_id" { value = aws_instance.runtime.id }
