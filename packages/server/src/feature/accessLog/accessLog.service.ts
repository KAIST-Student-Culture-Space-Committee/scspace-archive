import { Injectable } from '@nestjs/common';
import { IDataResponse } from '@scspace-depot/types/common/common.type';
import { IAccessLogAll } from '@scspace-depot/types/accessLog';
import { AccessLogRepository } from './accessLog.repository';

const MAX_LIMIT = 100;

@Injectable()
export class AccessLogService {
    constructor(private readonly accessLogRepository: AccessLogRepository) { }

    async getAccessLogs(limit: number, offset: number): Promise<IDataResponse<IAccessLogAll[]>> {
        const safeLimit = Math.min(Math.max(limit, 1), MAX_LIMIT);
        const safeOffset = Math.max(offset, 0);
        return this.accessLogRepository.fetchAll(safeLimit, safeOffset);
    }
}
