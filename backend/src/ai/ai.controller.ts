import {
  Body,
  Controller,
  InternalServerErrorException,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ParseTaskDto } from './dto/parse-task.dto.js';
import { AiAuthGuard, generateSessionToken } from './guards/ai-auth.guard.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('login')
  login(@Body() body: { username?: string; password?: string }) {
    const expectedUser = process.env.AI_DEMO_USERNAME;
    const expectedPass = process.env.AI_DEMO_PASSWORD;

    if (!expectedUser || !expectedPass) {
      throw new InternalServerErrorException(
        'Kredensial sesi AI belum dikonfigurasi di server.',
      );
    }

    if (body?.username === expectedUser && body?.password === expectedPass) {
      return {
        access_token: generateSessionToken(body.username),
        username: body.username,
      };
    }
    throw new UnauthorizedException('Username atau password salah.');
  }

  @UseGuards(AiAuthGuard)
  @Post('parse-task')
  async parseTask(@Body() dto: ParseTaskDto) {
    const draft = await this.aiService.parseTaskFromText(dto.prompt);
    return {
      status: 'draft_ready',
      message:
        'Draf tugas berhasil dibuat oleh AI. Harap periksa kembali sebelum menyimpan.',
      data: draft,
    };
  }
}