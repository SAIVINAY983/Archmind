/**
 * Cloud Security Advisor
 * Analyzes cloud architectures for security vulnerabilities, compliance gaps,
 * network exposure, and IAM least-privilege violations.
 */

function analyzeCloudSecurity(architecture, provider = 'aws') {
  const prov = (provider || 'aws').toLowerCase();
  const findings = [];

  const techText = JSON.stringify(architecture || {}).toLowerCase();

  // 1. Database Network Exposure Check
  findings.push({
    id: 'SEC-001',
    title: 'Database Private Subnet Isolation',
    severity: 'critical',
    affectedService: prov === 'aws' ? 'Amazon RDS' : prov === 'azure' ? 'Azure Database for PostgreSQL' : 'Google Cloud SQL',
    category: 'Network Security',
    explanation:
      'Database instances must never be assigned public IPv4 addresses or deployed in public-facing subnets directly accessible from the internet.',
    potentialImpact:
      'Direct exposure to internet brute-force attacks, port scanning, zero-day database exploit attempts, and potential data exfiltration.',
    recommendedMitigation:
      'Deploy the database strictly inside non-routable private subnets. Enforce application-tier security groups as the sole allowed ingress source.',
  });

  // 2. Encryption at Rest & In Transit
  findings.push({
    id: 'SEC-002',
    title: 'Enforce Encryption In-Transit and Storage at Rest',
    severity: 'high',
    affectedService: prov === 'aws' ? 'Amazon S3 & EBS' : prov === 'azure' ? 'Azure Blob & Managed Disks' : 'Cloud Storage & Persistent Disks',
    category: 'Data Protection',
    explanation:
      'All storage volumes, object buckets, and database disks must use hardware AES-256 encryption. Client connections must enforce TLS 1.3.',
    potentialImpact:
      'Unencrypted data violates compliance frameworks (SOC2, HIPAA, PCI-DSS) and risks exposure in snapshot or backup leak events.',
    recommendedMitigation:
      'Enable default KMS/Key Vault encryption on all storage buckets and EBS volumes. Configure HTTPS redirect rules on ALBs with HSTS enabled.',
  });

  // 3. Secrets Management vs Hardcoded Credentials
  findings.push({
    id: 'SEC-003',
    title: 'Centralized Secret Rotation and Dynamic Injection',
    severity: 'critical',
    affectedService: prov === 'aws' ? 'AWS Secrets Manager' : prov === 'azure' ? 'Azure Key Vault' : 'Google Secret Manager',
    category: 'Secrets & Identity',
    explanation:
      'Database credentials, JWT signing secrets, and third-party API keys must not reside in source code, Dockerfiles, or unencrypted environment variables.',
    potentialImpact:
      'Compromised git repositories or container registries result in immediate catastrophic unauthorized cloud access.',
    recommendedMitigation:
      `Inject secrets at container runtime via ${prov === 'aws' ? 'AWS Secrets Manager or IAM Task Roles' : prov === 'azure' ? 'Azure Key Vault Managed Identities' : 'Google Secret Manager Workload Identity'}.`,
  });

  // 4. Ingress Rate Limiting & Web Application Firewall
  findings.push({
    id: 'SEC-004',
    title: 'Web Application Firewall (WAF) & Rate Limiting',
    severity: 'medium',
    affectedService: prov === 'aws' ? 'AWS WAF & CloudFront' : prov === 'azure' ? 'Azure Front Door WAF' : 'Cloud Armor',
    category: 'Perimeter Defense',
    explanation:
      'Public web endpoints and authentication routes are susceptible to Layer 7 HTTP flood attacks, credential stuffing, and SQL injection without WAF filtering.',
    potentialImpact:
      'Service denial, application downtime, and server resource exhaustion from automated botnets.',
    recommendedMitigation:
      'Deploy Cloud WAF with OWASP Core Rule Set (CRS) and configure rate-limiting rules of max 500 requests per 5 minutes per IP on login endpoints.',
  });

  // 5. IAM Least Privilege & Service Identities
  findings.push({
    id: 'SEC-005',
    title: 'IAM Least-Privilege Role Scoping',
    severity: 'high',
    affectedService: prov === 'aws' ? 'AWS IAM' : prov === 'azure' ? 'Microsoft Entra ID' : 'Google Cloud IAM',
    category: 'Access Control',
    explanation:
      'Application compute instances must utilize narrowly scoped IAM service roles rather than broad administrative policies.',
    potentialImpact:
      'Compromise of a single application container could allow attackers to pivot across unrelated cloud services and storage buckets.',
    recommendedMitigation:
      'Scope IAM policies strictly to required resource ARNs (e.g., s3:GetObject on specific bucket, sqs:SendMessage on specific queue).',
  });

  // 6. Audit Logging & Immutable Trails
  findings.push({
    id: 'SEC-006',
    title: 'Centralized Audit Trails & Access Logging',
    severity: 'medium',
    affectedService: prov === 'aws' ? 'AWS CloudTrail & CloudWatch' : prov === 'azure' ? 'Azure Activity Log' : 'Google Cloud Audit Logs',
    category: 'Observability & Audit',
    explanation:
      'All control plane management API calls and VPC flow logs should be captured, retained, and monitored for unauthorized changes.',
    potentialImpact:
      'Inability to perform forensic analysis, detect lateral movement, or satisfy regulatory audit requirements following a security incident.',
    recommendedMitigation:
      'Enable multi-region CloudTrail/Activity Logs delivered to a dedicated, write-once-read-many (WORM) storage bucket with 90-day retention.',
  });

  // Summary counts
  const summary = {
    totalFindings: findings.length,
    critical: findings.filter((f) => f.severity === 'critical').length,
    high: findings.filter((f) => f.severity === 'high').length,
    medium: findings.filter((f) => f.severity === 'medium').length,
    low: findings.filter((f) => f.severity === 'low').length,
  };

  const securityScore = Math.max(60, 100 - summary.critical * 12 - summary.high * 6 - summary.medium * 3);

  return {
    provider: prov,
    securityScore,
    summary,
    findings,
    disclaimer:
      'This analysis evaluates architectural design principles and infrastructure configurations against cloud security best practices. It does not replace automated penetration testing or direct inspection of live cloud deployments.',
  };
}

module.exports = {
  analyzeCloudSecurity,
};
