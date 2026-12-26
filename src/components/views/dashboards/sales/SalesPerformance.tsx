//ใช้ Chart Component กลางเพิ่มอีกหนึ่งตัว เพื่อไม่ต้องเขียน Recharts ซ้ำ 20 ครั้ง
import useSalesAnalytics from "@/hooks/dashboard/useSalesAnalytics";

import {
    Loading,
    PageHeader,
} from "@/components/ui-elements/DashboardElements";

import SalesKPI from "./components/SalesKPI";
import MonthlyRevenueChart from "./components/MonthlyRevenueChart";
import RevenueGrowthChart from "./components/RevenueGrowthChart";
import CategoryRevenueChart from "./components/CategoryRevenueChart";
import TopProductsTable from "./components/TopProductsTable";

export default function SalesPerformance() {

    const {
        overview,
        monthlyRevenue,
        revenueGrowth,
        categoryRevenue,
        topProducts,
        aov,
        loading,
        error,
    } = useSalesAnalytics();

    if (loading) return <Loading />;

    if (error) {
        return <div className="error-state">{error}</div>;
    }

    return (
        <div className="analytics-page">

            <PageHeader
                title="Sales Performance"
                description="Analyze revenue, growth and product sales"
            />

            <SalesKPI data={overview} aov={aov} />

            <MonthlyRevenueChart data={monthlyRevenue ?? []} />

            <div className="chart-grid">

                <RevenueGrowthChart data={revenueGrowth ?? []} />

                <CategoryRevenueChart data={categoryRevenue ?? []} />

            </div>

            <TopProductsTable data={topProducts ?? []} />

        </div>
    );
}