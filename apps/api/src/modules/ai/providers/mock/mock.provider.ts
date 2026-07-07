import { Injectable } from '@nestjs/common';
import type { AIProvider, EditImageInput, GenerateImageInput, UpscaleInput, RemoveBackgroundInput, AIResult } from '@panel/shared';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MockAiProvider implements AIProvider {
  readonly name = 'mock';

  async isAvailable(): Promise<boolean> {
    return true;
  }

  /**
   * Mock editImage operation.
   * Copies the local input file from 'uploads/input/' to 'uploads/output/'
   * and returns the output URL.
   */
  async editImage(input: EditImageInput): Promise<AIResult> {
    const start = Date.now();

    // Fake delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    let outputImageUrl = 'https://placehold.co/600x400/png?text=AI+Output+Image+Placeholder';

    try {
      if (input.imageUrl) {
        const url = new URL(input.imageUrl);
        if (url.pathname.startsWith('/uploads/input/')) {
          const fileName = path.basename(url.pathname);
          const inputRelativePath = path.join('uploads', 'input', fileName);
          const inputAbsolutePath = path.resolve(process.cwd(), inputRelativePath);

          if (fs.existsSync(inputAbsolutePath)) {
            const outputFileName = `mock-out-${fileName}`;
            const outputRelativePath = path.join('uploads', 'output', outputFileName);
            const outputAbsolutePath = path.resolve(process.cwd(), outputRelativePath);

            // Ensure output directory exists
            fs.mkdirSync(path.dirname(outputAbsolutePath), { recursive: true });

            // Copy file
            fs.copyFileSync(inputAbsolutePath, outputAbsolutePath);

            // Set URL
            outputImageUrl = `${url.origin}/uploads/output/${outputFileName}`;
          }
        }
      }
    } catch (err) {
      // Fallback to placeholder if URL format or copying fails
    }

    return {
      success: true,
      outputImageUrl,
      metadata: {
        model: 'mock-edit-model',
        provider: 'mock',
        processingTimeMs: Date.now() - start,
        estimatedCost: 0,
      },
    };
  }

  /**
   * Mock generateImage operation.
   */
  async generateImage(_input: GenerateImageInput): Promise<AIResult> {
    const start = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 2000));

    return {
      success: true,
      outputImageUrl: 'https://placehold.co/600x400/png?text=Mock+Generated+Image',
      metadata: {
        model: 'mock-gen-model',
        provider: 'mock',
        processingTimeMs: Date.now() - start,
        estimatedCost: 0,
      },
    };
  }

  /**
   * Mock upscale operation.
   */
  async upscale(input: UpscaleInput): Promise<AIResult> {
    const start = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 2000));

    return {
      success: true,
      outputImageUrl: input.imageUrl, // Just return input as upscaled
      metadata: {
        model: 'mock-upscale-model',
        provider: 'mock',
        processingTimeMs: Date.now() - start,
        estimatedCost: 0,
      },
    };
  }

  /**
   * Mock removeBackground operation.
   */
  async removeBackground(input: RemoveBackgroundInput): Promise<AIResult> {
    const start = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 2000));

    return {
      success: true,
      outputImageUrl: input.imageUrl, // Just return input
      metadata: {
        model: 'mock-removebg-model',
        provider: 'mock',
        processingTimeMs: Date.now() - start,
        estimatedCost: 0,
      },
    };
  }
}
