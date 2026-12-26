import useProductAnalytics from "@/hooks/dashboard/useProductAnalytics";

import {
    Loading,
    PageHeader,
} from "@/components/ui-elements/DashboardElements";

import SellerRevenueChart from "./components/SellerRevenueChart";
import SellerReviewChart from "./components/SellerReviewChart";
import CategoryReviewChart from "./components/CategoryReviewChart";
import CategoryPriceChart from "./components/CategoryPriceChart";
import ShippingReviewChart from "./components/ShippingReviewChart";

export default function ProductPerformance() {

    const {
        sellerRevenue,
        sellerReviews,
        categoryReviews,
        categoryPrice,
        shippingReview,
        loading,
        error,
    } = useProductAnalytics();

    if (loading) return <Loading />;

    if (error) return <div className="error-state">{error}</div>;

    return (
        <div className="analytics-page">

            <PageHeader
                title="Product & Seller Performance"
                description="Analyze seller revenue, product pricing and customer satisfaction"
            />

            <div className="chart-grid">
                <SellerRevenueChart data={sellerRevenue ?? []} />
                <SellerReviewChart data={sellerReviews ?? []} />
            </div>

            <div className="chart-grid">
                <CategoryReviewChart data={categoryReviews ?? []} />
                <CategoryPriceChart data={categoryPrice ?? []} />
            </div>

            <ShippingReviewChart data={shippingReview ?? []} />

        </div>
    );
}
//Analytics: Pareto Analysis ควรใช้ข้อมูลที่เรียงลำดับลูกค้าตาม Revenue จากมากไปน้อยและคำนวณ Cumulative Revenue Percentage ส่วน Scatter Chart ต้องรับค่าตัวเลขสองแกน ไม่ใช่ค่าที่แปลงเป็น String และ Top 10 Products ต้องกำหนดให้ Backend ส่งจำนวน Order ตามนิยามที่ต้องการ ไม่ใช่จำนวน Order Items โดยอัตโนมัติ