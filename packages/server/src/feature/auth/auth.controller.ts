import {
  Controller,
  Get,
  Body,
  Post,
  Res,
  Req,
  Logger,
  UseGuards,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { IUser } from '@scspace-depot/types/user';
import { IVerificationResponse } from '@scspace-depot/types/auth/auth.type';
import { AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS } from './auth.constants';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) { }

  // @Get('login')
  // async loginGet(
  //   @Res() res: Response,
  // ): Promise<void> {
  //   Logger.log('login page');
  //   await this.authService.tmp_login(res);
  // }

  @Get('verify')
  async verify(@Req() req: Request, @Res() res: Response): Promise<void> {
    const verifyRes = await this.authService.verify(req.cookies);

    // 토큰이 만료되었거나 유효하지 않은 경우 쿠키 제거
    if (!verifyRes) {
      res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
    }

    const tokenExp = (verifyRes as (IUser & { exp?: number }) | null)?.exp;
    const expiresAt: number | null =
      res.locals.sessionExpiresAt ?? (tokenExp ? tokenExp * 1000 : null);

    const body: IVerificationResponse = {
      isLogined: !!verifyRes,
      userInfo: verifyRes,
      expiresAt,
    };
    res.json(body);
  }

  @Post('login')
  async login(
    @Body('state') state: number,
    @Body('code') code: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const token = await this.authService.login(state, code);

      res.cookie(AUTH_COOKIE_NAME, Buffer.from(token).toString('base64'), AUTH_COOKIE_OPTIONS);
      res.redirect(this.configService.get<string>('NEXT_PUBLIC_APP_URL'));
    } catch (error) {
      Logger.error('Login failed:', error);
      res.redirect('/login?error=auth_failed');
    }
  }

  @UseGuards(AuthGuard("jwt"))
  @Get('logout')
  async logout(@Res() res: Response): Promise<void> {
    res.clearCookie(AUTH_COOKIE_NAME, {
      path: '/',
      secure: true,
      sameSite: 'none',
      httpOnly: true
    });

    res.redirect(this.configService.get<string>('NEXT_PUBLIC_APP_URL'));
  }
}
