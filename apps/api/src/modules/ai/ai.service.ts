import { Injectable } from '@nestjs/common';
import { MockAiProvider } from './providers/mock/mock.provider';
import type { EditImageInput, GenerateImageInput, UpscaleInput, RemoveBackgroundInput, AIResult } from '@panel/shared';

@Injectable()
export class AiService {
  constructor(private readonly mockAiProvider: MockAiProvider) {}

  /**
   * Routes edit request to the appropriate AI provider (currently mock only).
   */
  async editImage(input: EditImageInput): Promise<AIResult> {
    return this.mockAiProvider.editImage(input);
  }

  /**
   * Routes generate request to the appropriate AI provider.
   */
  async generateImage(input: GenerateImageInput): Promise<AIResult> {
    return this.mockAiProvider.generateImage(input);
  }

  /**
   * Routes upscale request to the appropriate AI provider.
   */
  async upscale(input: UpscaleInput): Promise<AIResult> {
    return this.mockAiProvider.upscale(input);
  }

  /**
   * Routes background removal request to the appropriate AI provider.
   */
  async removeBackground(input: RemoveBackgroundInput): Promise<AIResult> {
    return this.mockAiProvider.removeBackground(input);
  }
}
