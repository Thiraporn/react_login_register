//แบบเรียก API แยกตรง ๆ ก่อน
//โค้ดนี้เป็น Pattern สำหรับต่อยอด แต่ต้องปรับให้ส่ง signal ไปใน Axios config ของทุก API จริงด้วย และควรใช้ useMemo กับ params รวมถึง useCallback สำหรับ request เพื่อลดการ Fetch ซ้ำ นอกจากนี้ไม่ควรใช้ any ในเวอร์ชันสุดท้าย ให้เปลี่ยนเป็น DTO Types ของ Backend
import { useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { dashboardApi } from "@/api/dashboardApi";
import type { AnalyticsParams } from "@/api/dashboardApi";

export default function useCustomerAnalytics(params?: AnalyticsParams) {

  const axiosPrivate = useAxiosPrivate();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const api = dashboardApi(axiosPrivate);

        const results = await Promise.all([
          api.getCustomerOverview(params),
          api.getRepeatCustomers(params),
          api.getCustomerLifetimeValue(params),
          api.getCustomerLocation(params),
          api.getCustomerPareto(params),
        ]);

        setData({
          overview: results[0].data,
          repeatCustomers: results[1].data,
          lifetimeValue: results[2].data,
          locations: results[3].data,
          pareto: results[4].data,
        });

      } catch (err: any) {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message ?? "Customer analytics failed");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();

    return () => controller.abort();

  }, [axiosPrivate, params]);

  return { ...data, loading, error };
}