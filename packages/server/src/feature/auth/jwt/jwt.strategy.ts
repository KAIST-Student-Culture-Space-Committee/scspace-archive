import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IUser, IUserCreate } from '@scspace-depot/types/user';
import { UserUtils } from '@scspace-depot/utils/user.utils';
import { UserPublicService } from 'src/feature/user/user.public.service';
import {
  getClientIp,
  isAdminIpEnforced,
  isAllowedAdminIp,
  removeAdminRoles,
} from '@scspace-server/common/ip.utils';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private readonly userPublicService: UserPublicService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        JwtStrategy.extractJWT,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      secretOrKey: configService.get('JWT_KEY'),
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: IUserCreate) {
    try {
      const user = await this.userPublicService.fetchByStudentNumber(
        payload.studentNumber,
      );

      if (user) {
        return this.restrictAdminByIp(req, user);
      } else {
        throw new UnauthorizedException('No User');
      }
    } catch (e) {
      this.logger.error(`Error validating JWT: ${e}`);
      throw e;
    }
  }

  private restrictAdminByIp(req: Request, user: IUser): IUser {
    if (!UserUtils.isManager(user.type)) {
      return user;
    }

    const ip = getClientIp(req.socket?.remoteAddress, req.headers['x-real-ip']);

    if (isAllowedAdminIp(ip)) {
      return user;
    }

    const enforced = isAdminIpEnforced();
    this.logger.warn(
      `[admin-ip] ${enforced ? 'BLOCKED' : 'LOG-ONLY'} userId=${user.id} ip=${ip ?? 'unknown'} ${req.method} ${req.originalUrl}`,
    );

    if (!enforced) {
      return user;
    }

    return { ...user, type: removeAdminRoles(user.type) };
  }

  private static extractJWT(req): string | null {
    if (req.cookies && 'scspacetoken' in req.cookies) {
      const encodedToken = req.cookies.scspacetoken;
      try {
        // Try to decode the base64 token
        const token = Buffer.from(encodedToken, 'base64').toString('utf8');
        return token;
      } catch (e) {
        Logger.error(`Failed to decode base64 token: ${e}`);
        // If decoding fails, return the original token
        return encodedToken;
      }
    }
    return null;
  }
}
