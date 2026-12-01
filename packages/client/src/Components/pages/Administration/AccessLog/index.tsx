"use client";

import { Center, Flex, Grid, IconButton, Table, Text } from "@chakra-ui/react";
import Scroll from "@scspace-client/Components/molecules/page/Scroll";
import LoadingComponent from "@scspace-client/Components/atoms/Loading";
import { useAuth } from "@scspace-client/Hooks/auth";
import { useQueryApi } from "@scspace-client/Hooks/api";
import { useState } from "react";
import { HiOutlineRefresh } from "react-icons/hi";
import TooltipComponent from "@scspace-client/Components/atoms/Tooptip";
import SimplePagination from "@scspace-client/Components/molecules/page/SimplePagenation";
import type { IDataResponse } from "@scspace-depot/types/common/common.type";
import type { IAccessLogAll, IAccessLogUser } from "@scspace-depot/types/accessLog";

const PAGE_SIZE = 10;

const METHOD_LABEL: Record<string, string> = {
  GET: "조회",
  POST: "등록",
  PUT: "수정",
  PATCH: "수정",
  DELETE: "삭제",
};

// "홍길동 (20201234)". 사용자가 삭제된 경우 ID만 표시
function formatUser(user: IAccessLogUser | null, id: number | null) {
  if (user) return `${user.nameKr} (${user.studentNumber})`;
  return id === null ? null : `ID ${id}`;
}

// "2026-12-02 3:32:12" (24시간제, 브라우저 시간대)
function formatDateTime(ms: number) {
  const d = new Date(ms);
  const pad = (n: number) => n.toString().padStart(2, "0");
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${d.getHours()}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  return `${date} ${time}`;
}

const PATH_LABEL: [RegExp, string][] = [
  [/^\/api\/user/, "회원 정보"],
  [/^\/api\/organization/, "단체 정보"],
  [/^\/api\/reservation/, "예약 정보"],
  [/^\/api\/rental/, "대여 정보"],
  [/^\/api\/penalty/, "패널티 정보"],
  [/^\/api\/match/, "승부예측 정보"],
];

function formatPath(path: string) {
  return PATH_LABEL.find(([re]) => re.test(path))?.[1] ?? "기타";
}

export default function ManageAccessLog() {
  const { needAdmin, isAdmin, isLoading: isAuthLoading } = useAuth();
  needAdmin();

  const [page, setPage] = useState<number>(1);

  const { data, isPending, isError, isFetching, refetch } = useQueryApi<
    IDataResponse<IAccessLogAll[]>
  >(
    "/access-log",
    { limit: PAGE_SIZE, offset: PAGE_SIZE * (page - 1) },
    { enabled: isAdmin },
  );

  if (isAuthLoading) return <LoadingComponent />;
  if (!isAdmin) return null;

  return (
    <Scroll>
      <Grid
        height="100%"
        minH={0}
        templateRows="auto minmax(0, 1fr) auto"
        gap={2}
      >
        <Flex justify="end">
          <TooltipComponent content="새로고침">
            <IconButton
              aria-label="새로고침"
              rounded="sm"
              variant="ghost"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              <HiOutlineRefresh color="gray" />
            </IconButton>
          </TooltipComponent>
        </Flex>

        {isPending ? (
          <LoadingComponent />
        ) : isError ? (
          <Text role="alert" color="red.600">
            접속기록을 불러오지 못했습니다. 새로고침으로 다시 시도해 주세요.
          </Text>
        ) : data.data.length === 0 ? (
          <Text color="fg.muted" textAlign="center" py={8}>
            표시할 접속기록이 없습니다.
          </Text>
        ) : (
          <Table.ScrollArea width="100%" maxW="100%">
            <Table.Root stickyHeader colorPalette="cyan" size="sm" minW="800px">
              <Table.Header>
                <Table.Row bg="bg.muted">
                  <Table.ColumnHeader>개인정보취급자</Table.ColumnHeader>
                  <Table.ColumnHeader>접속일시</Table.ColumnHeader>
                  <Table.ColumnHeader>IP</Table.ColumnHeader>
                  <Table.ColumnHeader>정보주체</Table.ColumnHeader>
                  <Table.ColumnHeader>수행업무</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.data.map(log => (
                  <Table.Row key={log.id}>
                    <Table.Cell whiteSpace="nowrap">
                      {formatUser(log.admin, log.adminId)}
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      {formatDateTime(log.accessedAt)}
                    </Table.Cell>
                    <Table.Cell>{log.ipAddress}</Table.Cell>
                    <Table.Cell>
                      {formatUser(log.targetUser, log.targetUserId) ??
                        formatPath(log.path)}
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      {METHOD_LABEL[log.method] ?? log.method}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}

        {data && data.count > PAGE_SIZE && (
          <Center width="100%">
            <SimplePagination
              count={data.count}
              pageSize={PAGE_SIZE}
              page={page}
              onPageChange={({ page }) => setPage(page)}
            />
          </Center>
        )}
      </Grid>
    </Scroll>
  );
}
