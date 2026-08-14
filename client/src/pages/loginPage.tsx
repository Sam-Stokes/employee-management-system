import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { ShieldCheck, CalendarCheck2, ScrollText } from "lucide-react";
import { ThemeToggle } from "../components/themeToggle";

export const LoginPage = () => {
  const { token, user, login, isLoading, error } = useAuth();

  const [email, setEmail] = useState("admin@ems.dev");
  const [password, setPassword] = useState("Password123!");

  if (token && user) return <Navigate to="/" replace />;

  return (
    <div className="authLayout">
      <div className="authBrandPanel">
        <div className="authBrandMark">
          <span aria-hidden="true">E</span>
          <span>EMS</span>
        </div>

        <div className="stack stack--gap8">
          <div className="authHeadline">Employee management, without the mess.</div>
          <div className="authSubtext">
            Role-based access, leave approvals, and an audit trail, in one
            small app. This demo is a public sandbox: everything you do here
            is isolated to your own session and cleans itself up
            automatically.
          </div>
        </div>

        <div className="authFeatureList">
          <div className="authFeature">
            <span className="authFeatureIcon" aria-hidden="true">
              <ShieldCheck size={14} />
            </span>
            <div>
              <strong>Role-based access</strong>
              <span>Admin, HR, and employee views, each scoped to what they can see.</span>
            </div>
          </div>
          <div className="authFeature">
            <span className="authFeatureIcon" aria-hidden="true">
              <CalendarCheck2 size={14} />
            </span>
            <div>
              <strong>Leave requests</strong>
              <span>Employees request time off, HR and admins approve or reject.</span>
            </div>
          </div>
          <div className="authFeature">
            <span className="authFeatureIcon" aria-hidden="true">
              <ScrollText size={14} />
            </span>
            <div>
              <strong>Audit log</strong>
              <span>Every create, edit, and decision is recorded.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="authFormPanel">
        <ThemeToggle className="authThemeToggle" />
        <div className="card loginCard">
          <div className="stack stack--gap4">
            <div className="loginTitle">Login</div>
            <div className="mutedText text13">
              Use the seeded demo accounts from the README.
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <form
            className="stack stack--gap12"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              void login(email, password);
            }}
          >
            <div className="grid2">
              <div className="field">
                <label>Email</label>
                <input
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEmail(e.target.value)
                  }
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPassword(e.target.value)
                  }
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading}>
              {isLoading ? "Logging in…" : "Login"}
            </button>
          </form>

          <div className="card card--subtle">
            <div className="font700 text13">Demo shortcuts</div>
            <div className="stack stack--gap8">
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEmail("admin@ems.dev");
                  setPassword("Password123!");
                }}
              >
                Fill Admin
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEmail("hr@ems.dev");
                  setPassword("Password123!");
                }}
              >
                Fill HR
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEmail("employee1@ems.dev");
                  setPassword("Password123!");
                }}
              >
                Fill Employee
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
