import {
  CanActivate,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.trim() === '') {
    throw new InternalServerErrorException(
      'AUTH_SECRET belum dikonfigurasi di environment server.',
    );
  }
  return secret;
}

export function generateSessionToken(username: string): string {
  const secret = getAuthSecret();
  const payload = Buffer.from(username).toString('base64url');
  const signature = createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

@Injectable()
export class AiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Akses ditolak. Header Authorization Bearer token wajib disertakan.',
      );
    }

    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Format token autentikasi tidak valid.');
    }

    const [payload, providedSignature] = parts;
    const secret = getAuthSecret();
    const expectedSignature = createHmac('sha256', secret)
      .update(payload)
      .digest('base64url');

    const providedBuf = Buffer.from(providedSignature);
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException(
        'Token autentikasi tidak valid atau kadaluarsa.',
      );
    }

    request.user = {
      username: Buffer.from(payload, 'base64url').toString('utf8'),
    };
    return true;
  }
}