import useDeliveryAnalytics from "@/hooks/dashboard/useDeliveryAnalytics";

import {
    Loading,
    PageHeader,
} from "@/components/ui-elements/DashboardElements";

import DeliveryKPI from "./components/DeliveryKPI";
import DeliveryTimeChart from "./components/DeliveryTimeChart";
import LateDeliveryChart from "./components/LateDeliveryChart";
import SellerDeliveryChart from "./components/SellerDeliveryChart";
import DeliveryRegionChart from "./components/DeliveryRegionChart";
import FreightCostChart from "./components/FreightCostChart";

export default function DeliveryPerformance() {

    const {
        overview,
        deliveryTime,
        lateDelivery,
        sellers,
        regions,
        freightCost,
        loading,
        error,
    } = useDeliveryAnalytics();

    if (loading) return <Loading />;

    if (error) return <div className="error-state">{error}</div>;

    return (
        <div className="analytics-page">

            <PageHeader
                title="Delivery Performance"
                description="Monitor shipping and delivery efficiency"
            />

            <DeliveryKPI data={overview} />

            <div className="chart-grid">
                <DeliveryTimeChart data={deliveryTime ?? []} />
                <LateDeliveryChart data={lateDelivery ?? []} />
            </div>

            <SellerDeliveryChart data={sellers ?? []} />

            <div className="chart-grid">
                <DeliveryRegionChart data={regions ?? []} />
                <FreightCostChart data={freightCost ?? []} />
            </div>

        </div>
    );
}