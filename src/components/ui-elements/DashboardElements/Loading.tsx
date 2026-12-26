//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
interface Props {
    message?: string;
}

export default function Loading({
    message = "Loading analytics...",
}: Props) {
    return (
        <div className="dashboard-loading">

            <div className="loading-spinner" />

            <p>{message}</p>

        </div>
    );
}