import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { AiAuthGuard } from './guards/ai-auth.guard.js';

@Module({
  controllers: [AiController],
  providers: [AiService, AiAuthGuard],
})
export class AiModule {}