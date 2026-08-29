export type AssetType =
  | "WORKSTATION"
  | "SERVER"
  | "DATABASE"
  | "IDENTITY_PROVIDER"
  | "CLOUD_ACCOUNT"
  | "NETWORK_DEVICE"
  | "APPLICATION"
  | "DATA_STORE";

export type Criticality = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Exposure = "INTERNET_FACING" | "PARTNER" | "INTERNAL" | "ISOLATED";
export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ControlType =
  | "MFA"
  | "EDR"
  | "SEGMENTATION"
  | "LEAST_PRIVILEGE"
  | "PATCHING"
  | "MONITORING"
  | "ENCRYPTION"
  | "BACKUP";

export interface Vulnerability {
  id: string;
  assetId: string;
  title: string;
  cveId: string | null;
  severity: Severity;
  exploitability: number;
  patched: boolean;
  mitreTechniqueId: string | null;
}

export interface Control {
  id: string;
  assetId: string;
  type: ControlType;
  strength: number;
  active: boolean;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  criticality: Criticality;
  exposure: Exposure;
  notes: string | null;
  positionX: number;
  positionY: number;
  vulnerabilities: Vulnerability[];
  controls: Control[];
}

export interface TrustEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relation: string;
  trustLevel: number;
}

export interface MitreTechniqueRef {
  id: string;
  name: string;
  tactic: string;
}

export interface PathStep {
  assetId: string;
  edgeId: string | null;
  stepCost: number;
  stepRisk: number;
  technique: MitreTechniqueRef;
  exploitedVulnerabilityId: string | null;
  mitigatingControlIds: string[];
}

export interface AttackPathRun {
  id: string;
  scenarioId: string;
  label: string;
  isWhatIf: boolean;
  pathJson: PathStep[];
  reachable: boolean;
  riskScore: number;
  businessImpact: number;
  appliedChanges: { toggledControlIds: string[]; patchedVulnerabilityIds: string[] } | null;
  createdAt: string;
}

export interface Scenario {
  id: string;
  name: string;
  description: string | null;
  entryAssetId: string;
  targetAssetId: string;
  createdAt: string;
  runs: AttackPathRun[];
  entryAsset?: Asset;
  targetAsset?: Asset;
}
