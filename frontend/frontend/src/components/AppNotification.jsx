import { useEffect, useState } from "react";

const AppNotification = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const handleNotify = (e) => {
      const item = e.detail;

      setItems((prev) => [item, ...prev].slice(0, 5));

      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
      }, 4500);
    };

    window.addEventListener("app-notification", handleNotify);

    return () => {
      window.removeEventListener("app-notification", handleNotify);
    };
  }, []);

  const getClass = (type) => {
    if (type === "success") return "app-toast-success";
    if (type === "error") return "app-toast-error";
    if (type === "warning") return "app-toast-warning";
    return "app-toast-info";
  };

  return (
    <>
      <style>
        {`
          .app-toast-wrap {
            position: fixed;
            right: 24px;
            top: 88px;
            z-index: 99999;
            display: grid;
            gap: 12px;
            width: min(360px, calc(100vw - 32px));
          }

          .app-toast {
            background: var(--bg-card);
            border: 1px solid var(--border-main);
            color: var(--text-main);
            border-radius: 18px;
            box-shadow: 0 18px 40px rgba(0,0,0,0.25);
            padding: 14px 16px;
            animation: toastIn 0.25s ease;
          }

          .app-toast-title {
            font-weight: 850;
            color: var(--text-strong);
            margin-bottom: 4px;
          }

          .app-toast-message {
            color: var(--text-secondary);
            font-size: 0.92rem;
          }

          .app-toast-time {
            color: var(--text-muted);
            font-size: 0.78rem;
            margin-top: 6px;
          }

          .app-toast-success {
            border-left: 5px solid #22c55e;
          }

          .app-toast-error {
            border-left: 5px solid #ef4444;
          }

          .app-toast-warning {
            border-left: 5px solid #facc15;
          }

          .app-toast-info {
            border-left: 5px solid var(--primary-color);
          }

          @keyframes toastIn {
            from {
              opacity: 0;
              transform: translateX(24px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>

      <div className="app-toast-wrap">
        {items.map((item) => (
          <div className={`app-toast ${getClass(item.type)}`} key={item.id}>
            <div className="app-toast-title">{item.title}</div>
            <div className="app-toast-message">{item.message}</div>
            <div className="app-toast-time">{item.time}</div>
          </div>
        ))}
      </div>
    </>
  );
};

export default AppNotification;