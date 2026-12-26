//Shared Custom Hook สำหรับทุก Analytics
//ทั้งสามไฟล์ใช้ Pattern เดียวกัน แต่แยก API และ State ตาม Feature
//เพื่อไม่ให้เขียน Logic ซ้ำ ผมแนะนำให้สร้าง Hook กลางเพิ่มเติมชื่อ useDashboardRequest.ts
//ใช้ Hook นี้กับ Feature อื่นได้ แต่ควรระวังว่า request ต้องเป็น Callback ที่มี reference คงที่ ไม่เช่นนั้น Effect จะทำงานซ้ำ
import { useCallback, useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { AxiosRequestConfig } from "axios";

export default function useDashboardRequest<T>(
  request: (
    client: ReturnType<typeof useAxiosPrivate>,
    config: AxiosRequestConfig
  ) => Promise<T>,
  params?: Record<string, unknown>
) {

  const axiosPrivate = useAxiosPrivate();

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const result = await request(axiosPrivate, {
        params,
        signal,
      });

      setData(result);

    } catch (err: any) {

      if (err.code === "ERR_CANCELED") return;

      setError(
        err.response?.data?.message ??
        "Unable to load dashboard data"
      );

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [axiosPrivate, params, request]);

  useEffect(() => {
    const controller = new AbortController();

    fetchData(controller.signal);

    return () => controller.abort();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refresh: () => fetchData(),
  };
}