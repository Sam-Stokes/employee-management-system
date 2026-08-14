import React, { useEffect, useState } from "react";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { leaveService } from "../services/leaveService";
import type { Leave } from "../types/leaveTypes";

const statusLabel = (status: Leave["status"]) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const statusBadgeClass = (status: Leave["status"]) => {
  if (status === "approved") return "badge badge--approved";
  if (status === "rejected") return "badge badge--rejected";
  if (status === "pending") return "badge badge--pending";
  return "badge";
};

export const LeaveManagementPage = () => {
  const { token } = useAuth();

  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await leaveService.list(token);
      setLeaves(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load leave requests",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const decide = async (id: string, status: "approved" | "rejected") => {
    if (!token) return;
    setSuccess(null);
    setError(null);

    try {
      await leaveService.decide(id, status, token);
      setSuccess(`Leave ${status}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <div className="page">
      <TopNav />

      <div className="container container--stack12">
        <div className="card">
          <div className="stack stack--gap6">
            <div className="font700">Leave management</div>
            <div className="mutedText">Approve/reject pending requests.</div>
          </div>

          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          {isLoading ? (
            <div className="loadingState">Loading leave requests…</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Dates</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="emptyState">
                      No leave requests yet.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l: Leave) => (
                    <tr key={l._id}>
                      <td data-label="Employee">
                        {l.employeeId
                          ? `${l.employeeId.firstName} ${l.employeeId.lastName}`
                          : "Unknown employee"}
                        {l.employeeId && (
                          <div className="mutedText text12">
                            {l.employeeId.department}
                          </div>
                        )}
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
                      <td>
                        {l.status === "pending" && (
                          <div className="rowActions rowActions--start">
                            <button
                              type="button"
                              onClick={() => {
                                void decide(l._id, "approved");
                              }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => {
                                void decide(l._id, "rejected");
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
