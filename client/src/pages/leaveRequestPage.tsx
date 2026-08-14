import React, { useState } from "react";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { leaveService } from "../services/leaveService";

export const LeaveRequestPage = () => {
  const { token } = useAuth();

  const [startDate, setStartDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [reason, setReason] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  return (
    <div className="page">
      <TopNav />
      <div className="container container--stack12">
        <div className="card">
          <div className="font700">Request leave</div>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          <form
            className="stack stack--gap12"
            onSubmit={(ev: React.FormEvent) => {
              ev.preventDefault();
              if (!token) return;

              setIsLoading(true);
              setError(null);
              setSuccess(null);

              void (async () => {
                try {
                  await leaveService.create(
                    { startDate, endDate, reason },
                    token,
                  );
                  setSuccess("Leave request submitted");
                  setReason("");
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : "Request failed",
                  );
                } finally {
                  setIsLoading(false);
                }
              })();
            }}
          >
            <div className="grid2">
              <div className="field">
                <label>Start date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setStartDate(e.target.value)
                  }
                />
              </div>
              <div className="field">
                <label>End date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setEndDate(e.target.value)
                  }
                />
              </div>
            </div>

            <div className="field">
              <label>Reason</label>
              <textarea
                rows={4}
                value={reason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setReason(e.target.value)
                }
              />
            </div>

            <button type="submit" disabled={isLoading}>
              {isLoading ? "Submitting…" : "Submit"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
