import { Injectable } from '@nestjs/common';

/**
 * OpenAI Provider
 *
 * Implements AIProvider interface for OpenAI Image API.
 * Supports: gpt-image-1, dall-e-3
 */
@Injectable()
export class OpenaiProvider {
  readonly name = 'openai';

  // TODO: implement AIProvider interface
  // TODO: editImage()
  // TODO: generateImage()
  // TODO: upscale()
}
