import React, { useEffect, useMemo, useState } from "react";
import { TopNav } from "../components/topNav";
import { useAuth } from "../context/authContext";
import { activityService } from "../services/activityService";
import type { Activity } from "../types/activityTypes";

const formatWhen = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
};

export const ActivityPage = () => {
  const { token } = useAuth();

  const [items, setItems] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    setIsLoading(true);
    setError(null);

    void (async () => {
      try {
        const res = await activityService.list(token, 200);
        setItems(res);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load activity",
        );
      } finally {
        setIsLoading(false);
      }
    })();
  }, [token]);

  const grouped = useMemo(() => {
    const map = new Map<string, Activity[]>();
    for (const a of items) {
      const day = a.createdAt.slice(0, 10);
      const list = map.get(day) ?? [];
      list.push(a);
      map.set(day, list);
    }
    return [...map.entries()];
  }, [items]);

  return (
    <div className="page">
      <TopNav />
      <div className="container container--stack12">
        <div className="card">
          <div className="stack stack--gap6">
            <div className="font800">Activity</div>
            <div className="mutedText text13">
              Audit log of key system actions.
            </div>
          </div>

          {error && <div className="error">{error}</div>}
          {isLoading ? (
            <div className="loadingState">Loading activity…</div>
          ) : (
            <div className="stack stack--gap12 stack--mt10">
              {grouped.length === 0 ? (
                <div className="emptyState">No activity yet.</div>
              ) : (
                grouped.map(([day, list]) => (
                  <div key={day} className="stack stack--gap8">
                    <div className="font700">{day}</div>
                    <div className="stack stack--gap8">
                      {list.map((a) => (
                        <div key={a._id} className="activityRow">
                          <div className="mutedText text13">
                            {formatWhen(a.createdAt)}
                          </div>
                          <div className="stack stack--gap4">
                            <div className="font700">{a.summary}</div>
                            <div className="mutedText text12">
                              Actor: {a.actorRole} · Action: {a.action}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
