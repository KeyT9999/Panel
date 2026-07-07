// ============================================
// AI Provider Interface — Photoshop AI Studio
// ============================================

/**
 * Input for image editing operations.
 * All AI providers must accept this interface.
 */
export interface EditImageInput {
  imageUrl: string;
  prompt: string;
  enhancedPrompt?: string;
  referenceImageUrls?: string[];
  characterLock?: boolean;
  quality?: 'standard' | 'high' | 'ultra';
  aspectRatio?: string;
}

/**
 * Input for image generation operations.
 */
export interface GenerateImageInput {
  prompt: string;
  enhancedPrompt?: string;
  referenceImageUrls?: string[];
  quality?: 'standard' | 'high' | 'ultra';
  aspectRatio?: string;
}

/**
 * Input for upscale operations.
 */
export interface UpscaleInput {
  imageUrl: string;
  scale: '2x' | '4x';
  targetResolution?: string;
}

/**
 * Input for background removal operations.
 */
export interface RemoveBackgroundInput {
  imageUrl: string;
}

/**
 * Result returned by all AI provider operations.
 */
export interface AIResult {
  success: boolean;
  outputImageUrl?: string;
  outputImageBase64?: string;
  error?: string;
  metadata?: {
    model: string;
    provider: string;
    processingTimeMs: number;
    estimatedCost?: number;
  };
}

/**
 * AI Provider Interface.
 *
 * Every AI provider (OpenAI, Gemini, Flux, ComfyUI, etc.)
 * must implement this interface. The backend's AI Gateway
 * module routes requests to the appropriate provider.
 *
 * The plugin never interacts with providers directly.
 */
export interface AIProvider {
  /** Provider identifier */
  readonly name: string;

  /** Check if the provider is available/configured */
  isAvailable(): Promise<boolean>;

  /** Edit an existing image based on a prompt */
  editImage(input: EditImageInput): Promise<AIResult>;

  /** Generate a new image from a prompt */
  generateImage(input: GenerateImageInput): Promise<AIResult>;

  /** Upscale an image */
  upscale(input: UpscaleInput): Promise<AIResult>;

  /** Remove background from an image */
  removeBackground?(input: RemoveBackgroundInput): Promise<AIResult>;
}
