import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { activityService } from "../services/activityService";
import { employeeService } from "../services/employeeService";
import { leaveService } from "../services/leaveService";
import type { Activity } from "../types/activityTypes";
import type { Employee } from "../types/employeeTypes";
import type { Leave } from "../types/leaveTypes";
import {
  AlertCircle,
  CalendarCheck2,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  UserCircle2,
  Users,
  X,
} from "lucide-react";

const statusLabel = (status: Leave["status"]) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const statusBadgeClass = (status: Leave["status"]) => {
  if (status === "approved") return "badge badge--approved";
  if (status === "rejected") return "badge badge--rejected";
  if (status === "pending") return "badge badge--pending";
  return "badge";
};

export const DashboardPage = () => {
  const { token, user } = useAuth();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [selectedSalarySlip, setSelectedSalarySlip] = useState<{
    period: string;
    gross: string;
    net: string;
    status: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const departmentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of employees) {
      counts.set(e.department, (counts.get(e.department) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [employees]);

  const maxDepartmentCount = Math.max(1, ...departmentCounts.map((d) => d[1]));

  useEffect(() => {
    const run = async () => {
      if (!token || !user) return;
      setIsLoading(true);
      setError(null);

      try {
        const [emps, lvs, acts] = await Promise.all([
          employeeService.list(token),
          leaveService.list(token),
          user.role === "admin" || user.role === "hr"
            ? activityService.list(token, 25)
            : Promise.resolve([] as Activity[]),
        ]);
        setEmployees(emps);
        setLeaves(lvs);
        setActivity(acts);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void run();
  }, [token, user]);

  const content = () => {
    if (isLoading)
      return (
        <div className="card">
          <div className="loadingState">Loading dashboard…</div>
        </div>
      );
    if (error) return <div className="error">{error}</div>;

    if (user?.role === "employee") {
      const salarySlips = [
        {
          period: "May 2026",
          gross: "$8,000",
          net: "$6,200",
          status: "Available",
        },
        {
          period: "Apr 2026",
          gross: "$8,000",
          net: "$6,200",
          status: "Available",
        },
      ];

      return (
        <div className="card">
          <div className="font700">Employee Dashboard</div>
          <div>
            You can view your profile, request leave, and see your leave
            history.
          </div>
          <div className="grid2">
            <div className="card">
              <div className="font700">My profile</div>
              <div>
                {employees[0]
                  ? `${employees[0].firstName} ${employees[0].lastName}`
                  : "No profile linked"}
              </div>
              <div className="mutedText">{employees[0]?.title}</div>
            </div>
            <div className="card">
              <div className="font700">My leave requests</div>
              <div>Count: {leaves.length}</div>
              <div className="mutedText">
                Latest:{" "}
                {leaves[0] ? (
                  <span className={statusBadgeClass(leaves[0].status)}>
                    {statusLabel(leaves[0].status)}
                  </span>
                ) : (
                  "n/a"
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="font700">Salary slips (demo)</div>
            <div className="mutedText">Static seeded data for demo.</div>
            <table className="table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Gross</th>
                  <th>Net</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {salarySlips.map((s) => (
                  <tr
                    key={s.period}
                    className="clickRow"
                    onClick={() => {
                      setSelectedSalarySlip(s);
                    }}
                  >
                    <td data-label="Period">{s.period}</td>
                    <td data-label="Gross">{s.gross}</td>
                    <td data-label="Net">{s.net}</td>
                    <td data-label="Status">
                      <span className="badge">{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedSalarySlip && (
            <div
              className="modalOverlay"
              role="dialog"
              aria-modal="true"
              onClick={() => {
                setSelectedSalarySlip(null);
              }}
            >
              <div
                className="modalCard"
                onClick={(ev: React.MouseEvent) => {
                  ev.stopPropagation();
                }}
              >
                <div className="modalHeader">
                  <div className="modalHeaderTitle">
                    <h2>Salary slip (demo)</h2>
                    <p>{selectedSalarySlip.period}</p>
                  </div>
                  <button
                    type="button"
                    className="closeButton"
                    onClick={() => {
                      setSelectedSalarySlip(null);
                    }}
                    aria-label="Close"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="kvGrid">
                  <div className="kvItem">
                    <div className="kvKey">Period</div>
                    <div className="kvValue">{selectedSalarySlip.period}</div>
                  </div>
                  <div className="kvItem">
                    <div className="kvKey">Status</div>
                    <div className="kvValue">{selectedSalarySlip.status}</div>
                  </div>
                  <div className="kvItem">
                    <div className="kvKey">Gross</div>
                    <div className="kvValue">{selectedSalarySlip.gross}</div>
                  </div>
                  <div className="kvItem">
                    <div className="kvKey">Net</div>
                    <div className="kvValue">{selectedSalarySlip.net}</div>
                  </div>
                  <div className="kvItem kvItem--full">
                    <div className="kvKey">Notes</div>
                    <div className="kvValue kvValue--semibold">
                      Demo-only salary slip preview. Replace with real payroll
                      integration.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="stack stack--gap12">
        <div className="card">
          <div className="dashboardHeader">
            <div className="dashboardTitle">
              <h1>{user?.role === "admin" ? "Admin" : "HR"} Dashboard</h1>
              <p>Quick overview of employees and leave requests.</p>
            </div>
            <div className="statIcon" aria-hidden="true">
              <LayoutDashboard size={18} />
            </div>
          </div>

          <div className="statsGrid">
            <div className="statCard">
              <div className="statTop">
                <div className="statLabel">Employees</div>
                <div className="statIcon" aria-hidden="true">
                  <Users size={18} />
                </div>
              </div>
              <div className="statValue">{employees.length}</div>
            </div>

            <div className="statCard">
              <div className="statTop">
                <div className="statLabel">Leave requests</div>
                <div className="statIcon" aria-hidden="true">
                  <CalendarCheck2 size={18} />
                </div>
              </div>
              <div className="statValue">{leaves.length}</div>
            </div>

            <div className="statCard">
              <div className="statTop">
                <div className="statLabel">Pending</div>
                <div className="statIcon statIcon--yellow" aria-hidden="true">
                  <AlertCircle size={18} />
                </div>
              </div>
              <div className="statValue">
                {leaves.filter((l: Leave) => l.status === "pending").length}
              </div>
            </div>
          </div>
        </div>

        <div className="bentoRow">
          <div className="card">
            <div className="stack stack--gap6">
              <div className="font800">Headcount by department</div>
              <div className="mutedText text13">
                Active and inactive employees, grouped by department.
              </div>
            </div>

            {departmentCounts.length === 0 ? (
              <div className="emptyState">No employees yet.</div>
            ) : (
              <div className="deptChart stack--mt10">
                {departmentCounts.map(([department, count]) => (
                  <div key={department} className="deptChartRow">
                    <div className="deptChartLabel">{department}</div>
                    <div className="deptChartTrack">
                      <div
                        className="deptChartBar"
                        style={{
                          width: `${(count / maxDepartmentCount) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="deptChartCount">{count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="dashboardCardHeader">
              <div className="stack stack--gap6">
                <div className="font800">Recent activity</div>
                <div className="mutedText text13">Audit log.</div>
              </div>
              <Link to="/activity" className="text13">
                View all
              </Link>
            </div>

            <div className="stack stack--gap8 stack--mt10">
              {activity.length === 0 ? (
                <div className="emptyState">No activity yet.</div>
              ) : (
                activity.slice(0, 4).map((a) => (
                  <div key={a._id} className="activityRow activityRow--compact">
                    <div className="mutedText text13">
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                    <div className="stack stack--gap4">
                      <div className="font700">{a.summary}</div>
                      <div className="mutedText text12">
                        Actor: {a.actorRole}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="stack stack--gap6">
            <div className="iconHeading">
              <Users size={16} />
              Current employees
            </div>
            <div className="mutedText text13">
              Click an employee to view details.
            </div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Title</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e: Employee) => (
                <tr
                  key={e._id}
                  className="clickRow"
                  onClick={() => {
                    setSelectedEmployee(e);
                  }}
                >
                  <td data-label="Name">
                    {e.firstName} {e.lastName}
                  </td>
                  <td data-label="Department">{e.department}</td>
                  <td data-label="Title">{e.title}</td>
                  <td data-label="Status">
                    <span
                      className={
                        e.employmentStatus === "active"
                          ? "badge badge--approved"
                          : e.employmentStatus === "resigned"
                            ? "badge badge--pending"
                            : "badge badge--rejected"
                      }
                    >
                      {e.employmentStatus.charAt(0).toUpperCase() +
                        e.employmentStatus.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="stack stack--gap6">
            <div className="font800">Latest leave requests</div>
            <div className="mutedText text13">
              Showing the latest 5 requests.
            </div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Dates</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaves.slice(0, 5).map((l: Leave) => (
                <tr key={l._id}>
                  <td data-label="Employee">
                    {l.employeeId
                      ? `${l.employeeId.firstName} ${l.employeeId.lastName}`
                      : "Unknown employee"}
                  </td>
                  <td data-label="Dates">
                    {l.startDate.slice(0, 10)} → {l.endDate.slice(0, 10)}
                  </td>
                  <td data-label="Reason">{l.reason}</td>
                  <td data-label="Status">
                    <span className={statusBadgeClass(l.status)}>
                      {statusLabel(l.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedEmployee && (
          <div
            className="modalOverlay"
            role="dialog"
            aria-modal="true"
            onClick={() => {
              setSelectedEmployee(null);
            }}
          >
            <div
              className="modalCard"
              onClick={(ev: React.MouseEvent) => {
                ev.stopPropagation();
              }}
            >
              <div className="modalHeader">
                <div className="modalHeaderTitle">
                  <h2>
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </h2>
                  <p>{selectedEmployee.title}</p>
                </div>
                <button
                  type="button"
                  className="closeButton"
                  onClick={() => {
                    setSelectedEmployee(null);
                  }}
                  aria-label="Close"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="kvGrid">
                <div className="kvItem">
                  <div className="kvKey kvKey--icon">
                    <UserCircle2 size={14} />
                    Department
                  </div>
                  <div className="kvValue">{selectedEmployee.department}</div>
                </div>

                <div className="kvItem">
                  <div className="kvKey kvKey--icon">
                    <ShieldCheck size={14} />
                    Status
                  </div>
                  <div className="kvValue">
                    {selectedEmployee.employmentStatus.charAt(0).toUpperCase() +
                      selectedEmployee.employmentStatus.slice(1)}
                  </div>
                </div>

                <div className="kvItem">
                  <div className="kvKey">Start date</div>
                  <div className="kvValue">
                    {selectedEmployee.startDate.slice(0, 10)}
                  </div>
                </div>

                <div className="kvItem">
                  <div className="kvKey">Manager</div>
                  <div className="kvValue">
                    {selectedEmployee.managerName ?? "—"}
                  </div>
                </div>

                {(selectedEmployee.employmentStatus === "terminated" ||
                  selectedEmployee.employmentStatus === "resigned") && (
                  <>
                    <div className="kvItem">
                      <div className="kvKey">Last day</div>
                      <div className="kvValue">
                        {selectedEmployee.lastDay
                          ? selectedEmployee.lastDay.slice(0, 10)
                          : "—"}
                      </div>
                    </div>
                    <div className="kvItem">
                      <div className="kvKey">Reason</div>
                      <div className="kvValue">
                        {selectedEmployee.separationReason ?? "—"}
                      </div>
                    </div>
                  </>
                )}

                <div className="kvItem kvItem--full">
                  <div className="kvKey kvKey--icon">
                    <Mail size={14} />
                    Email
                  </div>
                  <div className="kvValue">{selectedEmployee.email}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page">
      <TopNav />
      <div className="container container--stack12">{content()}</div>
    </div>
  );
};
