import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IDataResponse } from '@scspace-depot/types/common/common.type';
import { IAccessLogAll } from '@scspace-depot/types/accessLog';
import { AccessLogRepository } from './accessLog.repository';

const MAX_LIMIT = 100;

// 접속기록 보관 기간. 2년이 지난 기록은 매일 자동 삭제한다.
const RETENTION_YEARS = 2;

@Injectable()
export class AccessLogService {
    private readonly logger = new Logger(AccessLogService.name);

    constructor(private readonly accessLogRepository: AccessLogRepository) { }

    async getAccessLogs(limit: number, offset: number): Promise<IDataResponse<IAccessLogAll[]>> {
        const safeLimit = Math.min(Math.max(limit, 1), MAX_LIMIT);
        const safeOffset = Math.max(offset, 0);
        return this.accessLogRepository.fetchAll(safeLimit, safeOffset);
    }

    @Cron(CronExpression.EVERY_DAY_AT_4AM, { name: 'purgeAccessLogs' })
    async purgeExpiredLogs(): Promise<void> {
        try {
            const deleted = await this.accessLogRepository.deleteOlderThanYears(RETENTION_YEARS);
            if (deleted > 0) {
                this.logger.log(`[access-log] ${RETENTION_YEARS}년 지난 기록 ${deleted}건 삭제`);
            }
        } catch (e) {
            this.logger.error(`[access-log] failed to purge: ${e}`);
        }
    }
}
