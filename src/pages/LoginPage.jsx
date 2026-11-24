import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";

function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const MAX_FAILED_LOGIN = 3;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const q = query(
        collection(db, "users"),
        where("email", "==", email.trim().toLowerCase()),
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setError("Email or password is incorrect.");
        return;
      }

      const userDoc = snapshot.docs[0];

      const user = {
        id: userDoc.id,
        ...userDoc.data(),
      };

      if (
        user.status !== "active" ||
        user.isLocked ||
        Number(user.failedLoginCount ?? 0) >= MAX_FAILED_LOGIN
      ) {
        // ซิงก์สถานะล็อก หากจำนวนครั้งผิดถึงเกณฑ์
        if (Number(user.failedLoginCount ?? 0) >= MAX_FAILED_LOGIN) {
          await lockAccount(user.id);
        }

        setError("This account is locked. Please contact admin.");
        return;
      }

      // รหัสชั่วคราว
      if (
        user.mustChangePassword &&
        user.tempPassword &&
        password === user.tempPassword
      ) {
        await updateDoc(doc(db, "users", user.id), {
          failedLoginCount: 0,
          lastLoginAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });

        localStorage.setItem(
          "currentUser",
          JSON.stringify({
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name ?? user.username ?? "",
          }),
        );

        navigate("/change-password", {
          state: {
            userId: user.id,
            role: user.role,
          },
        });

        return;
      }

      // รหัสปกติ
      if (
        !user.mustChangePassword &&
        user.password &&
        password === user.password
      ) {
        await updateDoc(doc(db, "users", user.id), {
          failedLoginCount: 0,
          lastLoginAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });

        localStorage.setItem(
          "currentUser",
          JSON.stringify({
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name ?? user.username ?? "",
          }),
        );

        goToHomeByRole(user);
        return;
      }

      await increaseFailedLogin(user);
    } catch (err) {
      console.error("Login error:", err);
      setError("Cannot login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const goToHomeByRole = (user) => {
    const role = String(user.role ?? "")
      .trim()
      .toLowerCase();

    if (role === "admin") {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    if (role === "teacher") {
      navigate("/home", { replace: true });
      return;
    }

    navigate("/home", { replace: true });
  };
  const lockAccount = async (userId) => {
    await updateDoc(doc(db, "users", userId), {
      isLocked: true,
      failedLoginCount: MAX_FAILED_LOGIN,
      status: "inactive",
    });
  };

  const increaseFailedLogin = async (user) => {
    const currentFailed = Number(user.failedLoginCount ?? 0);
    const nextFailed = currentFailed + 1;

    if (nextFailed >= MAX_FAILED_LOGIN) {
      await lockAccount(user.id);

      setError("Your account has been locked. Please contact admin.");

      return;
    }

    await updateDoc(doc(db, "users", user.id), {
      failedLoginCount: increment(1),
    });

    setError(
      `Email or password is incorrect. Attempt ${nextFailed}/${MAX_FAILED_LOGIN}`,
    );
  };
  return (
    <div className="min-h-screen bg-[#f4f8f3] p-4 sm:p-8">
      <div className="mx-auto grid min-h-[720px] max-w-7xl grid-cols-1 overflow-hidden rounded-3xl border border-transparent bg-white shadow-[0_10px_40px_-12px_rgba(31,143,22,0.25)] transition-all duration-300 hover:border-[#3ed532] hover:shadow-[0_0_0_1px_#3ed532,0_0_36px_6px_rgba(62,213,50,0.45)] lg:grid-cols-2">
        <div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-[#eafbe8] to-[#d4f5cf] p-10 lg:flex">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#3ed532]/20" />
          <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#3ed532]/15" />
          <img
            src="/login.png"
            alt="Login illustration"
            className="relative w-full max-w-xl"
          />
        </div>

        {/* ฝั่งฟอร์ม */}
        <div className="flex items-center justify-center p-8 sm:p-10">
          <form onSubmit={handleLogin} className="w-full max-w-sm">
            <div className="mb-12 text-center">
              <h1 className="text-6xl font-light tracking-wide text-[#0f1f0d] sm:text-7xl">
                LOGIN
              </h1>
              <div className="mx-auto mt-4 h-1.5 w-16 rounded-full bg-[#3ed532]" />
            </div>

            <div className="mb-4">
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#0f1f0d]"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-[#0f1f0d] outline-none transition placeholder:text-gray-400 focus:border-[#3ed532] focus:ring-4 focus:ring-[#3ed532]/20"
              />
            </div>

            <div className="mb-5">
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#0f1f0d]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-gray-300 bg-white px-4 pr-11 text-sm text-[#0f1f0d] outline-none transition placeholder:text-gray-400 focus:border-[#3ed532] focus:ring-4 focus:ring-[#3ed532]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#1f8f16]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label
              htmlFor="rememberMe"
              className="mb-8 flex cursor-pointer items-center gap-2 text-sm text-[#0f1f0d]/70"
            >
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[#1f8f16]"
              />
              Remember me
            </label>

            {error && (
              <p className="mb-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-full bg-[#3ed532] text-sm font-semibold text-[#0f1f0d] shadow-[0_6px_16px_-4px_rgba(62,213,50,0.6)] transition hover:bg-[#35c02b] hover:shadow-[0_8px_20px_-4px_rgba(62,213,50,0.7)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>

            <button
              type="button"
              className="mt-6 block w-full text-center text-sm text-gray-400 transition hover:text-[#1f8f16]"
            >
              Contact Us ?
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
