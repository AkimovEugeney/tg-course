import { Controller, Body, Post, Get, Req } from '@nestjs/common';
import { TelegramAuthDto, TelegramDevAuthDto } from './dto/telegram-auth.dto';
import { AuthService } from './auth.service';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('dev-login')
  async telegramDevLogin(@Body() dto: TelegramDevAuthDto) {
    return await this.authService.telegramDevLogin(dto.telegramId, dto.firstName);
  }

  @Public()
  @Post('telegram')
  async telegramLogin(@Body() dto: TelegramAuthDto) {
    return await this.authService.telegramLogin(dto);
  }

  @Public()
  @Post('refresh')
  refreshTokens(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto);
  }

  @Get('me')
  me(@Req() req: Request) {
    return req;
  }
}
