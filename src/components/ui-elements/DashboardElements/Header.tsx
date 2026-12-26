//Shared UI Components ทุก Analytics จะใช้ Component กลางร่วมกัน ไม่ควรเขียน Chart และ KPI ใหม่ซ้ำทุกหน้า
//Search และ Notification ในเวอร์ชันนี้เป็น UI ก่อน ยังไม่ได้ผูก Backend
import { Search, Bell, UserCircle } from "lucide-react";

interface Props {
  title?: string;
}

export default function Header({
  title = "Dashboard Overview",
}: Props) {

  return (
    <header className="header">

      <div>
        <h2>{title}</h2>

        <p>
          Monitor your e-commerce business performance
        </p>
      </div>

      {/* <div className="header-actions">

        <div className="search-box">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search..."
            aria-label="Search"
          />
        </div>

        <button
          type="button"
          className="icon-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <UserCircle size={30} />

      </div>*/}

    </header>
  );
}