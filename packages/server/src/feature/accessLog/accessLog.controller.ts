import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '@scspace-server/feature/auth/jwt/jwt.guard';
import { IDataResponse } from '@scspace-depot/types/common/common.type';
import { IAccessLogAll } from '@scspace-depot/types/accessLog';
import { AccessLogService } from './accessLog.service';

@Controller('access-log')
export class AccessLogController {
    constructor(private readonly accessLogService: AccessLogService) { }

    @UseGuards(AdminGuard)
    @Get()
    async getAccessLogs(
        @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
        @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ): Promise<IDataResponse<IAccessLogAll[]>> {
        return this.accessLogService.getAccessLogs(limit, offset);
    }
}
