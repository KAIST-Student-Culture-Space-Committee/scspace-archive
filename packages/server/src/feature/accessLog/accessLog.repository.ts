import { Injectable, Inject } from '@nestjs/common';
import { DBAsyncProvider } from 'src/db/db.provider';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { alias } from 'drizzle-orm/mysql-core';
import { schema, AccessLog, User } from '@schema';
import { InferInsertModel, count, desc, eq } from 'drizzle-orm';
import { IDataResponse } from '@scspace-depot/types/common/common.type';
import { IAccessLogAll } from '@scspace-depot/types/accessLog';

@Injectable()
export class AccessLogRepository {
    constructor(
        @Inject(DBAsyncProvider) private readonly db: MySql2Database<typeof schema>,
    ) { }

    async create(values: InferInsertModel<typeof AccessLog>): Promise<void> {
        await this.db.insert(AccessLog).values(values);
    }

    // 최신순 목록 + 전체 개수. 관리자/정보주체의 이름과 학번을 함께 가져온다.
    async fetchAll(limit: number, offset: number): Promise<IDataResponse<IAccessLogAll[]>> {
        // User 테이블을 두 번 붙이기 위해 별명을 만든다 (관리자용, 정보주체용)
        const admin = alias(User, 'admin');
        const targetUser = alias(User, 'target_user');

        const [rows, [countResult]] = await Promise.all([
            this.db
                .select({
                    log: AccessLog,
                    admin: { id: admin.id, nameKr: admin.nameKr, studentNumber: admin.studentNumber },
                    targetUser: { id: targetUser.id, nameKr: targetUser.nameKr, studentNumber: targetUser.studentNumber },
                })
                .from(AccessLog)
                .leftJoin(admin, eq(AccessLog.adminId, admin.id))
                .leftJoin(targetUser, eq(AccessLog.targetUserId, targetUser.id))
                .orderBy(desc(AccessLog.accessedAt), desc(AccessLog.id))
                .limit(limit)
                .offset(offset),
            this.db.select({ count: count() }).from(AccessLog),
        ]);

        return {
            data: rows.map(({ log, admin, targetUser }) => ({
                ...log,
                accessedAt: log.accessedAt.getTime(),
                admin,
                targetUser,
            })),
            count: countResult.count,
        };
    }
}
