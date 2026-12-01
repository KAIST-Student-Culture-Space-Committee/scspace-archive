import {
    mysqlTable,
    varchar,
    int,
    timestamp,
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
});


