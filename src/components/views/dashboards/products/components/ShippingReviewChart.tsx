import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function ShippingReviewChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Shipping Cost vs Review Score"
            description="Relationship between freight value and review scores"
            data={data}
            xKey="freightValue"
            yKey="reviewScore"
            type="scatter"
            color="#8B5CF6"
        />
    );
}