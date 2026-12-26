//Dashboard Layout และ Navigation
//ทำหน้าที่จัด Sidebar และ Header ส่วนกลาง โดยให้เนื้อหาแต่ละ Tab อยู่ใน children
import type { ReactNode } from "react";

import Header from "@/components/ui-elements/DashboardElements/Header";
import Sidebar from "@/components/ui-elements/DashboardElements/Sidebar";

import type { DashboardTab } from
    "@/components/ui-elements/DashboardElements/Sidebar";

interface Props {
    children: ReactNode;
    activeTab: DashboardTab;
    onTabChange: (tab: DashboardTab) => void;
}

export default function DashboardLayout({
    children,
    activeTab,
    onTabChange,
}: Props) {

    return (
        <div className="dashboard-layout">

            <Sidebar
                activeTab={activeTab}
                onTabChange={onTabChange}
            />

            <main className="dashboard-main">

                <Header />

                <div className="dashboard-content">
                    {children}
                </div>

            </main>

        </div>
    );
}