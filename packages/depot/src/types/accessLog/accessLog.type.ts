import { IUser } from "../user";

// Table: access_log (개인정보 접속기록)
export interface IAccessLog {
  id: number;
  adminId: number; // 개인정보 취급자 (User.id)
  accessedAt: number; // 접속일시, Unix time (ms)
  ipAddress: string; // 접속지 정보
  targetUserId: number | null; // 처리한 정보주체 (User.id). 목록 조회 등은 null
  method: string; // 수행업무: GET(조회) POST(등록) PUT/PATCH(수정) DELETE(삭제)
  path: string; // 수행업무 대상 경로 (쿼리 포함)
}

export type IAccessLogUser = Pick<IUser, "id" | "nameKr" | "studentNumber">;

// 화면 표시용: 관리자와 정보주체의 이름/학번을 함께 보낸다.
// 사용자가 삭제된 경우 null (기록은 그대로 남는다)
export type IAccessLogAll = IAccessLog & {
  admin: IAccessLogUser | null;
  targetUser: IAccessLogUser | null;
};
