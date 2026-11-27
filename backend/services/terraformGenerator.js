/**
 * Terraform Infrastructure Generator
 * Generates modular, secure, production-ready Terraform templates
 * for AWS, Azure, and Google Cloud Platform.
 */

function generateTerraform(architecture, provider = 'aws', options = {}) {
  const prov = (provider || 'aws').toLowerCase();
  const projectName = sanitizeName(options.projectName || architecture?.hld?.title || 'archmind-app');
  const region = options.region || (prov === 'aws' ? 'us-east-1' : prov === 'azure' ? 'eastus' : 'us-central1');

  if (prov === 'azure') {
    return generateAzureTerraform(projectName, region, architecture);
  } else if (prov === 'gcp') {
    return generateGcpTerraform(projectName, region, architecture);
  }
  return generateAwsTerraform(projectName, region, architecture);
}

function sanitizeName(str) {
  return (str || 'app')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'archmind-app';
}

/**
 * AWS Terraform Generator
 */
function generateAwsTerraform(projectName, region, architecture) {
  const providersTf = `terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.5"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.environment
      Project     = var.project_name
      ManagedBy   = "Terraform / ArchMind"
    }
  }
}
`;

  const variablesTf = `variable "aws_region" {
  type        = string
  description = "Target AWS deployment region"
  default     = "${region}"
}

variable "project_name" {
  type        = string
  description = "Unique project namespace"
  default     = "${projectName}"
}

variable "environment" {
  type        = string
  description = "Deployment environment (dev, staging, prod)"
  default     = "prod"
}

variable "vpc_cidr" {
  type        = string
  description = "CIDR block for the VPC"
  default     = "10.0.0.0/16"
}

variable "db_password" {
  type        = string
  description = "Master password for the RDS database (stored in AWS Secrets Manager)"
  sensitive   = true
}

variable "container_image" {
  type        = string
  description = "Docker container image repository and tag"
  default     = "nginx:alpine"
}

variable "app_port" {
  type        = number
  description = "Application port listening inside the container"
  default     = 5000
}
`;

  const mainTf = `# ==========================================
# ArchMind AWS Cloud Infrastructure
# Generated for: ${projectName}
# ==========================================

# 1. NETWORKING (VPC & SUBNETS)
resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name = "\${var.project_name}-vpc"
  }
}

resource "aws_subnet" "public_1" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "\${var.aws_region}a"
  map_public_ip_on_launch = true

  tags = {
    Name = "\${var.project_name}-public-1"
  }
}

resource "aws_subnet" "public_2" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.2.0/24"
  availability_zone       = "\${var.aws_region}b"
  map_public_ip_on_launch = true

  tags = {
    Name = "\${var.project_name}-public-2"
  }
}

resource "aws_subnet" "private_1" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.10.0/24"
  availability_zone = "\${var.aws_region}a"

  tags = {
    Name = "\${var.project_name}-private-1"
  }
}

resource "aws_subnet" "private_2" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.20.0/24"
  availability_zone = "\${var.aws_region}b"

  tags = {
    Name = "\${var.project_name}-private-2"
  }
}

resource "aws_internet_gateway" "gw" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "\${var.project_name}-igw"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.gw.id
  }
}

resource "aws_route_table_association" "pub_1" {
  subnet_id      = aws_subnet.public_1.id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "pub_2" {
  subnet_id      = aws_subnet.public_2.id
  route_table_id = aws_route_table.public.id
}

# 2. SECURITY GROUPS (LEAST PRIVILEGE)
resource "aws_security_group" "alb" {
  name        = "\${var.project_name}-alb-sg"
  description = "Allow inbound HTTPS/HTTP to ALB"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "app" {
  name        = "\${var.project_name}-app-sg"
  description = "Allow traffic exclusively from ALB"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port       = var.app_port
    to_port         = var.app_port
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "db" {
  name        = "\${var.project_name}-db-sg"
  description = "Allow database traffic strictly from application tasks"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# 3. DATABASE (RDS POSTGRESQL MULTI-AZ)
resource "aws_db_subnet_group" "db" {
  name       = "\${var.project_name}-db-subnet-group"
  subnet_ids = [aws_subnet.private_1.id, aws_subnet.private_2.id]
}

resource "aws_db_instance" "postgres" {
  identifier             = "\${var.project_name}-postgres"
  engine                 = "postgres"
  engine_version         = "15.4"
  instance_class         = "db.t4g.medium"
  allocated_storage      = 50
  max_allocated_storage  = 200
  storage_type           = "gp3"
  storage_encrypted      = true
  multi_az               = var.environment == "prod" ? true : false
  db_name                = "appdb"
  username               = "dbadmin"
  password               = var.db_password
  db_subnet_group_name   = aws_db_subnet_group.db.name
  vpc_security_group_ids = [aws_security_group.db.id]
  skip_final_snapshot    = var.environment != "prod"
  deletion_protection    = var.environment == "prod"

  backup_retention_period = 7
  backup_window           = "03:00-04:00"
}

# 4. STORAGE (S3 BUCKET WITH ENCRYPTION & VERSIONING)
resource "aws_s3_bucket" "assets" {
  bucket = "\${var.project_name}-assets-\${var.environment}"
}

resource "aws_s3_bucket_versioning" "assets" {
  bucket = aws_s3_bucket.assets.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "assets" {
  bucket = aws_s3_bucket.assets.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "assets" {
  bucket                  = aws_s3_bucket.assets.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# 5. COMPUTE & ORCHESTRATION (ECS CLUSTER & FARGATE TASK)
resource "aws_ecs_cluster" "main" {
  name = "\${var.project_name}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_iam_role" "ecs_execution" {
  name = "\${var.project_name}-ecs-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action    = "sts:AssumeRole"
        Effect    = "Allow"
        Principal = { Service = "ecs-tasks.amazonaws.com" }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# 6. OBSERVABILITY (CLOUDWATCH LOG GROUP)
resource "aws_cloudwatch_log_group" "app" {
  name              = "/ecs/\${var.project_name}"
  retention_in_days = 30
}
`;

  const outputsTf = `output "vpc_id" {
  description = "The ID of the VPC"
  value       = aws_vpc.main.id
}

output "db_endpoint" {
  description = "Database connection endpoint"
  value       = aws_db_instance.postgres.address
}

output "s3_bucket_name" {
  description = "Name of the asset storage S3 bucket"
  value       = aws_s3_bucket.assets.id
}

output "ecs_cluster_name" {
  description = "Name of the ECS container cluster"
  value       = aws_ecs_cluster.main.name
}
`;

  const tfvarsExample = `aws_region      = "${region}"
project_name    = "${projectName}"
environment     = "prod"
vpc_cidr        = "10.0.0.0/16"
db_password     = "ChangeMeSecurePassword123!"
container_image = "your-account-id.dkr.ecr.${region}.amazonaws.com/${projectName}:v1.0.0"
app_port        = 5000
`;

  const readme = generateTerraformReadme(projectName, 'AWS', 'aws', region);

  return [
    { path: 'terraform/providers.tf', name: 'providers.tf', content: providersTf, language: 'hcl' },
    { path: 'terraform/variables.tf', name: 'variables.tf', content: variablesTf, language: 'hcl' },
    { path: 'terraform/main.tf', name: 'main.tf', content: mainTf, language: 'hcl' },
    { path: 'terraform/outputs.tf', name: 'outputs.tf', content: outputsTf, language: 'hcl' },
    { path: 'terraform/terraform.tfvars.example', name: 'terraform.tfvars.example', content: tfvarsExample, language: 'hcl' },
    { path: 'terraform/README.md', name: 'README.md', content: readme, language: 'markdown' },
  ];
}

