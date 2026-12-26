//calling dashboard api endpoints
// This file contains functions to interact with the dashboard API endpoints.
// Each function corresponds to a specific endpoint and returns the response from the API.
// The functions are designed to be used with an Axios instance, allowing for easy integration with the rest of the application.
//จุดสำคัญคือรับ axiosPrivate เข้ามาเป็น Parameter เพื่อให้ทุก Request ใช้ Authentication Instance เดิม
//เมื่อได้ Endpoint จริงมาแล้ว ให้แก้เฉพาะไฟล์นี้ ไม่ต้องแก้ Component ทั้งหมด
//--------------------------------

// มี Axios 2 ส่วน และ Backend แยกเป็น 2 Service อยู่แล้ว
//BASE_URL	localhost:3500	API หลัก / Authentication
//DASHBOARD_API_URL	localhost:9091	Dashboard Microservice

//ไม่ควรเปลี่ยน BASE_URL เพราะอาจกระทบ Login, Register และระบบเดิม
//สิ่งที่เราต้องทำคือ ให้ Dashboard เรียก 9091 แต่ยังใช้ axiosPrivate ตัวเดิมเพื่อรักษากลไก Authentication ที่มีอยู่
//ใช้ Axios Instance เดิม แต่ Override baseURL เฉพาะ Request ของ Dashboard ข้อดีคือไม่ต้องสร้าง Axios Instance ใหม่ และไม่ต้องย้ายระบบ JWT เดิม
import type { AxiosInstance, AxiosResponse } from "axios";
import axios from "axios";
import { API_CONFIG } from "./axios";

// =========================
// TYPES
// =========================

export interface AnalyticsParams {
  startDate?: string;
  endDate?: string;
  year?: number;
  category?: string;
  status?: string;
}

export interface DashboardRequestOptions {
  params?: AnalyticsParams;
  signal?: AbortSignal;
}
// =========================
// TYPES
// =========================

 
export interface DashboardApiResult<T = unknown> {
  success: boolean;
  data: T | null;
  message: string | null;
}
 

// =========================
// DASHBOARD API  - เพิ่มฟังก์ชันกลาง get()
// =========================

