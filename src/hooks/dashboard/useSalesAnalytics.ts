//เป็นส่วนเชื่อมต่อ Backend โดยใช้ useAxiosPrivate เดิม
//Component → Custom Hook → dashboardApi → axiosPrivate → Backend
//การจัดการ AbortController ควรผูกกับ Effect โดยตรง และส่ง signal ไปถึง API ทุกตัว ไม่ใช่เพียงสร้าง Controller ในฟังก์ชัน ดังนั้นผมแนะนำให้ใช้รูปแบบด้านล่างแทนโค้ด Hook ด้านบน ซึ่งจัดการ Lifecycle ได้ถูกต้องกว่า

import { useCallback, useEffect, useMemo, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { dashboardApi } from "@/api/dashboardApi";
import type { AnalyticsParams } from "@/api/dashboardApi";

export default function useSalesAnalytics(
  params?: AnalyticsParams
) {

  // =========================
  // AXIOS INSTANCE
  // =========================

  const axiosPrivate = useAxiosPrivate();

  //const api = dashboardApi(axiosPrivate);
  //ในเวอร์ชันนี้ api ถูกสร้างใหม่ทุก Render ทำให้ fetchData และ useEffect อาจทำงานซ้ำไม่สิ้นสุดได้ ต้องแก้ด้วย useMemo
  const api = useMemo( () => dashboardApi(axiosPrivate), [axiosPrivate]);

  // =========================
  // STATES
  // =========================

  const [overview, setOverview] = useState<any>(null);

  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([]);

  const [revenueGrowth, setRevenueGrowth] = useState<any[]>([]);

  const [categoryRevenue, setCategoryRevenue] = useState<any[]>([]);

  const [topProducts, setTopProducts] = useState<any[]>([]);

  const [aov, setAov] = useState<any>(null);


  // =========================
  // LOADING & ERROR
  // =========================

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);


  // =========================
  // FETCH SALES ANALYTICS
  // =========================

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {

      try {

        setLoading(true);
        setError(null);

        const config = {
          params,
          signal,
        };

        const [
          overviewRes,
          revenueRes,
          growthRes,
          categoryRes,
          productsRes,
          aovRes,
        ] = await Promise.all([

          api.getSalesOverview(config),

          api.getMonthlyRevenue(config),

          api.getRevenueGrowth(config),

          api.getCategoryRevenue(config),

          api.getTopProducts(config),

          api.getAverageOrderValue(config),

        ]);


        // =========================
        // SET RESPONSE DATA
        // =========================

        setOverview(overviewRes.data);

        setMonthlyRevenue(revenueRes.data);

        setRevenueGrowth(growthRes.data);

        setCategoryRevenue(categoryRes.data);

        setTopProducts(productsRes.data);

        setAov(aovRes.data);


      } catch (err: any) {

        if (
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          err.response?.data?.message ??
          "Unable to load sales analytics"
        );

      } finally {

        if (!signal?.aborted) {
          setLoading(false);
        }

      }

    },
    [api, params]
  );


  // =========================
  // USE EFFECT
  // =========================

  useEffect(() => {

    const controller = new AbortController();

    fetchData(controller.signal);

    return () => {
      controller.abort();
    };

  }, [fetchData]);


  // =========================
  // RETURN
  // =========================

  return {

    overview,

    monthlyRevenue,

    revenueGrowth,

    categoryRevenue,

    topProducts,

    aov,

    loading,

    error,

    refresh: () => fetchData(),

  };

}
 



/*import { useCallback, useEffect, useState } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { dashboardApi } from "@/api/dashboardApi";
import type { AnalyticsParams } from "@/api/dashboardApi";

export default function useSalesAnalytics(params?: AnalyticsParams) {

  const axiosPrivate = useAxiosPrivate();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);

      const api = dashboardApi(axiosPrivate);
      const config = { params, signal };

      const [
        overview,
        revenue,
        growth,
        categories,
        products,
        aov,
      ] = await Promise.all([
        api.getSalesOverview(config),
        api.getMonthlyRevenue(config),
        api.getRevenueGrowth(config),
        api.getCategoryRevenue(config),
        api.getTopProducts(config),
        api.getAverageOrderValue(config),
      ]);

      setData({
        overview: overview.data,
        monthlyRevenue: revenue.data,
        revenueGrowth: growth.data,
        categoryRevenue: categories.data,
        topProducts: products.data,
        aov: aov.data,
      });

    } catch (err: any) {
      if (err.code === "ERR_CANCELED") return;

      setError(
        err.response?.data?.message ??
        "Unable to load sales analytics"
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [axiosPrivate, params]);

  useEffect(() => {
    const controller = new AbortController();

    fetchData(controller.signal);

    return () => controller.abort();
  }, [fetchData]);

  return {
    ...data,
    loading,
    error,
    refresh: () => fetchData(),
  };
}*/