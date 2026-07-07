import { Controller, Body, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { DevLoginDto } from './dto/dev-login.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}
    
    @Post('dev-login')
    devLogin(@Body() dto: DevLoginDto) {
        return this.usersService.getOrCreateByTelegramId(dto.telegramId);
    }
}

