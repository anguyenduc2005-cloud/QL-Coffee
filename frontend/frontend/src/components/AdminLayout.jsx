import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import AppNotification from "../components/AppNotification";

const AdminLayout = () => {
  return (
    <>
      <style>
        {`
          .admin-layout-shell {
            min-height: 100vh;
            background:
              radial-gradient(circle at top right, rgba(249, 115, 22, 0.10), transparent 32%),
              radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.08), transparent 30%),
              var(--bg-main);
          }

          .admin-layout-body {
            min-height: 100vh;
            width: 100%;
          }

          .admin-layout-main {
            min-width: 0;
            width: 100%;
            position: relative;
          }

          .admin-layout-content {
            min-width: 0;
            padding: 1.5rem;
          }

          .admin-layout-page {
            width: 100%;
            max-width: 100%;
            overflow-x: hidden;
            animation: adminPageFadeIn 0.22s ease;
          }

          @keyframes adminPageFadeIn {
            from {
              opacity: 0;
              transform: translateY(6px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @media (max-width: 991.98px) {
            .admin-layout-content {
              padding: 1rem;
            }

            .admin-layout-page {
              padding-left: 0;
              padding-right: 0;
            }
          }
        `}
      </style>

      <div className="theme-root theme-page-bg admin-layout-shell">
        <div className="d-flex admin-layout-body">
          <Sidebar />

          <div className="flex-grow-1 d-flex flex-column admin-layout-main">
            <Topbar />

            <main className="flex-grow-1 admin-layout-content">
              <div className="admin-layout-page">
                <Outlet />
              </div>
            </main>
          </div>

          <AppNotification />
        </div>
      </div>
    </>
  );
};

export default AdminLayout;