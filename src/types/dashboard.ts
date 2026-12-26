//สร้าง Type กลางสำหรับ Components ที่ใช้ร่วมกัน
//หมายเหตุ: Types เหล่านี้เป็น Frontend View Models ไม่ใช่การยืนยันว่า Backend ส่ง Field เหล่านี้มาแล้ว หาก DTO จริงใช้ชื่ออื่น ให้แปลงใน API Adapter หรือ Data Mapper
// This file defines TypeScript types for the dashboard components. These types are used to ensure type safety and consistency across the application when working with dashboard-related data.

export interface KPIData {
  title: string;
  value: string | number;
  trend?: number;
  description?: string;
  icon: "revenue" | "orders" | "average" | "customers";
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface RevenueGrowth {
    year: number;
    month: number;
    currentTotalRevenue: number;
    prevMonthRevenue: number;
    momGrowth: number;
}

export interface CategoryRevenue {
    productCategoryNameEnglish: string;
    totalRevenue: number;
    rankTotalRevenue: number;
}

 

export interface TopProduct {
    productId: string;
    productCategoryNameEnglish: string;
    countOrder: number;
    rankCountOrderId: number;
}

export interface CustomerLocation {
  city: string;
  customerCount: number;
}

export interface ParetoData {
  customerGroup: string;
  revenue: number;
  cumulativePercentage: number;
}

export interface DeliveryTime {
  month: string;
  averageDays: number;
}

export interface SellerDelivery {
  sellerId: string;
  sellerName: string;
  averageDays: number;
}

export interface FreightCost {
  month: string;
  averageFreight: number;
}

export interface SellerRevenue {
  sellerId: string;
  sellerName: string;
  revenue: number;
}

export interface ReviewScore {
  name: string;
  averageScore: number;
}

export interface CategoryPrice {
  category: string;
  averagePrice: number;
}

export interface ShippingReview {
  freightValue: number;
  reviewScore: number;
}

export interface DashboardFilters {
  startDate: string;
  endDate: string;
  year: number;
  category: string;
}
