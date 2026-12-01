import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { IUser } from '@scspace-depot/types/user';
import { UserUtils } from '@scspace-depot/utils/user.utils';
import { getClientIp } from '@scspace-server/common/ip.utils';
import { LOG_ACCESS_KEY, LogAccessOptions } from './accessLog.decorator';
import { AccessLogRepository } from './accessLog.repository';

@Injectable()
export class AccessLogInterceptor implements NestInterceptor {
    private readonly logger = new Logger(AccessLogInterceptor.name);

    constructor(
        private readonly reflector: Reflector,
        private readonly accessLogRepository: AccessLogRepository,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const options = this.reflector.get<LogAccessOptions | undefined>(
            LOG_ACCESS_KEY,
            context.getHandler(),
        );
        if (!options) {
            return next.handle();
        }

        const req = context.switchToHttp().getRequest<Request>();
        const user = req.user as IUser | undefined;
        if (!user || !UserUtils.isManager(user.type)) {
            return next.handle();
        }

        return next.handle().pipe(
            tap(() => {
                void this.record(req, user, options);
            }),
        );
    }

    private async record(req: Request, user: IUser, options: LogAccessOptions): Promise<void> {
        try {
            await this.accessLogRepository.create({
                adminId: user.id,
                ipAddress: this.extractIp(req),
                targetUserId: this.extractTargetUserId(req, options),
                method: req.method,
                path: req.originalUrl.slice(0, 255),
            });
        } catch (e) {
            this.logger.error(`[access-log] failed to record: ${e}`);
        }
    }

    private extractIp(req: Request): string {
        const ip =
            getClientIp(req.socket?.remoteAddress, req.headers['x-real-ip']) ??
            req.socket?.remoteAddress ??
            'unknown';
        return ip.slice(0, 50);
    }

    private extractTargetUserId(req: Request, options: LogAccessOptions): number | null {
        if (!options.target) {
            return null;
        }

        let raw: unknown;
        try {
            raw = options.target(req);
        } catch {
            return null;
        }

        const id = Number(raw);
        return Number.isInteger(id) && id > 0 ? id : null;
    }
}