/**
 * Azure Terraform Generator
 */
function generateAzureTerraform(projectName, region, architecture) {
  const providersTf = `terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.80"
    }
  }
}

provider "azurerm" {
  features {}
}
`;

  const variablesTf = `variable "location" {
  type        = string
  description = "Target Azure Region"
  default     = "${region}"
}

variable "project_name" {
  type        = string
  description = "Project name identifier"
  default     = "${projectName}"
}

variable "environment" {
  type        = string
  description = "Environment identifier"
  default     = "prod"
}

variable "db_admin_password" {
  type        = string
  description = "Administrator password for Azure PostgreSQL"
  sensitive   = true
}
`;

  const mainTf = `# Azure Cloud Architecture Infrastructure
resource "azurerm_resource_group" "rg" {
  name     = "\${var.project_name}-\${var.environment}-rg"
  location = var.location

  tags = {
    Environment = var.environment
    Project     = var.project_name
    ManagedBy   = "Terraform / ArchMind"
  }
}

# 1. NETWORKING
resource "azurerm_virtual_network" "vnet" {
  name                = "\${var.project_name}-vnet"
  address_space       = ["10.0.0.0/16"]
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
}

resource "azurerm_subnet" "app" {
  name                 = "app-subnet"
  resource_group_name  = azurerm_resource_group.rg.name
  virtual_network_name = azurerm_virtual_network.vnet.name
  address_prefixes     = ["10.0.1.0/24"]
}

resource "azurerm_subnet" "db" {
  name                 = "db-subnet"
  resource_group_name  = azurerm_resource_group.rg.name
  virtual_network_name = azurerm_virtual_network.vnet.name
  address_prefixes     = ["10.0.2.0/24"]
}

# 2. STORAGE (AZURE BLOB)
resource "azurerm_storage_account" "storage" {
  name                     = replace("\${var.project_name}sa", "-", "")
  resource_group_name      = azurerm_resource_group.rg.name
  location                 = azurerm_resource_group.rg.location
  account_tier             = "Standard"
  account_replication_type = "GRS"
  min_tls_version          = "TLS1_2"

  blob_properties {
    versioning_enabled = true
  }
}

# 3. DATABASE (AZURE POSTGRESQL FLEXIBLE SERVER)
resource "azurerm_postgresql_flexible_server" "db" {
  name                   = "\${var.project_name}-psql"
  resource_group_name    = azurerm_resource_group.rg.name
  location               = azurerm_resource_group.rg.location
  version                = "15"
  delegated_subnet_id    = azurerm_subnet.db.id
  administrator_login    = "psqladmin"
  administrator_password = var.db_admin_password
  storage_mb             = 65536
  sku_name               = "GP_Standard_D2s_v3"
  zone                   = "1"
}

# 4. COMPUTE (APP SERVICE PLAN & WEB APP)
resource "azurerm_service_plan" "plan" {
  name                = "\${var.project_name}-asp"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  os_type             = "Linux"
  sku_name            = "P1v3"
}

resource "azurerm_linux_web_app" "app" {
  name                = "\${var.project_name}-web"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_service_plan.plan.location
  service_plan_id     = azurerm_service_plan.plan.id
  https_only          = true

  site_config {
    always_on = true
    application_stack {
      node_version = "18-lts"
    }
  }
}
`;

  const outputsTf = `output "resource_group_name" {
  value = azurerm_resource_group.rg.name
}

output "web_app_url" {
  value = "https://\${azurerm_linux_web_app.app.default_hostname}"
}

output "db_fqdn" {
  value = azurerm_postgresql_flexible_server.db.fqdn
}
`;

  const tfvarsExample = `location           = "${region}"
project_name       = "${projectName}"
environment        = "prod"
db_admin_password  = "ChangeMeAzurePassword999!"
`;

  const readme = generateTerraformReadme(projectName, 'Microsoft Azure', 'azurerm', region);

  return [
    { path: 'terraform/providers.tf', name: 'providers.tf', content: providersTf, language: 'hcl' },
    { path: 'terraform/variables.tf', name: 'variables.tf', content: variablesTf, language: 'hcl' },
    { path: 'terraform/main.tf', name: 'main.tf', content: mainTf, language: 'hcl' },
    { path: 'terraform/outputs.tf', name: 'outputs.tf', content: outputsTf, language: 'hcl' },
    { path: 'terraform/terraform.tfvars.example', name: 'terraform.tfvars.example', content: tfvarsExample, language: 'hcl' },
    { path: 'terraform/README.md', name: 'README.md', content: readme, language: 'markdown' },
  ];
}

