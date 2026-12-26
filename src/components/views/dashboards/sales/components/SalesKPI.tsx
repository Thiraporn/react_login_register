
import StatCard from "@/components/ui-elements/DashboardElements/StatCard";
import type { StatCardData } from "@/components/ui-elements/DashboardElements/StatCard";

// =========================
// TYPES
// =========================

interface AOV {
    totalRevenue: number;
    totalOrders: number;
    aov: number;
}

interface MonthlyGrowth {
    year: number;
    month: number;
    currentTotalRevenue: number;
    prevMonthRevenue: number;
    momGrowth: number;
}

interface Props {
    aov: AOV[];
    momGrowth: MonthlyGrowth[];
}

// =========================
// FORMATTERS
// =========================

const formatNumber = (value: number) =>
    Number(value ?? 0).toLocaleString("en-US", {
        maximumFractionDigits: 2,
    });

const formatCurrency = (value: number) =>
    `R$ ${formatNumber(value)}`;

// =========================
// COMPONENT
// =========================

export default function SalesKPI({
    aov,
    momGrowth,
}: Props) {

    // Overall KPI
    const total = aov?.[0];

    // Sort monthly data to find latest available sample month
    const latest = [...(momGrowth ?? [])].sort(
        (a, b) =>
            (b.year * 100 + b.month) -
            (a.year * 100 + a.month)
    )[0];

    // =========================
    // KPI CARDS
    // =========================

    const cards: StatCardData[] = [
        {
            title: "Total Revenue",
            value: formatCurrency(total?.totalRevenue ?? 0),
            icon: "revenue",
        },
        {
            title: "Total Orders",
            value: formatNumber(total?.totalOrders ?? 0),
            icon: "average",
        },
        {
            title: "Average Order Value",
            value: formatCurrency(total?.aov ?? 0),
            icon: "orders",
        },
    ];

    return (
        <section className="chart-card">

            {/* =========================
                OVERALL KPI
            ========================= */}

            <div className="chart-header">
                <div>
                    <h3>Overall KPI</h3>
                    <p>Summary of overall sales performance</p>
                </div>
            </div>

            <div className="stat-grid">

                {cards.map((item) => (
                    <StatCard
                        key={item.title}
                        data={item}
                    />
                ))}

            </div>

            <hr />

            {/* =========================
                MONTHLY ANALYTICS
            ========================= */}

            <div className="chart-header">
                <div>
                    <h3>Monthly Analytics</h3>
                    <p>Revenue growth compared with previous month</p>
                </div>
            </div>

            {latest ? (
                <div className="monthly-growth">

                    <div className="monthly-growth-header">
                        <div>
                            <h4>Revenue Growth</h4>

                            <p>
                                {latest.year} / {String(latest.month).padStart(2, "0")}
                            </p>
                        </div>

                        <span
                            className={
                                latest.momGrowth >= 0
                                    ? "growth-positive"
                                    : "growth-negative"
                            }
                        >
                            {latest.momGrowth > 0 ? "+" : ""}
                            {formatNumber(latest.momGrowth)}% MoM
                        </span>
                    </div>

                    <div className="monthly-growth-grid">

                        <div>
                            <span>Current Revenue</span>
                            <h4>
                                {formatCurrency(latest.currentTotalRevenue)}
                            </h4>
                        </div>

                        <div>
                            <span>Previous Month Revenue</span>
                            <h4>
                                {formatCurrency(latest.prevMonthRevenue)}
                            </h4>
                        </div>

                        <div>
                            <span>MoM Growth</span>
                            <h4>
                                {formatNumber(latest.momGrowth)}%
                            </h4>
                        </div>

                    </div>

                </div>
            ) : (
                <p>No monthly analytics available.</p>
            )}

        </section>
    );
}
