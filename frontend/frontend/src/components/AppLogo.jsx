import { FaCoffee } from "react-icons/fa";

export default function AppLogo({ size = 30 }) {
  const logo = localStorage.getItem("system_logo") || "";

  if (logo) {
    return (
      <img
        src={logo}
        alt="Logo"
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          display: "block",
        }}
      />
    );
  }

  return <FaCoffee size={size} />;
}