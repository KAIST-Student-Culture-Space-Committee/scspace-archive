import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { DBModule } from 'src/db/db.module';
import { AccessLogRepository } from './accessLog.repository';
import { AccessLogInterceptor } from './accessLog.interceptor';
import { AccessLogService } from './accessLog.service';
import { AccessLogController } from './accessLog.controller';

@Module({
    imports: [DBModule],
    controllers: [AccessLogController],
    providers: [
        AccessLogRepository,
        AccessLogService,
        {
            provide: APP_INTERCEPTOR,
            useClass: AccessLogInterceptor,
        },
    ],
})
export class AccessLogModule { }
