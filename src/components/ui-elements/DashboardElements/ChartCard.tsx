//ใช้เป็น Container สำหรับ Chart ทุกประเภท
import type { ReactNode } from "react";

interface Props {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export default function ChartCard({
    title,
    description,
    children,
    className = "",
}: Props) {
    return (
        <section className={`chart-card ${className}`}>

            <div className="chart-header">
                <div>
                    <h3>{title}</h3>

                    {description && (
                        <p>{description}</p>
                    )}
                </div>
            </div>

            <div className="chart-content">
                {children}
            </div>

        </section>
    );
}