import RevenueChart from "@/components/ui-elements/DashboardElements/RevenueChart";

import type { MonthlyRevenue } from "@/types/dashboard";

interface Props {
    data: MonthlyRevenue[];
}

export default function MonthlyRevenueChart({ data }: Props) {
    return <RevenueChart data={data} />;
}