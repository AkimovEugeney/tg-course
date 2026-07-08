import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

type JwtPayload = {
  sub: number;
  telegramId: string;
  role: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not set');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // достань токен из Authorization: Bearer
      secretOrKey: jwtSecret, // проверь подпись JWT нашим JWT_SECRET
    });
  }

//   возыращает req.user
  validate(payload: JwtPayload) {
    return {
      id: payload.sub,
      telegramId: payload.telegramId,
      role: payload.role,
    };
  }
}