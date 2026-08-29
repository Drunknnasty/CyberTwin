/**
 * Local MITRE ATT&CK (Enterprise) reference data.
 *
 * This is a deliberately small, curated subset — enough to give every
 * generated attack-path step a plausible, explainable technique — rather
 * than a full STIX import. Swap `MITRE_TECHNIQUES` for a generated file from
 * the official STIX bundle if you need full coverage (see README →
 * "Customization guide" → "Expanding MITRE coverage").
 */
export interface MitreTechnique {
  id: string;
  name: string;
  tactic: string;
}

export const MITRE_TECHNIQUES: Record<string, MitreTechnique> = {
  T1078: { id: "T1078", name: "Valid Accounts", tactic: "Initial Access / Persistence" },
  T1190: { id: "T1190", name: "Exploit Public-Facing Application", tactic: "Initial Access" },
  T1566: { id: "T1566", name: "Phishing", tactic: "Initial Access" },
  T1110: { id: "T1110", name: "Brute Force", tactic: "Credential Access" },
  T1003: { id: "T1003", name: "OS Credential Dumping", tactic: "Credential Access" },
  T1021: { id: "T1021", name: "Remote Services", tactic: "Lateral Movement" },
  T1210: { id: "T1210", name: "Exploitation of Remote Services", tactic: "Lateral Movement" },
  T1068: { id: "T1068", name: "Exploitation for Privilege Escalation", tactic: "Privilege Escalation" },
  T1484: { id: "T1484", name: "Domain or Tenant Policy Modification", tactic: "Privilege Escalation" },
  T1552: { id: "T1552", name: "Unsecured Credentials", tactic: "Credential Access" },
  T1530: { id: "T1530", name: "Data from Cloud Storage", tactic: "Collection" },
  T1213: { id: "T1213", name: "Data from Information Repositories", tactic: "Collection" },
  T1041: { id: "T1041", name: "Exfiltration Over C2 Channel", tactic: "Exfiltration" },
  T1486: { id: "T1486", name: "Data Encrypted for Impact", tactic: "Impact" },
  T1046: { id: "T1046", name: "Network Service Discovery", tactic: "Discovery" },
  T1082: { id: "T1082", name: "System Information Discovery", tactic: "Discovery" },
};

/**
 * Fallback technique used when a vulnerability doesn't specify one, chosen
 * by asset type so the mapping still feels grounded rather than arbitrary.
 */
export function fallbackTechniqueForAssetType(assetType: string): MitreTechnique {
  switch (assetType) {
    case "IDENTITY_PROVIDER":
      return MITRE_TECHNIQUES.T1078!;
    case "DATABASE":
    case "DATA_STORE":
      return MITRE_TECHNIQUES.T1213!;
    case "CLOUD_ACCOUNT":
      return MITRE_TECHNIQUES.T1530!;
    case "NETWORK_DEVICE":
      return MITRE_TECHNIQUES.T1046!;
    case "APPLICATION":
      return MITRE_TECHNIQUES.T1190!;
    default:
      return MITRE_TECHNIQUES.T1021!;
  }
}