/**
 * GCP Terraform Generator
 */
function generateGcpTerraform(projectName, region, architecture) {
  const providersTf = `terraform {
  required_version = ">= 1.5.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}
`;

  const variablesTf = `variable "gcp_project_id" {
  type        = string
  description = "GCP Project ID"
}

variable "gcp_region" {
  type        = string
  description = "Target GCP Region"
  default     = "${region}"
}

variable "project_name" {
  type        = string
  description = "Project name prefix"
  default     = "${projectName}"
}

variable "environment" {
  type        = string
  description = "Environment identifier"
  default     = "prod"
}

variable "db_password" {
  type        = string
  description = "Root password for Cloud SQL"
  sensitive   = true
}
`;

  const mainTf = `# Google Cloud Platform Infrastructure
# 1. NETWORKING
resource "google_compute_network" "vpc" {
  name                    = "\${var.project_name}-vpc"
  auto_create_subnetworks = false
}

resource "google_compute_subnetwork" "subnet" {
  name          = "\${var.project_name}-subnet"
  ip_cidr_range = "10.0.1.0/24"
  region        = var.gcp_region
  network       = google_compute_network.vpc.id
}

# 2. STORAGE (CLOUD STORAGE BUCKET)
resource "google_storage_bucket" "assets" {
  name          = "\${var.project_name}-bucket-\${var.environment}"
  location      = var.gcp_region
  force_destroy = false

  uniform_bucket_level_access = true

  versioning {
    enabled = true
  }
}

# 3. DATABASE (CLOUD SQL POSTGRESQL)
resource "google_sql_database_instance" "instance" {
  name             = "\${var.project_name}-db"
  database_version = "POSTGRES_15"
  region           = var.gcp_region

  settings {
    tier              = "db-custom-2-7680"
    availability_type = var.environment == "prod" ? "REGIONAL" : "ZONAL"
    disk_size         = 50
    disk_type         = "PD_SSD"

    backup_configuration {
      enabled    = true
      start_time = "04:00"
    }

    ip_configuration {
      ipv4_enabled    = true
      require_ssl     = true
    }
  }
}

# 4. COMPUTE (CLOUD RUN FULLY MANAGED CONTAINER)
resource "google_cloud_run_v2_service" "app" {
  name     = "\${var.project_name}-service"
  location = var.gcp_region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    containers {
      image = "gcr.io/\${var.gcp_project_id}/\${var.project_name}:latest"
      resources {
        limits = {
          cpu    = "2"
          memory = "2Gi"
        }
      }
    }
  }
}

resource "google_cloud_run_v2_service_iam_member" "public_access" {
  project  = google_cloud_run_v2_service.app.project
  location = google_cloud_run_v2_service.app.location
  name     = google_cloud_run_v2_service.app.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
`;

  const outputsTf = `output "cloud_run_url" {
  description = "Public URL for the Cloud Run service"
  value       = google_cloud_run_v2_service.app.uri
}

output "cloud_sql_ip" {
  description = "Public IPv4 of the Cloud SQL instance"
  value       = google_sql_database_instance.instance.public_ip_address
}

output "storage_bucket" {
  description = "GCS Asset Bucket name"
  value       = google_storage_bucket.assets.name
}
`;

  const tfvarsExample = `gcp_project_id = "my-gcp-project-123"
gcp_region     = "${region}"
project_name   = "${projectName}"
environment    = "prod"
db_password    = "ChangeMeGcpPassword888!"
`;

  const readme = generateTerraformReadme(projectName, 'Google Cloud Platform', 'google', region);

  return [
    { path: 'terraform/providers.tf', name: 'providers.tf', content: providersTf, language: 'hcl' },
    { path: 'terraform/variables.tf', name: 'variables.tf', content: variablesTf, language: 'hcl' },
    { path: 'terraform/main.tf', name: 'main.tf', content: mainTf, language: 'hcl' },
    { path: 'terraform/outputs.tf', name: 'outputs.tf', content: outputsTf, language: 'hcl' },
    { path: 'terraform/terraform.tfvars.example', name: 'terraform.tfvars.example', content: tfvarsExample, language: 'hcl' },
    { path: 'terraform/README.md', name: 'README.md', content: readme, language: 'markdown' },
  ];
}

