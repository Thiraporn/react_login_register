import StatCard from "@/components/ui-elements/DashboardElements/StatCard";

export default function DeliveryKPI({
    data,
}: {
    data: any;
}) {

    const cards = [
        {
            title: "Average Delivery Time",
            value: `${data?.averageDeliveryDays ?? 0} Days`,
            icon: "average" as const,
        },
        {
            title: "Late Delivery",
            value: `${data?.lateDeliveryPercentage ?? 0}%`,
            icon: "orders" as const,
        },
        {
            title: "Average Freight Cost",
            value: `R$ ${Number(data?.averageFreight ?? 0).toLocaleString()}`,
            icon: "revenue" as const,
        },
    ];

    return (
        <div className="stat-grid">
            {cards.map((item) => (
                <StatCard key={item.title} data={item} />
            ))}
        </div>
    );
}