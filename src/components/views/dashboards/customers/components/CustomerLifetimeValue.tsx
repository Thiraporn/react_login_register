import StatCard from "@/components/ui-elements/DashboardElements/StatCard";

export default function CustomerLifetimeValue({ data }: { data: any }) {
    return (
        <StatCard
            data={{
                title: "Customer Lifetime Value",
                value: `R$ ${Number(data?.averageSpending ?? 0).toLocaleString()}`,
                icon: "average",
            }}
        />
    );
}