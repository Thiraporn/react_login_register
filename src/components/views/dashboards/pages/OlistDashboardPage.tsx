//ไฟล์นี้เป็นตัวควบคุมการเปลี่ยน Tab ทั้งหมด
//ข้อดีของวิธีนี้คือ Sidebar และ Header ไม่ต้อง Render ใหม่เป็นคนละ Layout เมื่อเปลี่ยน Analytics และแต่ละ Feature แยกออกจากกัน
import { useState } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";

import type { DashboardTab } from "@/components/ui-elements/DashboardElements/Sidebar";

import SalesPerformance from "../sales/SalesPerformance";
import CustomerAnalytics from "../customers/CustomerAnalytics";
import DeliveryPerformance from "../delivery/DeliveryPerformance";
import ProductPerformance from "../products/ProductPerformance";

export default function OlistDashboardPage() {

    const [activeTab, setActiveTab] =
        useState<DashboardTab>("sales");

    const renderContent = () => {

        switch (activeTab) {

            case "sales":
                return <SalesPerformance />;

            case "customers":
                return <CustomerAnalytics />;

            case "delivery":
                return <DeliveryPerformance />;

            case "products":
                return <ProductPerformance />;

            default:
                return <SalesPerformance />;
        }
    };

    return (
        <DashboardLayout
            activeTab={activeTab}
            onTabChange={setActiveTab}
        >

            {renderContent()}

        </DashboardLayout>
    );
}