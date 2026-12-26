//โค้ดนี้เป็น Pattern สำหรับต่อยอด แต่ต้องปรับให้ส่ง signal ไปใน Axios config ของทุก API จริงด้วย และควรใช้ useMemo กับ params รวมถึง useCallback สำหรับ request เพื่อลดการ Fetch ซ้ำ นอกจากนี้ไม่ควรใช้ any ในเวอร์ชันสุดท้าย ให้เปลี่ยนเป็น DTO Types ของ Backend
import { useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { dashboardApi } from "@/api/dashboardApi";
import type { AnalyticsParams } from "@/api/dashboardApi";

export default function useProductAnalytics(params?: AnalyticsParams) {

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
          api.getSellerRevenue(params),
          api.getSellerReviews(params),
          api.getCategoryReviews(params),
          api.getCategoryPrice(params),
          api.getShippingReview(params),
        ]);

        setData({
          sellerRevenue: results[0].data,
          sellerReviews: results[1].data,
          categoryReviews: results[2].data,
          categoryPrice: results[3].data,
          shippingReview: results[4].data,
        });

      } catch (err: any) {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message ?? "Product analytics failed");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();

    return () => controller.abort();

  }, [axiosPrivate, params]);

  return { ...data, loading, error };
}