import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { employeeService } from "../services/employeeService";
import type { Employee } from "../types/employeeTypes";
import { X } from "lucide-react";
import { downloadCsv } from "../utils/csv";

const emptyEmployee = {
  firstName: "",
  lastName: "",
  email: "",
  department: "",
  title: "",
  startDate: new Date().toISOString().slice(0, 10),
  managerName: "",
  isActive: true,
  employmentStatus: "active" as Employee["employmentStatus"],
  separationReason: "",
  lastDay: "",
};

export const EmployeeListPage = () => {
  const { token, user } = useAuth();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [qInput, setQInput] = useState<string>("");
  const [q, setQ] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [status, setStatus] = useState<Employee["employmentStatus"] | "">("");
  const [form, setForm] = useState<typeof emptyEmployee>(emptyEmployee);
  const [terminateTarget, setTerminateTarget] = useState<Employee | null>(null);
  const [terminateLastDay, setTerminateLastDay] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [terminateReason, setTerminateReason] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await employeeService.listPaged(
        {
          q: q || undefined,
          department: department || undefined,
          status: status || undefined,
          page,
          limit,
        },
        token,
      );
      setEmployees(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token, q, department, status, page, limit]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQ(qInput.trim());
    }, 250);
    return () => {
      clearTimeout(t);
    };
  }, [qInput]);

  const canCreate = user?.role === "admin" || user?.role === "hr";
  const canTerminate = user?.role === "admin";

  const exportCsv = async () => {
    if (!token) return;
    setError(null);

    try {
      const all = await employeeService.list(token);
      downloadCsv(
        `employees-${new Date().toISOString().slice(0, 10)}.csv`,
        all,
        [
          { key: "firstName", label: "First name" },
          { key: "lastName", label: "Last name" },
          { key: "email", label: "Email" },
          { key: "department", label: "Department" },
          { key: "title", label: "Title" },
          { key: "startDate", label: "Start date" },
          { key: "employmentStatus", label: "Status" },
        ],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "";
    const s = iso.slice(0, 10);
    const [y, m, d] = s.split("-");
    if (!y || !m || !d) return s;
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="page">
      <TopNav />

      <div className="container container--stack12">
        <div className="card">
          <div className="stack stack--gap6">
            <div className="font700">Employees</div>
            <div className="mutedText">HR can edit, Admin can delete.</div>
          </div>

          <div className="filtersGrid">
            <div className="field">
              <label>Search</label>
              <input
                value={qInput}
                placeholder="Name or email"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setQInput(e.target.value);
                }}
              />
            </div>

            <div className="field">
              <label>Department</label>
              <input
                value={department}
                placeholder="e.g. Engineering"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setPage(1);
                  setDepartment(e.target.value);
                }}
              />
            </div>

            <div className="field">
              <label>Status</label>
              <select
                value={status}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  setPage(1);
                  setStatus(
                    (e.target.value || "") as Employee["employmentStatus"] | "",
                  );
                }}
              >
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="resigned">Resigned</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>

          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          {isLoading ? (
            <div className="loadingState">Loading employees…</div>
          ) : (
            <div className="stack stack--gap12">
              <div className="paginationBar">
                <div className="mutedText text13">
                  {total} results · Page {page} of {totalPages}
                </div>
                <div className="rowActions rowActions--end">
                  {canCreate && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        void exportCsv();
                      }}
                    >
                      Export CSV
                    </button>
                  )}
                  <select
                    value={limit}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                      setPage(1);
                      setLimit(Number(e.target.value));
                    }}
                  >
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                  <button
                    type="button"
                    className="secondary"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                    }}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>

              <div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Title</th>
                      <th>Status</th>
                      <th>Last day</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {employees.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="emptyState">
                          No employees found.
                        </td>
                      </tr>
                    ) : (
                      employees.map((e) => (
                        <tr key={e._id}>
                          <td data-label="Name">
                            <Link to={`/employees/${e._id}`}>
                              {e.firstName} {e.lastName}
                            </Link>
                          </td>
                          <td data-label="Email">{e.email}</td>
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
                          <td data-label="Last day">
                            {e.lastDay ? formatDate(String(e.lastDay)) : "—"}
                          </td>
                          <td>
                            {canTerminate &&
                              e.employmentStatus === "active" && (
                                <button
                                  className="secondary"
                                  onClick={() => {
                                    setTerminateTarget(e);
                                    setTerminateLastDay(
                                      new Date().toISOString().slice(0, 10),
                                    );
                                    setTerminateReason("");
                                  }}
                                >
                                  Terminate
                                </button>
                              )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {terminateTarget && (
          <div
            className="modalOverlay"
            role="dialog"
            aria-modal="true"
            onClick={() => {
              setTerminateTarget(null);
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
                    Terminate {terminateTarget.firstName}{" "}
                    {terminateTarget.lastName}
                  </h2>
                  <p>
                    Set last day and reason. This keeps the employee record.
                  </p>
                </div>
                <button
                  type="button"
                  className="closeButton"
                  onClick={() => {
                    setTerminateTarget(null);
                  }}
                  aria-label="Close"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Last day</label>
                  <input
                    type="date"
                    value={terminateLastDay}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTerminateLastDay(e.target.value)
                    }
                  />
                </div>
                <div className="field">
                  <label>Reason</label>
                  <input
                    value={terminateReason}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTerminateReason(e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="rowActions rowActions--end">
                <button
                  type="button"
                  onClick={() => {
                    if (!token) return;
                    setSuccess(null);
                    setError(null);

                    void (async () => {
                      try {
                        await employeeService.update(
                          terminateTarget._id,
                          {
                            employmentStatus: "terminated",
                            lastDay: terminateLastDay,
                            separationReason: terminateReason,
                          },
                          token,
                        );
                        setSuccess("Employee terminated");
                        setTerminateTarget(null);
                        await load();
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Terminate failed",
                        );
                      }
                    })();
                  }}
                >
                  Confirm termination
                </button>
              </div>
            </div>
          </div>
        )}

        {canCreate && (
          <div className="card">
            <div className="font700">Create employee</div>
            <form
              className="stack stack--gap12"
              onSubmit={(ev: React.FormEvent) => {
                ev.preventDefault();
                if (!token) return;

                setSuccess(null);
                setError(null);

                void (async () => {
                  try {
                    await employeeService.create(form as never, token);
                    setSuccess("Employee created");
                    setForm(emptyEmployee);
                    await load();
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Create failed",
                    );
                  }
                })();
              }}
            >
              <div className="grid2">
                <div className="field">
                  <label>First name</label>
                  <input
                    value={form.firstName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Last name</label>
                  <input
                    value={form.lastName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Email</label>
                  <input
                    value={form.email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Department</label>
                  <input
                    value={form.department}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, department: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Title</label>
                  <input
                    value={form.title}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Start date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid2">
                <div className="field">
                  <label>Manager name</label>
                  <input
                    value={form.managerName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setForm({ ...form, managerName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Employment status</label>
                  <select
                    value={form.employmentStatus}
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

              {form.employmentStatus !== "active" && (
                <div className="grid2">
                  <div className="field">
                    <label>Last day</label>
                    <input
                      type="date"
                      value={form.lastDay}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setForm({ ...form, lastDay: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Reason</label>
                    <input
                      value={form.separationReason}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setForm({ ...form, separationReason: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}

              <button type="submit">Create</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
