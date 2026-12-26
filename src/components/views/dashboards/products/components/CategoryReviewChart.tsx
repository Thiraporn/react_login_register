import AnalyticsChart from "@/components/ui-elements/DashboardElements/AnalyticsChart";

export default function CategoryReviewChart({
    data,
}: {
    data: any[];
}) {
    return (
        <AnalyticsChart
            title="Category Satisfaction"
            description="Average customer review scores by category"
            data={data}
            xKey="category"
            yKey="averageScore"
            type="bar"
            color="#EF4444"
        />
    );
}