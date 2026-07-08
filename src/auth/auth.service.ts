import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { parse, validate } from '@telegram-apps/init-data-node';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RefreshTokenStatus } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private generateRefreshToken() {
    return randomBytes(64).toString('hex');
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private getRefreshTokenExpiresAt() {
    const expiresInDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 30);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    return expiresAt;
  }

  private async createRefreshToken(userId: number) {
    const refreshToken = this.generateRefreshToken();
    const tokenHash = this.hashToken(refreshToken);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt: this.getRefreshTokenExpiresAt(),
      },
    });

    return refreshToken;
  }

  private async createAccessToken(user: {
    id: number;
    telegramId: string;
    role: string;
  }) {
    return this.jwtService.signAsync({
      sub: user.id,
      telegramId: user.telegramId,
      role: user.role,
    });
  }

  async telegramLogin(dto: TelegramAuthDto) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;

    if (!botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN is not set');
    }

    try {
      validate(dto.initData, botToken);
    } catch {
      throw new UnauthorizedException('Invalid Telegram initData');
    }

    const initData = parse(dto.initData);

    if (!initData.user?.id) {
      throw new UnauthorizedException('Telegram user not found');
    }

    const telegramId = String(initData.user.id);

    const firstName =
      typeof initData.user.firstName === 'string'
        ? initData.user.firstName
        : null;

    const user = await this.prisma.user.upsert({
      where: { telegramId },
      update: {
        name: firstName,
      },
      create: {
        telegramId,
        name: firstName,
      },
    });

    const accessToken = await this.createAccessToken(user);

    const refreshToken = await this.createRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  async telegramDevLogin(telegramId: string, firstName: string) {

    const user = await this.prisma.user.upsert({
      where: { telegramId },
      update: {
        name: firstName,
      },
      create: {
        telegramId,
        name: firstName,
      },
    });

    const accessToken = await this.createAccessToken(user);

    const refreshToken = await this.createRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  async refreshTokens(dto: RefreshTokenDto) {
    const tokenHash = this.hashToken(dto.refreshToken);

    const dbRefreshToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!dbRefreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (dbRefreshToken.status !== RefreshTokenStatus.ACTIVE) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    if (dbRefreshToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    await this.prisma.refreshToken.update({
      where: { id: dbRefreshToken.id },
      data: {
        status: RefreshTokenStatus.REVOKED,
        revokedAt: new Date(),
      },
    });

    const accessToken = await this.createAccessToken(dbRefreshToken.user);
    const refreshToken = await this.createRefreshToken(dbRefreshToken.user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: dbRefreshToken.user.id,
        telegramId: dbRefreshToken.user.telegramId,
      },
    };
  }
}
