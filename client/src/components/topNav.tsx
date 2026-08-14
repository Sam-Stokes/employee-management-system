import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/authContext";
import { activityService } from "../services/activityService";

export const TopNav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const [unreadCount, setUnreadCount] = React.useState<number>(0);

  React.useEffect(() => {
    if (!user) return;
    if (user.role !== "admin" && user.role !== "hr") return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const lastSeenRaw = localStorage.getItem("activityLastSeen");
    const lastSeen = lastSeenRaw ? new Date(lastSeenRaw).getTime() : 0;

    void (async () => {
      try {
        const acts = await activityService.list(token, 50);
        const unread = acts.filter(
          (a) => new Date(a.createdAt).getTime() > lastSeen,
        ).length;
        setUnreadCount(unread);
      } catch {
        setUnreadCount(0);
      }
    })();
  }, [user]);

  const markActivitySeen = () => {
    localStorage.setItem("activityLastSeen", new Date().toISOString());
    setUnreadCount(0);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="topNav">
      <div className="topNavBrand">
        <Link to="/">EMS</Link>
        <div className="badge topNavRole">Role: {user?.role}</div>
      </div>

      <div className="topNavCenter">
        <div className="topNavLinks">
          <Link to="/">Dashboard</Link>
          {(user?.role === "admin" || user?.role === "hr") && (
            <Link to="/employees">Employees</Link>
          )}
          {(user?.role === "admin" || user?.role === "hr") && (
            <Link
              to="/activity"
              onClick={() => {
                markActivitySeen();
              }}
              className="topNavActivityLink"
            >
              Activity
              {unreadCount > 0 && (
                <span className="badge badge--pending">{unreadCount}</span>
              )}
            </Link>
          )}
          {user?.role === "employee" && (
            <Link to="/leave/request">Request Leave</Link>
          )}
          {(user?.role === "admin" || user?.role === "hr") && (
            <Link to="/leave/manage">Manage Leave</Link>
          )}
        </div>
      </div>

      <div className="topNavRight">
        <button
          className="secondary topNavLogoutDesktop"
          onClick={handleLogout}
        >
          Logout
        </button>
        <button
          type="button"
          className="topNavIconButton topNavMobileButton"
          onClick={() => {
            setIsMobileMenuOpen((v) => !v);
          }}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div
          className="topNavMobileOverlay"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setIsMobileMenuOpen(false);
          }}
        >
          <div
            className="topNavMobilePanel"
            onClick={(ev: React.MouseEvent) => {
              ev.stopPropagation();
            }}
          >
            <div className="topNavMobileHeader">
              <div className="topNavMobileTitle">Menu</div>
              <button
                type="button"
                className="topNavIconButton"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                }}
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            <div className="topNavMobileLinks">
              <Link
                to="/"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                }}
              >
                Dashboard
              </Link>
              {(user?.role === "admin" || user?.role === "hr") && (
                <Link
                  to="/employees"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Employees
                </Link>
              )}
              {(user?.role === "admin" || user?.role === "hr") && (
                <Link
                  to="/activity"
                  onClick={() => {
                    markActivitySeen();
                    setIsMobileMenuOpen(false);
                  }}
                  className="topNavActivityLink"
                >
                  Activity
                  {unreadCount > 0 && (
                    <span className="badge badge--pending">{unreadCount}</span>
                  )}
                </Link>
              )}
              {user?.role === "employee" && (
                <Link
                  to="/leave/request"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Request Leave
                </Link>
              )}
              {(user?.role === "admin" || user?.role === "hr") && (
                <Link
                  to="/leave/manage"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                  }}
                >
                  Manage Leave
                </Link>
              )}

              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
