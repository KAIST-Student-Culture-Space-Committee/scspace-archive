import {
    mysqlTable,
    varchar,
    int,
    timestamp,
    index,
} from 'drizzle-orm/mysql-core';

// access_log 테이블 정의
export const AccessLog = mysqlTable('access_log', {
    id: int('id').primaryKey().autoincrement(),
    adminId: int('admin_id').notNull(),
    accessedAt: timestamp('accessed_at').defaultNow().notNull(),
    ipAddress: varchar('ip_address', { length: 50 }).notNull(),
    targetUserId: int('target_user_id'),
    method: varchar('method', { length: 10 }).notNull(),
    path: varchar('path', { length: 255 }).notNull(),
}, (table) => [
    // 최신순 목록 조회와 보관 기간 지난 기록 삭제가 이 컬럼 기준이다
    index('access_log_accessed_at_idx').on(table.accessedAt),
]);
