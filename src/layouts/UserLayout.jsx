import { useMemo, useState } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import LogoutModal from "../components/common/LogoutModal";
import "./UserLayout.css";

function UserLayout() {
  const LOGO_TEXT = "LearnLearn"; // ชื่อเว็ป
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    sessionStorage.clear();
    setShowLogoutModal(false);
    navigate("/login", { replace: true });
  };
  const BURST = [
    { x: "-28px", y: "-18px", r: "-15deg" },
    { x: "-10px", y: "22px", r: "10deg" },
    { x: "10px", y: "-22px", r: "-10deg" },
    { x: "28px", y: "18px", r: "15deg" },
  ];
  const [bursting, setBursting] = useState(false);
  const handleLogoClick = (e) => {
    e.preventDefault();
    setBursting(true);
    setTimeout(() => {
      setBursting(false);
      navigate("/home");
    }, 300);
  };
  const burst = useMemo(() => makeBurst(LOGO_TEXT), []);
  function makeBurst(text) {
  const chars = Array.from(text);
  const n = chars.length;
  return chars.map((char, i) => {
    // pos: -1 (ซ้ายสุด) ... 0 (กลาง) ... +1 (ขวาสุด)
    const pos = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const bx = pos * 30 + (Math.random() - 0.5) * 10; // ซ้ายไปซ้าย ขวาไปขวา
    const by = (i % 2 === 0 ? -1 : 1) * (14 + Math.random() * 12); // สลับขึ้น/ลง
    const br = pos * 18 + (Math.random() - 0.5) * 14; // เอียงตามทิศที่พุ่ง
    return {
      char,
      bx: `${Math.round(bx)}px`,
      by: `${Math.round(by)}px`,
      br: `${Math.round(br)}deg`,
    };
  });
}
  return (
    <div className="min-h-screen bg-[#FFF8E6]">
      <header className="border-b border-gray-200 bg-[#4B16A8]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/home" onClick={handleLogoClick} className={`logo ${bursting ? "is-bursting" : ""}`} aria-label="LOGO_TEXT">
            {burst.map((b, i) => (
              <span
                key={i}
                className="logo-char"
                aria-hidden="true"
                style={{ "--bx": b.bx, "--by": b.by, "--br": b.br }}
              >
                {b.char === " " ? "\u00A0" : b.char}
               
              </span>
            ))}
          </Link>
          <nav className="flex items-center gap-4 text-[clamp(16px,1.6vw,24px)] font-medium leading-none text-[#FFE34D] sm:gap-8">
            <Link to="/home" className="hover:text-indigo-600">
              Home
            </Link>

            <Link to="/contact" className="hover:text-indigo-600">
              Contact Us
            </Link>

            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              className="rounded-lg px-3 py-2 text-[length:inherit] text-red-500 hover:bg-red-50"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
      {showLogoutModal && (
        <LogoutModal
          onClose={() => setShowLogoutModal(false)}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
}

export default UserLayout;