export const dashboardApi = (client: AxiosInstance) => {

  // ใช้ Axios Instance เดิม
  // แต่เปลี่ยน baseURL เป็น Dashboard Service

  /*const get = (endpoint: string, options?: DashboardRequestOptions) => {
    return client.get(endpoint, {//กำหนด Dashboard URL จาก API_CONFIG.dashboardBaseURL
      baseURL: API_CONFIG.dashboardBaseURL,
      timeout: API_CONFIG.timeout,
      params: options?.params,
      signal: options?.signal,
    });
  };*/
  //- รองรับ AbortSignal สำหรับยกเลิก Request
  //- ทุก Feature ใช้รูปแบบการเรียก API เดียวกัน


/*const get = (endpoint: string, options?: DashboardRequestOptions) => {

    const url = `${API_CONFIG.dashboardBaseURL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

    console.log("DASHBOARD REQUEST:", {
      url,
      endpoint,
      baseURL: API_CONFIG.dashboardBaseURL,
    });

    return client.get(endpoint, {
      baseURL: API_CONFIG.dashboardBaseURL,
      timeout: API_CONFIG.timeout,
      params: options?.params,
      signal: options?.signal,
    });
  };*/
   // =========================
  // COMMON REQUEST
  // =========================

  const get = async <T = unknown>(
    endpoint: string,
    options?: DashboardRequestOptions
  ): Promise<DashboardApiResult<T>> => {

    try {
      const response: AxiosResponse<T> = await client.get(endpoint, {
        baseURL: API_CONFIG.dashboardBaseURL,
        timeout: API_CONFIG.timeout,
        params: options?.params,
        signal: options?.signal,
      });

      return {
        success: true,
        data: response.data,
        message: null,
      };

    } catch (error: unknown) {

      // Request cancelled
      if (
        axios.isCancel(error) ||
        (axios.isAxiosError(error) && error.code === "ERR_CANCELED")
      ) {
        return {
          success: false,
          data: null,
          message: "Request cancelled",
        };
      }

      // Axios error
      if (axios.isAxiosError(error)) {

        const status = error.response?.status;

        let message = "Unable to load dashboard data";

        if (status === 400) {
          message = "Invalid request";
        } else if (status === 401) {
          message = "Unauthorized";
        } else if (status === 403) {
          message = "Access denied";
        } else if (status === 404) {
          message = "Endpoint not found";
        } else if (status === 500) {
          message = "Server error";
        } else if (error.code === "ECONNABORTED") {
          message = "Request timeout";
        } else if (!error.response) {
          message = "Unable to connect to server";
        }

        return {
          success: false,
          data: null,
          message,
        };
      }

      return {
        success: false,
        data: null,
        message: "Unexpected error",
      };
    }
  };


  return {

    // =========================
    // SALES PERFORMANCE
    // =========================
   
    getSalesOverview: (options?: DashboardRequestOptions) =>
      get("/api/revenue/monthly-summary", options),//*** */

    getMonthlyRevenue: (options?: DashboardRequestOptions) =>
      get("/api/revenue/monthly-summary", options),

    getRevenueGrowth: (options?: DashboardRequestOptions) =>
      get("/api/revenue/monthly", options),

    getCategoryRevenue: (options?: DashboardRequestOptions) =>
      get("/api/revenue/highest-revenue-category", options),

    getTopProducts: (options?: DashboardRequestOptions) =>
      get("api/revenue/Top10BestSellingProducts", options),

    getAverageOrderValue: (options?: DashboardRequestOptions) =>
      get("/api/revenue/aov", options),

    // =========================
    // CUSTOMER ANALYTICS
    // =========================

    getCustomerOverview: (options?: DashboardRequestOptions) =>
      get("/api/customer/made_purchases_customers", options),//*** */

    getRepeatCustomers: (options?: DashboardRequestOptions) =>
      get("/api/customer/repeat_customer", options),

    getCustomerLifetimeValue: (options?: DashboardRequestOptions) =>
      get("/api/customer/CLV", options),

    getCustomerLocation: (options?: DashboardRequestOptions) =>
      get("/api/customer/highest_ranking_customer_city", options),

    getCustomerPareto: (options?: DashboardRequestOptions) =>
      get("/api/customer/customers_contribute", options),

    // =========================
    // DELIVERY PERFORMANCE
    // =========================

    getDeliveryOverview: (options?: DashboardRequestOptions) =>
      get("/api/delivery/average_delivery", options),//*** */

    getDeliveryTime: (options?: DashboardRequestOptions) =>
      get("/api/delivery/average_delivery", options),

    getLateDelivery: (options?: DashboardRequestOptions) =>
      get("/api/delivery/estimated_delivery_percentage", options),

    getSellerDelivery: (options?: DashboardRequestOptions) =>
      get("/api/delivery/seller_delivery", options),

    getDeliveryRegion: (options?: DashboardRequestOptions) =>
      get("/api/delivery/customer_region_delivered", options),

    getFreightCost: (options?: DashboardRequestOptions) =>
      get("/api/delivery/total_freight_perOrder", options),

    // =========================
    // PRODUCT & SELLER
    // =========================

    getSellerRevenue: (options?: DashboardRequestOptions) =>
      get("/api/seller/sellers_revenue", options),

    getSellerReviews: (options?: DashboardRequestOptions) =>
      get("/api/seller/highest_review_scores", options),

    getCategoryReviews: (options?: DashboardRequestOptions) =>
      get("/api/seller/lowest_satisfaction_categories", options),

    getCategoryPrice: (options?: DashboardRequestOptions) =>
      get("/api/seller/correlation", options),

    getShippingReview: (options?: DashboardRequestOptions) =>
      get("/api/seller/average_shipping_cost_by_review_score", options),

  };
};

