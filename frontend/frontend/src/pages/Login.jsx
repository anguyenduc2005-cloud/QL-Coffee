import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService";

const demoAccounts = [
  { label: "Admin", username: "admin", password: "admin123" },
  { label: "Manager", username: "manager", password: "manager123" },
  { label: "Staff", username: "staff", password: "staff123" },
];

const normalizeRole = (value) => String(value || "").trim().toLowerCase();

const getRedirectByRole = (role) => {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard";
  if (normalized === "manager") return "/tables";
  if (normalized === "staff") return "/tables";
  return "/tables";
};

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeDemo, setActiveDemo] = useState("Admin");

  useEffect(() => {
    const previousTheme = document.documentElement.getAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", "dark");
    document.body.style.background =
      "radial-gradient(circle at top left, #0f2e57 0%, #031226 40%, #020b18 100%)";
    document.body.style.minHeight = "100vh";

    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");

    if (token && rawUser) {
      try {
        const parsedUser = JSON.parse(rawUser);
        const role = parsedUser?.role || parsedUser?.Role;
        navigate(getRedirectByRole(role), { replace: true });
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }

    return () => {
      if (previousTheme) {
        document.documentElement.setAttribute("data-theme", previousTheme);
      }
      document.body.style.background = "";
      document.body.style.minHeight = "";
    };
  }, [navigate]);

  const fillDemo = (account) => {
    setActiveDemo(account.label);
    setForm({
      username: account.username,
      password: account.password,
    });
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim() || !form.password.trim()) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await login(form.username.trim(), form.password);

      if (!data) {
        setError("Đăng nhập thất bại. Vui lòng thử lại.");
        return;
      }

      const token = data.token || data.Token || "";
      const apiUser = data.user || data.User || null;
      const roleFromApi =
        apiUser?.role ||
        apiUser?.Role ||
        data.role ||
        data.Role ||
        (form.username.trim().toLowerCase() === "admin"
          ? "admin"
          : form.username.trim().toLowerCase() === "manager"
          ? "manager"
          : "staff");

      const normalizedRole = normalizeRole(roleFromApi);

      const userToSave = apiUser
        ? {
            ...apiUser,
            role: normalizedRole,
          }
        : {
            username: form.username.trim(),
            role: normalizedRole,
          };

      if (!token) {
        setError("Hệ thống không trả về token đăng nhập.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userToSave));

      navigate(getRedirectByRole(normalizedRole), { replace: true });
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data ||
        "Tên đăng nhập hoặc mật khẩu không đúng.";
      setError(String(apiMessage));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .login-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at 14% 20%, rgba(46,168,255,.18), transparent 22%),
            radial-gradient(circle at 82% 18%, rgba(0,108,255,.12), transparent 20%),
            radial-gradient(circle at 50% 88%, rgba(46,168,255,.10), transparent 28%),
            linear-gradient(135deg, #04142b 0%, #031122 42%, #020b18 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px 22px;
        }

        .login-page::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.028) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.028) 1px, transparent 1px);
          background-size: 34px 34px;
          mask-image: radial-gradient(circle at center, black 50%, transparent 92%);
          pointer-events: none;
        }

        .login-orb {
          position: absolute;
          border-radius: 999px;
          filter: blur(10px);
          opacity: .45;
          animation: floatOrb 8s ease-in-out infinite;
          pointer-events: none;
        }

        .login-orb.orb-1 {
          width: 260px;
          height: 260px;
          top: 9%;
          left: 10%;
          background: radial-gradient(circle, rgba(46,168,255,.34) 0%, rgba(46,168,255,0) 70%);
        }

        .login-orb.orb-2 {
          width: 320px;
          height: 320px;
          right: 10%;
          bottom: 8%;
          background: radial-gradient(circle, rgba(0,89,255,.20) 0%, rgba(0,89,255,0) 72%);
          animation-delay: 1.2s;
        }

        .login-shell {
          width: 100%;
          max-width: 560px;
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .login-card {
          width: 100%;
          border: 1px solid rgba(88, 162, 255, 0.16);
          background: linear-gradient(180deg, rgba(6, 23, 46, 0.84) 0%, rgba(3, 15, 31, 0.94) 100%);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow:
            0 24px 70px rgba(0, 0, 0, .34),
            inset 0 1px 0 rgba(255, 255, 255, .04);
          border-radius: 30px;
          position: relative;
          overflow: hidden;
          padding: 36px 30px 28px;
        }

        .login-card::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(
            135deg,
            rgba(46,168,255,.28),
            rgba(255,255,255,.04),
            rgba(46,168,255,.12)
          );
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
                  mask-composite: exclude;
          pointer-events: none;
        }

        .login-card-inner {
          width: 100%;
          max-width: 420px;
          margin: 0 auto;
        }

        .brand-row {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 18px;
        }

        .brand-mark {
          width: 62px;
          height: 62px;
          border-radius: 18px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, rgba(46,168,255,.24), rgba(46,168,255,.08));
          border: 1px solid rgba(46,168,255,.3);
          box-shadow: 0 16px 30px rgba(46,168,255,.14);
          color: #7ed0ff;
          flex: 0 0 auto;
        }

        .brand-title {
          margin: 0;
          font-size: 30px;
          line-height: 1.08;
          font-weight: 800;
          color: #f7fbff;
          letter-spacing: -.03em;
        }

        .brand-title .accent {
          color: #56b9ff;
          text-shadow: 0 0 20px rgba(86,185,255,.22);
        }

        .brand-subtitle {
          margin: 6px 0 0;
          font-size: 14px;
          color: #9bb0c9;
        }

        .card-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 999px;
          background: rgba(46,168,255,.12);
          border: 1px solid rgba(46,168,255,.2);
          color: #7ccfff;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .02em;
          margin-bottom: 18px;
        }

        .login-card h1 {
          margin: 0;
          font-size: 30px;
          line-height: 1.15;
          font-weight: 800;
          color: #f6fbff;
          letter-spacing: -.02em;
        }

        .login-card h1 .accent {
          color: #56b9ff;
          text-shadow: 0 0 18px rgba(86,185,255,.2);
        }

        .login-card p.lead-text {
          margin: 12px 0 0;
          color: #97abc4;
          font-size: 14px;
          line-height: 1.7;
        }

        .demo-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 24px 0 18px;
        }

        .demo-chip {
          border: 1px solid rgba(126, 184, 255, .18);
          background: rgba(10, 28, 53, .7);
          color: #cfe4f8;
          padding: 9px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: .2s ease;
        }

        .demo-chip:hover {
          border-color: rgba(86, 185, 255, .42);
          color: #fff;
          transform: translateY(-1px);
        }

        .demo-chip.active {
          background: linear-gradient(135deg, #2ea8ff, #1d8ff0);
          color: white;
          border-color: transparent;
          box-shadow: 0 10px 24px rgba(46,168,255,.24);
        }

        .login-form {
          margin-top: 8px;
        }

        .form-group {
          margin-bottom: 18px;
        }

        .form-label {
          display: block;
          font-size: 14px;
          font-weight: 700;
          color: #dceaf8;
          margin-bottom: 9px;
        }

        .login-input-wrap {
          position: relative;
        }

        .login-input {
          width: 100%;
          height: 54px;
          border-radius: 16px;
          border: 1px solid rgba(94, 162, 255, .22);
          background: rgba(8, 26, 51, .92);
          color: #f6fbff;
          padding: 0 16px;
          font-size: 14px;
          outline: none;
          transition: .22s ease;
          box-shadow: inset 0 1px 0 rgba(255,255,255,.03);
        }

        .login-input::placeholder {
          color: #7691b0;
        }

        .login-input:focus {
          border-color: #2ea8ff;
          box-shadow: 0 0 0 4px rgba(46,168,255,.14);
          background: rgba(10, 31, 60, .98);
        }

        .toggle-password {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #86a5c6;
          cursor: pointer;
          padding: 6px;
          border-radius: 10px;
          transition: .18s ease;
        }

        .toggle-password:hover {
          color: #dbeaf8;
          background: rgba(255,255,255,.04);
        }

        .login-error {
          margin-bottom: 16px;
          padding: 12px 14px;
          border-radius: 16px;
          border: 1px solid rgba(255, 99, 99, .24);
          background: rgba(100, 17, 17, .28);
          color: #ffd1d1;
          font-size: 13px;
          line-height: 1.55;
        }

        .login-submit {
          width: 100%;
          height: 54px;
          border: none;
          border-radius: 16px;
          background: linear-gradient(135deg, #34b1ff, #1e8dec);
          color: #fff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: .01em;
          box-shadow: 0 18px 32px rgba(46,168,255,.22);
          transition: .22s ease;
        }

        .login-submit:hover {
          transform: translateY(-1px);
          box-shadow: 0 22px 38px rgba(46,168,255,.28);
        }

        .login-submit:disabled {
          opacity: .7;
          cursor: not-allowed;
          transform: none;
        }

        .form-links {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-top: 16px;
          font-size: 13px;
        }

        .form-links a {
          color: #7ccfff;
          text-decoration: none;
          font-weight: 600;
        }

        .form-links a:hover {
          color: #bfe7ff;
        }

        .card-footer-note {
          margin-top: 20px;
          text-align: center;
          font-size: 12px;
          color: #7f96b2;
        }

        .tiny-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,.35);
          border-top-color: #fff;
          border-radius: 999px;
          animation: spin .8s linear infinite;
        }

        @keyframes floatOrb {
          0%, 100% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-18px) translateX(10px); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 575px) {
          .login-page {
            padding: 20px 14px;
          }

          .login-card {
            border-radius: 24px;
            padding: 24px 18px;
          }

          .login-card h1,
          .brand-title {
            font-size: 28px;
          }

          .form-links {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .brand-row {
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="login-page">
        <div className="login-orb orb-1" />
        <div className="login-orb orb-2" />

        <div className="login-shell">
          <section className="login-card">
            <div className="login-card-inner">
              <div className="brand-row">
                <div className="brand-mark" aria-hidden="true">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 10h10v3a5 5 0 0 1-5 5h0a5 5 0 0 1-5-5v-3Z" />
                    <path d="M17 11h1a2 2 0 0 1 0 4h-1" />
                    <path d="M8 4h8" />
                    <path d="M9 4v3" />
                    <path d="M15 4v3" />
                    <path d="M6 21h12" />
                  </svg>
                </div>

                <div>
                  <h1 className="brand-title">
                    Bin <span className="accent">Coffee</span>
                  </h1>
                  <p className="brand-subtitle">
                    Hệ thống quản lý quán cà phê hiện đại
                  </p>
                </div>
              </div>

              <div className="card-badge">
                <span>●</span>
                <span>Secure access</span>
              </div>

              <h1>
                Chào mừng đến với <span className="accent">Bin Coffee</span>
              </h1>
              <p className="lead-text">
                Đăng nhập để truy cập hệ thống quản lý và tiếp tục làm việc nhanh
                chóng, ổn định.
              </p>

              <div className="demo-row">
                {demoAccounts.map((account) => (
                  <button
                    key={account.label}
                    type="button"
                    className={`demo-chip ${
                      activeDemo === account.label ? "active" : ""
                    }`}
                    onClick={() => fillDemo(account)}
                  >
                    {account.label}
                  </button>
                ))}
              </div>

              {error && <div className="login-error">{error}</div>}

              <form className="login-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Tên đăng nhập</label>
                  <div className="login-input-wrap">
                    <input
                      type="text"
                      name="username"
                      className="login-input"
                      placeholder="Nhập tên đăng nhập"
                      value={form.username}
                      onChange={handleChange}
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mật khẩu</label>
                  <div className="login-input-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="login-input"
                      placeholder="Nhập mật khẩu"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                      }
                    >
                      {showPassword ? "Ẩn" : "Hiện"}
                    </button>
                  </div>
                </div>

                <button className="login-submit" type="submit" disabled={loading}>
                  {loading ? (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                      }}
                    >
                      <span className="tiny-spinner" />
                      <span>Đang đăng nhập...</span>
                    </span>
                  ) : (
                    "Đăng nhập"
                  )}
                </button>

                <div className="form-links">
                  <Link to="/forgot-password">Quên mật khẩu?</Link>
                  <Link to="/register">Đăng ký</Link>
                </div>
              </form>

              <div className="card-footer-note">
                Bin Coffee Management • Đăng nhập an toàn và ổn định
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}