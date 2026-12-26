//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
//This component is a reusable card that displays key performance indicators (KPIs) such as revenue, orders, average values, and customer metrics. It uses TypeScript for type safety and React for rendering.

import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  UserCheck,
  Wallet,
} from "lucide-react";

// =========================
// TYPES
// =========================

export type StatCardIcon =
  | "revenue"
  | "average"
  | "orders"
  | "customers"
  | "uniqueCustomers"
  | "repeatCustomers"
  | "customerSpending";

export interface StatCardData {
  title: string;
  value: string;
  icon: StatCardIcon;
}

interface Props {
  data: StatCardData;
}

// =========================
// ICON MAP
// =========================

const iconMap = {
  revenue: DollarSign,
  average: ShoppingCart,
  orders: Package,
  customers: Users,

  uniqueCustomers: Users,
  repeatCustomers: UserCheck,
  customerSpending: Wallet,
};

// =========================
// COMPONENT
// =========================

export default function StatCard({ data }: Props) {

  const Icon = iconMap[data.icon] ?? Package;

  return (
    <div className="stat-card">

      <div className="stat-card-header">

        <h3 className="stat-card-title">
          {data.title}
        </h3>

        <div className="stat-card-icon">
          <Icon size={22} />
        </div>

      </div>

      <div className="stat-card-body">

        <h2 className="stat-card-value">
          {data.value}
        </h2>

      </div>

    </div>
  );
}
