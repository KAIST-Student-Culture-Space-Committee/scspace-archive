"use client";

import { useEffect } from "react";
import { useAuth } from "@scspace-client/Hooks/auth";

const EXPIRY_GRACE_MS = 1000;

export default function SessionExpiryHandler() {
    const { isLogined, expiresAt, refetch } = useAuth();

    useEffect(() => {
        if (!isLogined || !expiresAt) return;

        const delay = Math.max(expiresAt - Date.now() + EXPIRY_GRACE_MS, 0);
        const timer = setTimeout(async () => {
            const { data, isError } = await refetch();
            if (isError || data?.isLogined) return;

            sessionStorage.setItem("loginRedirect", window.location.pathname + window.location.search);
            alert("세션이 만료되었습니다. 다시 로그인해주세요.");
            window.location.href = "/login";
        }, delay);

        return () => clearTimeout(timer);
    }, [isLogined, expiresAt, refetch]);

    return null;
}
