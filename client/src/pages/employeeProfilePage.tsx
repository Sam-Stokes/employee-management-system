import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { employeeService } from "../services/employeeService";
import type { Employee } from "../types/employeeTypes";

export const EmployeeProfilePage = () => {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [form, setForm] = useState<Partial<Employee>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canEdit = user?.role === "admin" || user?.role === "hr";

  useEffect(() => {
    const run = async () => {
      if (!token || !id) return;
      setIsLoading(true);
      setError(null);

      try {
        const res = await employeeService.getById(id, token);
        setEmployee(res);
        setForm({
          firstName: res.firstName,
          lastName: res.lastName,
          department: res.department,
          title: res.title,
          managerName: res.managerName,
          isActive: res.isActive,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load employee",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void run();
  }, [token, id]);

  return (
    <div className="page">
      <TopNav />

      <div className="container container--stack12">
        {isLoading && (
          <div className="card">
            <div className="loadingState">Loading employee…</div>
          </div>
        )}
        {error && <div className="error">{error}</div>}

        {employee && (
          <div className="card">
            <div className="stack stack--gap4">
              <div className="font700 text18">
                {employee.firstName} {employee.lastName}
              </div>
              <div className="mutedText">{employee.email}</div>
            </div>

            <div className="grid2">
              <div className="card">
                <div className="font700">Details</div>
                <div>Department: {employee.department}</div>
                <div>Title: {employee.title}</div>
                <div>Start date: {employee.startDate.slice(0, 10)}</div>
                <div>
                  Status:{" "}
                  {employee.employmentStatus.charAt(0).toUpperCase() +
                    employee.employmentStatus.slice(1)}
                </div>
                {(employee.employmentStatus === "terminated" ||
                  employee.employmentStatus === "resigned") && (
                  <div className="stack stack--gap6">
                    {employee.lastDay && (
                      <div>Last day: {employee.lastDay.slice(0, 10)}</div>
                    )}
                    {employee.separationReason && (
                      <div>Reason: {employee.separationReason}</div>
                    )}
                  </div>
                )}
              </div>

              <div className="card">
                <div className="font700">Attendance (demo)</div>
                <div className="mutedText">Simple static records for demo.</div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td data-label="Date">2026-06-07</td>
                      <td data-label="Status">
                        <span className="badge">Present</span>
                      </td>
                    </tr>
                    <tr>
                      <td data-label="Date">2026-06-06</td>
                      <td data-label="Status">
                        <span className="badge">Present</span>
                      </td>
                    </tr>
                    <tr>
                      <td data-label="Date">2026-06-05</td>
                      <td data-label="Status">
                        <span className="badge">Leave</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {canEdit && employee && (
          <div className="card">
            <div className="font700">Edit employee</div>
            {success && <div className="success">{success}</div>}

            <form
              className="stack stack--gap12"
              onSubmit={(ev: React.FormEvent) => {
                ev.preventDefault();
                if (!token || !id) return;

                setSuccess(null);
                setError(null);

                void (async () => {
                  try {
                    const updated = await employeeService.update(
                      id,
                      form,
                      token,
                    );
                    setEmployee(updated);
                    setSuccess("Saved");
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Save failed",
                    );
                  }
                })();
              }}
            >
              <div className="grid2">
                <div className="field">
                  <label>First name</label>
                  <input
                    value={form.firstName ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Last name</label>
                  <input
                    value={form.lastName ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Department</label>
                  <input
                    value={form.department ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, department: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Title</label>
                  <input
                    value={form.title ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Manager name</label>
                  <input
                    value={form.managerName ?? ""}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, managerName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Employment status</label>
                  <select
                    value={form.employmentStatus ?? employee.employmentStatus}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      setForm({
                        ...form,
                        employmentStatus: e.target
                          .value as Employee["employmentStatus"],
                      })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="resigned">Resigned</option>
                    <option value="terminated">Terminated</option>
                  </select>
                </div>
              </div>

              {(form.employmentStatus ?? employee.employmentStatus) !==
                "active" && (
                <div className="grid2">
                  <div className="field">
                    <label>Last day</label>
                    <input
                      type="date"
                      value={(form.lastDay ?? employee.lastDay ?? "").slice(
                        0,
                        10,
                      )}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setForm({ ...form, lastDay: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Reason</label>
                    <input
                      value={
                        form.separationReason ?? employee.separationReason ?? ""
                      }
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setForm({ ...form, separationReason: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}

              <button type="submit">Save</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
