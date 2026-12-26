//Component ตาม Analytics แต่ใช้ Chart Component กลางเพิ่มอีกหนึ่งตัว เพื่อไม่ต้องเขียน Recharts ซ้ำ 20 ครั้ง

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    ScatterChart,
    Scatter,
    ReferenceLine
} from "recharts";

import ChartCard from "./ChartCard";

export type AnalyticsChartType =
    | "bar"
    | "line"
    | "pie"
    | "scatter";

export type AnalyticsValueFormat =
    | "number"
    | "currency"
    | "percent";

interface Props {
    title: string;
    description?: string;
    data: any[];
    xKey: string;
    yKey: string;
    type?: AnalyticsChartType;
    color?: string;
    valueFormat?: AnalyticsValueFormat;
    yDomain?: [number, number];
}

const COLORS = [
    "#B0DB9C", // Pastel Green
    "#C5E1A5", // Light Lime
    "#A8DADC", // Pastel Cyan
    "#BDB2FF", // Pastel Purple
    "#FFD6A5", // Pastel Orange
    "#FFADAD", // Pastel Pink
    "#A0C4FF", // Pastel Blue
    "#D8E2DC", // Pastel Gray Green
    "#E2C2F9", // Pastel Lavender
    "#F1C0E8", // Pastel Rose
];

export default function AnalyticsChart({
    title,
    description,
    data,
    xKey,
    yKey,
    type = "bar",
    color = "#5A9B45",
    valueFormat = "number",
    yDomain = ["auto", "auto"],
}: Props) {

    const formatValue = (value: number) => {
        const number = Number(value);

        if (valueFormat === "currency") {
            return `R$ ${number.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`;
        }

        if (valueFormat === "percent") {
            return `${number.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}%`;
        }

        return number.toLocaleString("en-US");
    };


    const tooltip = (
        <Tooltip
            formatter={(value) => [
                formatValue(Number(value)),
                title,
            ]}
        />
    );

    return (
        <ChartCard title={title} description={description}>

            <ResponsiveContainer width="100%" height={300}>

                {type === "pie" ? (

                    <PieChart>
                        <Pie
                            data={data}
                            dataKey={yKey}
                            nameKey={xKey}
                            outerRadius={100}
                            label={({ value }) =>
                                formatValue(Number(value))
                            }
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>

                        {tooltip}
                    </PieChart>

                ) : type === "line" ? (

                    <LineChart data={data}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis dataKey={xKey} />

                        <YAxis tickFormatter={formatValue} />

                        {tooltip}

                        <Line
                            type="monotone"
                            dataKey={yKey}
                            stroke={color}
                            strokeWidth={3}
                            dot={{ r: 4 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>

                ) : type === "scatter" ? (

                    <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                            dataKey={xKey}
                            type="number"
                            name={xKey}
                        />

                        <YAxis
                            dataKey={yKey}
                            type="number"
                            name={yKey}
                            tickFormatter={formatValue}
                        />

                        {tooltip}

                        <Scatter data={data} fill={color} />
                    </ScatterChart>

                ) : (

                    // <BarChart data={data}>
                    //     <CartesianGrid
                    //         strokeDasharray="3 3"
                    //         vertical={false}
                    //     />

                    //     <XAxis dataKey={xKey} />

                    //     <YAxis tickFormatter={formatValue} />

                    //     {tooltip}

                    //     <Bar
                    //         dataKey={yKey}
                    //         fill={color}
                    //         radius={[5, 5, 0, 0]}
                    //     />
                    // </BarChart>
                    <BarChart data={data}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis dataKey={xKey} />

                        <YAxis
                            domain={yDomain}
                            allowDataOverflow
                            tickFormatter={formatValue}
                        />

                        <ReferenceLine
                            y={0}
                            stroke="#64748B"
                            strokeWidth={1}
                        />

                        {tooltip}

                        <Bar
                            dataKey={yKey}
                            radius={[5, 5, 0, 0]}
                        >
                            {data.map((item, index) => (
                                <Cell
                                    key={index}
                                    fill={
                                        Number(item[yKey]) < 0
                                            ? "#E57373"
                                            : color
                                    }
                                />
                            ))}
                        </Bar>
                    </BarChart>

                )}

            </ResponsiveContainer>

        </ChartCard>
    );
}
