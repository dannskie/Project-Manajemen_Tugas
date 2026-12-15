import {
  Body,
  Controller,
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

  // Endpoint login sederhana agar frontend memperoleh Bearer token tanpa hardcode rahasia
  @Post('login')
  login(@Body() body: { username?: string; password?: string }) {
    if (body?.username === 'mahasiswa' && body?.password === 'ppw2026') {
      return {
        access_token: generateSessionToken(body.username),
        username: body.username,
      };
    }
    throw new UnauthorizedException('Username atau password salah.');
  }

  // Endpoint utama AI: diproteksi Guard + divalidasi DTO + dinormalisasi di service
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