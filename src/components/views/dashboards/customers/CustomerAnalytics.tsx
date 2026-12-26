//ทั้ง 5 Components จะใช้โครงสร้างเดียวกับ Sales แต่เปลี่ยน Metric และ Data Visualization

import useCustomerAnalytics from "@/hooks/dashboard/useCustomerAnalytics";

import {
    Loading,
    PageHeader,
} from "@/components/ui-elements/DashboardElements";

import CustomerKPI from "./components/CustomerKPI";
import RepeatCustomerChart from "./components/RepeatCustomerChart";
import CustomerLifetimeValue from "./components/CustomerLifetimeValue";
import CustomerLocationChart from "./components/CustomerLocationChart";
import ParetoChart from "./components/ParetoChart";

export default function CustomerAnalytics() {

    const {
        overview,
        repeatCustomers,
        lifetimeValue,
        locations,
        pareto,
        loading,
        error,
    } = useCustomerAnalytics();

    if (loading) return <Loading />;

    if (error) return <div className="error-state">{error}</div>;

    return (
        <div className="analytics-page">

            {/* PAGE HEADER */}
            <PageHeader
                title="Customer Analytics"
                description="Understand customer behavior and spending"
            />

            {/* KPI SECTION */}
            <div className="stat-grid">

                <CustomerKPI data={overview} />

                <CustomerLifetimeValue data={lifetimeValue} />

            </div>

            {/* CUSTOMER CHARTS */}
            <div className="chart-grid">

                <RepeatCustomerChart
                    data={repeatCustomers ?? []}
                />

                <CustomerLocationChart
                    data={locations ?? []}
                />

            </div>

            {/* PARETO ANALYSIS */}
            <ParetoChart
                data={pareto ?? []}
            />

        </div>
    );
}
