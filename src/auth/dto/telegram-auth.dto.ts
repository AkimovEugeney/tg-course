import { IsNotEmpty, IsString } from 'class-validator';

export class TelegramAuthDto {
  @IsString()
  @IsNotEmpty()
  initData!: string;
}

export class TelegramDevAuthDto {
  @IsString()
  @IsNotEmpty()
  telegramId!: string;
  @IsString()
  @IsNotEmpty()
  firstName!: string;
}