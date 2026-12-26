import StatCard from "@/components/ui-elements/DashboardElements/StatCard";

export default function CustomerKPI({ data }: { data: any }) {

    return (
        <>
            <StatCard
                data={{
                    title: "Unique Customers",
                    value: Number(data?.uniqueCustomers ?? 0).toLocaleString(),
                    icon: "uniqueCustomers",
                }}
            />

            <StatCard
                data={{
                    title: "Repeat Customers",
                    value: Number(data?.repeatCustomers ?? 0).toLocaleString(),
                    icon: "repeatCustomers",
                }}
            />

            <StatCard
                data={{
                    title: "Average Customer Spending",
                    value: `R$ ${Number(data?.averageSpending ?? 0).toLocaleString()}`,
                    icon: "customerSpending",
                }}
            />
        </>
    );
}