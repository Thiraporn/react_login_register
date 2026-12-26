import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function SellerRevenueChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Top Sellers by Revenue"
            description="Seller revenue ranking"
            data={data}
            xKey="sellerName"
            yKey="revenue"
            type="bar"
        />
    );
}