import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function SellerReviewChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Seller Review Scores"
            description="Average review scores by seller"
            data={data}
            xKey="sellerName"
            yKey="averageScore"
            type="bar"
            color="#F59E0B"
        />
    );
}