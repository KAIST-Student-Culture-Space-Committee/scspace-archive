import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response, NextFunction } from 'express';
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_OPTIONS,
  SESSION_REFRESH_INTERVAL_SEC,
  SESSION_TTL_SEC,
} from './auth.constants';

@Injectable()
export class SessionRefreshMiddleware implements NestMiddleware {
  private readonly logger = new Logger(SessionRefreshMiddleware.name);

  constructor(private readonly jwtService: JwtService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const encoded: string | undefined = req.cookies?.[AUTH_COOKIE_NAME];
    if (!encoded) return next();

    let payload: Record<string, any>;
    try {
      const token = Buffer.from(encoded, 'base64').toString('utf8');
      payload = this.jwtService.verify(token);
    } catch {
      return next();
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec - payload.iat < SESSION_REFRESH_INTERVAL_SEC) return next();

    const user = { ...payload };
    delete user.iat;
    delete user.exp;
    delete user.iss;
    delete user.sub;

    const newToken = this.jwtService.sign(user, {
      expiresIn: SESSION_TTL_SEC,
      issuer: 'scspace',
      subject: 'userInfo',
    });

    res.cookie(
      AUTH_COOKIE_NAME,
      Buffer.from(newToken).toString('base64'),
      AUTH_COOKIE_OPTIONS,
    );
    res.locals.sessionExpiresAt = this.jwtService.decode(newToken).exp * 1000;
    this.logger.log(`session refreshed: user ${user.id}`);

    next();
  }
}
