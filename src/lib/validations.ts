import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(255),
  organizationName: z.string().trim().min(2, "Organization name is required").max(120),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128)
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const assetTypes = [
  "WORKSTATION",
  "SERVER",
  "DATABASE",
  "IDENTITY_PROVIDER",
  "CLOUD_ACCOUNT",
  "NETWORK_DEVICE",
  "APPLICATION",
  "DATA_STORE",
] as const;

export const criticalities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const exposures = ["INTERNET_FACING", "PARTNER", "INTERNAL", "ISOLATED"] as const;
export const severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const controlTypes = [
  "MFA",
  "EDR",
  "SEGMENTATION",
  "LEAST_PRIVILEGE",
  "PATCHING",
  "MONITORING",
  "ENCRYPTION",
  "BACKUP",
] as const;

export const assetSchema = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(assetTypes),
  criticality: z.enum(criticalities),
  exposure: z.enum(exposures),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  positionX: z.number().finite().optional(),
  positionY: z.number().finite().optional(),
});
export type AssetInput = z.infer<typeof assetSchema>;

export const trustEdgeSchema = z
  .object({
    sourceId: z.string().cuid(),
    targetId: z.string().cuid(),
    relation: z.string().trim().min(2).max(60),
    trustLevel: z.number().int().min(0).max(100),
  })
  .refine((v) => v.sourceId !== v.targetId, {
    message: "An asset cannot trust itself",
    path: ["targetId"],
  });
export type TrustEdgeInput = z.infer<typeof trustEdgeSchema>;

export const vulnerabilitySchema = z.object({
  assetId: z.string().cuid(),
  title: z.string().trim().min(2).max(200),
  cveId: z.string().trim().max(30).optional().or(z.literal("")),
  severity: z.enum(severities),
  exploitability: z.number().int().min(0).max(100),
  patched: z.boolean().optional(),
  mitreTechniqueId: z.string().trim().max(10).optional().or(z.literal("")),
});
export type VulnerabilityInput = z.infer<typeof vulnerabilitySchema>;

export const controlSchema = z.object({
  assetId: z.string().cuid(),
  type: z.enum(controlTypes),
  strength: z.number().int().min(0).max(100),
  active: z.boolean().optional(),
});
export type ControlInput = z.infer<typeof controlSchema>;

export const scenarioSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(1000).optional().or(z.literal("")),
    entryAssetId: z.string().cuid(),
    targetAssetId: z.string().cuid(),
  })
  .refine((v) => v.entryAssetId !== v.targetAssetId, {
    message: "Entry point and target must be different assets",
    path: ["targetAssetId"],
  });
export type ScenarioInput = z.infer<typeof scenarioSchema>;

export const whatIfSchema = z.object({
  scenarioId: z.string().cuid(),
  label: z.string().trim().min(2).max(80),
  toggleControlIds: z.array(z.string().cuid()).default([]),
  patchVulnerabilityIds: z.array(z.string().cuid()).default([]),
});
export type WhatIfInput = z.infer<typeof whatIfSchema>;
