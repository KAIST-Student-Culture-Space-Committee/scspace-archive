import { Injectable, Inject } from '@nestjs/common';
import { DBAsyncProvider } from 'src/db/db.provider';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { alias } from 'drizzle-orm/mysql-core';
import { schema, AccessLog, User } from '@schema';
import { InferInsertModel, count, desc, eq, lt, sql } from 'drizzle-orm';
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

    // 보관 기간(년)이 지난 기록을 지우고, 지운 개수를 돌려준다.
    // 비교 기준 시각도 DB의 NOW()를 써서 서버/DB 시간대 차이의 영향을 받지 않는다.
    async deleteOlderThanYears(years: number): Promise<number> {
        const [result] = await this.db
            .delete(AccessLog)
            .where(lt(AccessLog.accessedAt, sql`NOW() - INTERVAL ${years} YEAR`));
        return result.affectedRows;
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
                    accessedAtMs: sql<number>`UNIX_TIMESTAMP(${AccessLog.accessedAt}) * 1000`,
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
            data: rows.map(({ log, accessedAtMs, admin, targetUser }) => ({
                ...log,
                accessedAt: Number(accessedAtMs),
                admin,
                targetUser,
            })),
            count: countResult.count,
        };
    }
}
