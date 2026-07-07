// ============================================
// Shared Types — Photoshop AI Studio
// ============================================

/** Job processing status */
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

/** AI model provider identifier */
export type AIModelProvider = 'openai' | 'gemini' | 'flux' | 'comfyui';

/** Output quality level */
export type QualityLevel = 'standard' | 'high' | 'ultra';

/** Output aspect ratio */
export type AspectRatio = 'auto' | '1:1' | '4:5' | '3:4' | '16:9' | '9:16';

/** Output destination in Photoshop */
export type OutputTarget = 'layer' | 'new-file';

/** Upscale level */
export type UpscaleLevel = 'none' | '2x' | '4x' | '12mp' | '24mp' | '48mp';

/** Credit transaction type */
export type CreditTransactionType = 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset';

/** Job type */
export type JobType = 'edit-image' | 'generate-image' | 'upscale' | 'remove-background' | 'batch';

/** Preset category */
export type PresetCategory =
  | 'background'
  | 'lighting'
  | 'outfit'
  | 'skin'
  | 'style'
  | 'color'
  | 'sky'
  | 'product'
  | 'portrait'
  | 'wedding'
  | 'baby'
  | 'studio'
  | 'fashion'
  | 'vintage'
  | 'sunset';

/** User plan tier */
export type PlanTier = 'free' | 'pro' | 'studio' | 'enterprise';

/** Reference image purpose */
export type ReferenceImagePurpose =
  | 'face'
  | 'character'
  | 'style'
  | 'lighting'
  | 'color'
  | 'pose'
  | 'background';

// ============================================
// DTOs — Data Transfer Objects
// ============================================

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  planTier: PlanTier;
  creditBalance: number;
}

export interface JobDTO {
  id: string;
  type: JobType;
  status: JobStatus;
  model: AIModelProvider;
  prompt: string;
  enhancedPrompt?: string;
  inputImageUrl?: string;
  outputImageUrl?: string;
  creditCost: number;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface PresetDTO {
  id: string;
  name: string;
  category: PresetCategory;
  promptTemplate: string;
}

export interface CreditBalanceDTO {
  balance: number;
  planTier: PlanTier;
  monthlyAllowance: number;
}
