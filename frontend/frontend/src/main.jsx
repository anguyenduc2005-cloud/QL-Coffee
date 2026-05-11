import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./index.css";
import "./App.css";
import "./styles/theme.css";
import "./i18n";

const DEFAULT_THEME = "dark";
const DEFAULT_PRIMARY_COLOR = "#2ea8ff";

const getSavedTheme = () => {
  const saved = localStorage.getItem("theme_mode");
  return saved === "light" || saved === "dark" ? saved : DEFAULT_THEME;
};

const getSavedColor = () => {
  const saved = localStorage.getItem("primary_color");
  return /^#[0-9A-Fa-f]{6}$/.test(saved || "") ? saved : DEFAULT_PRIMARY_COLOR;
};

const theme = getSavedTheme();
const primaryColor = getSavedColor();

localStorage.setItem("theme_mode", theme);
localStorage.setItem("primary_color", primaryColor);

document.documentElement.setAttribute("data-theme", theme);
document.documentElement.style.setProperty("--primary-color", primaryColor);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);