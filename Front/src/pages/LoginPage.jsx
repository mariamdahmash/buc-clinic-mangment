import { useState } from "react";
import {
  Eye,
  EyeOff,
  Globe2,
  IdCard,
  LogIn,
  LockKeyhole,
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [nationalId, setNationalId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (user?.role === "superadmin" || user?.role === "clinicadmin")
    return (
      <Navigate
        to={user.role === "superadmin" ? "/super-admin" : "/clinic-admin"}
        replace
      />
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedUser = await signIn({
        nationalId: nationalId.trim(),
        password,
      });
      if (loggedUser.role === "superadmin")
        navigate("/super-admin", { replace: true });
      else if (loggedUser.role === "clinicadmin")
        navigate("/clinic-admin", { replace: true });
      else {
        setError("هذا الحساب ليس لديه صلاحية دخول لوحة الإدارة.");
      }
    } catch (err) {
      setError(
        err.message || "تعذر تسجيل الدخول، راجعي البيانات وحاولي مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page login-page--reference" dir="rtl">
      <div className="login-page__veil" aria-hidden="true" />
      <section className="login-card login-card--reference" aria-labelledby="login-title">
        <div className="login-brand-lockup" aria-label="BUC Clinic Management">
          <span className="login-brand-globe"><Globe2 size={47} strokeWidth={1.8} /></span>
          <span className="login-brand-wordmark">
            <strong>BUC</strong>
            <small>Clinic Management</small>
          </span>
        </div>

        <header className="login-heading--reference">
          <h1 id="login-title">تسجيل الدخول إلى نظام إدارة العيادات</h1>
          <p>للمشرفين ومديري العيادات</p>
        </header>

        <form onSubmit={handleSubmit} className="login-form--reference">
          <div className="login-field--reference">
            <label htmlFor="login-national-id">الرقم القومي</label>
            <div className="login-input-wrap--reference">
              <IdCard size={21} aria-hidden="true" />
              <input
                id="login-national-id"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                inputMode="numeric"
                autoComplete="username"
                maxLength={14}
                dir="ltr"
                placeholder="أدخل الرقم القومي"
                required
              />
            </div>
          </div>

          <div className="login-field--reference">
            <label htmlFor="login-password">كلمة المرور</label>
            <div className="login-input-wrap--reference login-password-wrap--reference">
              <LockKeyhole size={21} aria-hidden="true" />
              <input
                id="login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="أدخل كلمة المرور"
                required
              />
              <button
                className="login-password-toggle--reference"
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="login-submit--reference" type="submit" disabled={loading}>
            {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
            <LogIn size={22} aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
}
