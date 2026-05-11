import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword } from "../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!username.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (newPassword.trim().length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setError("Xác nhận mật khẩu không khớp");
      return;
    }

    try {
      setLoading(true);

      await resetPassword({
        username: username.trim(),
        newPassword: newPassword.trim(),
      });

      setSuccess("Đổi mật khẩu thành công, đang chuyển về trang đăng nhập...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data ||
          "Không thể đặt lại mật khẩu."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={overlayStyle} />

      <div style={contentWrapper}>
        <div style={brandPanelStyle}>
          <div style={brandBadgeStyle}>BIN COFFEE</div>
          <h1 style={brandTitleStyle}>Khôi phục tài khoản</h1>
          <p style={brandDescStyle}>
            Đặt lại mật khẩu mới để tiếp tục sử dụng hệ thống quản lý Bin Coffee
            nhanh chóng, trực quan và an toàn hơn.
          </p>

          <div style={featureListStyle}>
            <div style={featureItemStyle}>
              <span style={featureIconStyle}>🔑</span>
              <span>Đặt lại mật khẩu nhanh với vài bước đơn giản</span>
            </div>
            <div style={featureItemStyle}>
              <span style={featureIconStyle}>🛡️</span>
              <span>Bảo vệ tài khoản với mật khẩu mới an toàn hơn</span>
            </div>
            <div style={featureItemStyle}>
              <span style={featureIconStyle}>☕</span>
              <span>Tiếp tục quản lý quán cafe thuận tiện hơn mỗi ngày</span>
            </div>
          </div>
        </div>

        <div style={formPanelStyle}>
          <div style={formCardStyle}>
            <div style={formHeaderStyle}>
              <h2 style={titleStyle}>Quên mật khẩu</h2>
              <p style={subTitleStyle}>
                Nhập tài khoản và mật khẩu mới để đặt lại
              </p>
            </div>

            <form onSubmit={handleResetPassword} style={formStyle}>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Tên đăng nhập</label>
                <input
                  type="text"
                  placeholder="Nhập tên đăng nhập"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Mật khẩu mới</label>
                <input
                  type="password"
                  placeholder="Nhập mật khẩu mới"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={inputGroupStyle}>
                <label style={labelStyle}>Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu mới"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>

              {error && <div style={errorBoxStyle}>{error}</div>}
              {success && <div style={successBoxStyle}>{success}</div>}

              <button type="submit" style={resetButtonStyle} disabled={loading}>
                {loading ? "Đang đặt lại..." : "Đặt lại mật khẩu"}
              </button>
            </form>

            <div style={linkAreaStyle}>
              <p style={linkTextStyle}>
                Quay lại{" "}
                <Link to="/login" style={linkStyle}>
                  Đăng nhập
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  width: "100%",
  position: "relative",
  backgroundImage: "url('/images/forgot-bg.jpg')",
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
};

const overlayStyle = {
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(135deg, rgba(7, 43, 23, 0.82), rgba(15, 23, 42, 0.62))",
  backdropFilter: "blur(2px)",
};

const contentWrapper = {
  position: "relative",
  zIndex: 2,
  width: "100%",
  maxWidth: "1200px",
  padding: "32px",
  display: "grid",
  gridTemplateColumns: "1.1fr 0.9fr",
  gap: "28px",
  alignItems: "center",
};

const brandPanelStyle = {
  color: "white",
  padding: "20px 8px 20px 8px",
};

const brandBadgeStyle = {
  display: "inline-block",
  background: "rgba(255,255,255,0.14)",
  border: "1px solid rgba(255,255,255,0.2)",
  padding: "8px 14px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: "700",
  letterSpacing: "1px",
};

const brandTitleStyle = {
  margin: "20px 0 12px 0",
  fontSize: "52px",
  lineHeight: 1.1,
  fontWeight: "800",
};

const brandDescStyle = {
  margin: 0,
  maxWidth: "560px",
  fontSize: "18px",
  lineHeight: 1.7,
  color: "rgba(255,255,255,0.9)",
};

const featureListStyle = {
  marginTop: "28px",
  display: "flex",
  flexDirection: "column",
  gap: "14px",
};

const featureItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  fontSize: "16px",
  color: "rgba(255,255,255,0.92)",
};

const featureIconStyle = {
  fontSize: "20px",
};

const formPanelStyle = {
  display: "flex",
  justifyContent: "center",
};

const formCardStyle = {
  width: "100%",
  maxWidth: "470px",
  background: "rgba(8, 15, 30, 0.82)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 18px 45px rgba(0,0,0,0.35)",
  backdropFilter: "blur(10px)",
};

const formHeaderStyle = {
  marginBottom: "24px",
  textAlign: "center",
};

const titleStyle = {
  margin: 0,
  fontSize: "30px",
  color: "#ffffff",
  fontWeight: "800",
};

const subTitleStyle = {
  marginTop: "8px",
  color: "rgba(255,255,255,0.72)",
  fontSize: "15px",
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "16px",
};

const inputGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const labelStyle = {
  color: "#ffffff",
  fontWeight: "600",
  fontSize: "14px",
};

const inputStyle = {
  width: "100%",
  borderRadius: "14px",
  border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(255,255,255,0.06)",
  color: "#ffffff",
  padding: "14px 16px",
  fontSize: "15px",
  outline: "none",
};

const resetButtonStyle = {
  marginTop: "8px",
  width: "100%",
  border: "none",
  borderRadius: "14px",
  padding: "14px 16px",
  background: "linear-gradient(135deg, #3b82f6, #0ea5e9)",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "700",
  cursor: "pointer",
};

const errorBoxStyle = {
  background: "rgba(239,68,68,0.16)",
  color: "#fecaca",
  border: "1px solid rgba(239,68,68,0.35)",
  padding: "12px 14px",
  borderRadius: "12px",
  fontSize: "14px",
};

const successBoxStyle = {
  background: "rgba(34,197,94,0.16)",
  color: "#bbf7d0",
  border: "1px solid rgba(34,197,94,0.35)",
  padding: "12px 14px",
  borderRadius: "12px",
  fontSize: "14px",
};

const linkAreaStyle = {
  marginTop: "22px",
  textAlign: "center",
};

const linkTextStyle = {
  margin: 0,
  color: "rgba(255,255,255,0.75)",
  fontSize: "14px",
};

const linkStyle = {
  color: "#7dd3fc",
  fontWeight: "700",
  textDecoration: "none",
};

export default ForgotPassword;