import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { OpenaiProvider } from './providers/openai/openai.provider';
import { GeminiProvider } from './providers/gemini/gemini.provider';
import { FluxProvider } from './providers/flux/flux.provider';
import { MockAiProvider } from './providers/mock/mock.provider';

@Module({
  providers: [AiService, OpenaiProvider, GeminiProvider, FluxProvider, MockAiProvider],
  exports: [AiService, MockAiProvider],
})
export class AiModule {}
