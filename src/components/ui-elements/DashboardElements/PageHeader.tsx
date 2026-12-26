//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
interface Props {
    title: string;
    description?: string;
}

export default function PageHeader({
    title,
    description,
}: Props) {
    return (
        <div className="page-header">

            <div>
                <h1>{title}</h1>

                {description && (
                    <p>{description}</p>
                )}
            </div>

        </div>
    );
}