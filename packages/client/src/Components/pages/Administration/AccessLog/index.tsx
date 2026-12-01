"use client";

import { Center, Flex, Grid, IconButton, Table, Text } from "@chakra-ui/react";
import Scroll from "@scspace-client/Components/molecules/page/Scroll";
import LoadingComponent from "@scspace-client/Components/atoms/Loading";
import { useAuth } from "@scspace-client/Hooks/auth";
import { useQueryApi } from "@scspace-client/Hooks/api";
import { useState } from "react";
import { HiOutlineRefresh } from "react-icons/hi";
import { dateUtils } from "@scspace-client/Hooks/utils";
import TooltipComponent from "@scspace-client/Components/atoms/Tooptip";
import SimplePagination from "@scspace-client/Components/molecules/page/SimplePagenation";
import type { IDataResponse } from "@scspace-depot/types/common/common.type";
import type { IAccessLogAll } from "@scspace-depot/types/accessLog";

const PAGE_SIZE = 10;

export default function ManageAccessLog() {
  const { needAdmin, isAdmin, isLoading: isAuthLoading } = useAuth();
  needAdmin();

  const [page, setPage] = useState<number>(1);
  const { getTime, getString } = dateUtils();

  const { data, isPending, isError, isFetching, refetch } = useQueryAPI<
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
            <Table.Root stickyHeader colorPalette="cyan" size="sm" minW="650px">
              <Table.Header>
                <Table.Row bg="bg.muted">
                  <Table.ColumnHeader>개인정보취급자</Table.ColumnHeader>
                  <Table.ColumnHeader>접속일시</Table.ColumnHeader>
                  <Table.ColumnHeader>접속지 IP</Table.ColumnHeader>
                  <Table.ColumnHeader>정보주체</Table.ColumnHeader>
                  <Table.ColumnHeader>수행업무</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.data.map((log) => (
                  <Table.Row key={log.id}>
                    <Table.Cell>
                      {log.admin?.nameKr ?? `ID ${log.adminId}`}
                    </Table.Cell>
                    <Table.Cell whiteSpace="nowrap">
                      {getString(getTime(new Date(log.accessedAt)))}
                    </Table.Cell>
                    <Table.Cell>{log.ipAddress}</Table.Cell>
                    <Table.Cell>
                      {log.targetUser?.nameKr ??
                        (log.targetUserId === null
                          ? "대상 미기록"
                          : `ID ${log.targetUserId}`)}
                    </Table.Cell>
                    <Table.Cell>
                      {log.method === "GET" ? "조회" : log.method}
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