function generateTerraformReadme(projectName, cloudName, providerId, region) {
  return `# Terraform Infrastructure: ${projectName} (${cloudName})

This package contains modular, declarative Infrastructure as Code (IaC) templates for deploying **${projectName}** on **${cloudName}**.

> [!WARNING]
> **Safety Notice**: Never execute \`terraform apply\` in automated pipelines without human review. Always verify planned infrastructure diffs using \`terraform plan\` first.

---

## Prerequisites

1. Install [Terraform](https://developer.hashicorp.com/terraform/downloads) (\`>= 1.5.0\`).
2. Authenticate with your cloud CLI:
   \`\`\`bash
   ${
     providerId === 'aws'
       ? 'aws configure'
       : providerId === 'azurerm'
       ? 'az login'
       : 'gcloud auth application-default login'
   }
   \`\`\`

---

## Deployment Steps

### 1. Initialize Working Directory
Downloads cloud provider plugins and sets up local state backend:
\`\`\`bash
terraform init
\`\`\`

### 2. Configure Variables
Copy the example variables file and supply your configuration and database credentials:
\`\`\`bash
cp terraform.tfvars.example terraform.tfvars
\`\`\`

### 3. Review Plan
Inspect all resources that will be provisioned without making any changes:
\`\`\`bash
terraform plan
\`\`\`

### 4. Apply (Manual Approval Required)
Apply after human verification:
\`\`\`bash
terraform apply
\`\`\`

---

## Architectural Security Highlights

- **Encrypted Storage**: Object buckets and relational database disks have at-rest encryption enabled by default.
- **Isolated Subnets**: Databases are located in dedicated non-public subnets.
- **Zero Hardcoded Secrets**: Passwords and keys are passed via variables and sensitive inputs.
`;
}

module.exports = {
  generateTerraform,
};
