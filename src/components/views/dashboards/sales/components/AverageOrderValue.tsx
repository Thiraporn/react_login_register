import StatCard from "@/components/ui-elements/DashboardElements/StatCard";

export default function AverageOrderValue({
    data,
}: {
    data: any;
}) {
    return (
        <StatCard
            data={{
                title: "Average Order Value",
                value: `R$ ${Number(data?.averageOrderValue ?? 0).toLocaleString()}`,
                icon: "average",
            }}
        />
    );
}