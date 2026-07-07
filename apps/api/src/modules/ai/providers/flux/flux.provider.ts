import { Injectable } from '@nestjs/common';

/**
 * Flux Provider
 *
 * Implements AIProvider interface for Flux / ComfyUI self-hosted models.
 */
@Injectable()
export class FluxProvider {
  readonly name = 'flux';

  // TODO: implement AIProvider interface
  // TODO: editImage()
  // TODO: generateImage()
}
