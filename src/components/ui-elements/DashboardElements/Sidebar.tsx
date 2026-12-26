//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Truck,
  Package,
  Menu,
} from "lucide-react";

export type DashboardTab =
  | "sales"
  | "customers"
  | "delivery"
  | "products";

interface Props {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

const menuItems = [
  {
    id: "sales" as const,
    label: "Sales Performance",
    icon: ShoppingCart,
  },
  {
    id: "customers" as const,
    label: "Customer Analytics",
    icon: Users,
  },
  {
    id: "delivery" as const,
    label: "Delivery Performance",
    icon: Truck,
  },
  {
    id: "products" as const,
    label: "Product & Seller",
    icon: Package,
  },
];

export default function Sidebar({
  activeTab,
  onTabChange,
}: Props) {

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="brand-icon">
          <LayoutDashboard size={23} />
        </div>

        <span>Olist Analytics</span>

      </div>

      <div className="sidebar-section">
        ANALYTICS MENU
      </div>

      <nav className="sidebar-nav">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`sidebar-item ${activeTab === item.id ? "active" : ""
                }`}
              aria-current={
                activeTab === item.id ? "page" : undefined
              }
            >

              <Icon size={19} />

              <span>{item.label}</span>

            </button>
          );
        })}

      </nav>

      <div className="sidebar-footer">
        E-Commerce Analytics
        <small>Portfolio Project</small>
      </div>

    </aside>
  );
}