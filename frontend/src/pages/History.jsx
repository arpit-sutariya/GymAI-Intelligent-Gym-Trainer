import { useState, useEffect } from "react";
import { workoutService } from "../services/api";
import { Card, Button, Badge, Spinner } from "../components/ui";
import "./History.css";

const EXERCISE_ICONS = {
  curls: "💪", pushups: "🤸", squats: "🏋️",
  lunges: "🦵", crunches: "🔥", plank: "⚡",
};

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const EXERCISES = ["all", "curls", "pushups", "squats", "lunges", "crunches", "plank"];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = filter !== "all" ? { exercise: filter, limit: 50 } : { limit: 50 };
        const { data } = await workoutService.getSessions(params);
        setSessions(data.sessions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this session?")) return;
    setDeleting(id);
    try {
      await workoutService.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert("Failed to delete session.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="history">
      <div className="history-header">
        <h1 className="history-title">Workout History</h1>
        <p className="history-sub">{sessions.length} sessions logged</p>
      </div>

      <div className="filter-bar">
        {EXERCISES.map((ex) => (
          <button
            key={ex}
            className={`filter-btn ${filter === ex ? "active" : ""}`}
            onClick={() => setFilter(ex)}
          >
            {ex !== "all" && EXERCISE_ICONS[ex]} {ex === "all" ? "All" : ex}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : sessions.length === 0 ? (
        <div className="history-empty">
          <span>🏃</span>
          <p>No sessions found. Start a workout!</p>
        </div>
      ) : (
        <div className="session-grid">
          {sessions.map((s) => (
            <Card key={s.id} className={`history-card ${expanded === s.id ? "history-card--expanded" : ""}`}>
              <div className="history-card-header" onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
                <div className="history-card-left">
                  <div className="history-icons">
                    {s.exercises_performed.map((ex) => (
                      <span key={ex}>{EXERCISE_ICONS[ex] || "🏃"}</span>
                    ))}
                  </div>
                  <div>
                    <div className="history-date">
                      {new Date(s.date).toLocaleDateString("en-US", {
                        weekday: "long", month: "long", day: "numeric",
                      })}
                    </div>
                    <div className="history-exercises">
                      {s.exercises_performed.join(" · ")}
                    </div>
                  </div>
                </div>
                <div className="history-card-right">
                  <Badge>{s.total_reps} reps</Badge>
                  {s.duration_seconds && (
                    <span className="history-duration">
                      {Math.round(s.duration_seconds / 60)}m
                    </span>
                  )}
                  <span className="history-chevron">{expanded === s.id ? "▲" : "▼"}</span>
                </div>
              </div>

              {expanded === s.id && (
                <div className="history-detail">
                  <table className="set-table">
                    <thead>
                      <tr><th>Exercise</th><th>Reps</th><th>Duration</th><th>Score</th></tr>
                    </thead>
                    <tbody>
                      {s.exercise_sets.map((set) => (
                        <tr key={set.id}>
                          <td>
                            <span>{EXERCISE_ICONS[set.exercise_type]}</span> {set.exercise_type}
                          </td>
                          <td>{set.reps || "—"}</td>
                          <td>{set.duration_seconds ? `${set.duration_seconds}s` : "—"}</td>
                          <td>{set.accuracy_score ? `${set.accuracy_score}%` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {s.notes && <p className="history-notes">📝 {s.notes}</p>}
                  <div className="history-actions">
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deleting === s.id}
                      onClick={() => handleDelete(s.id)}
                    >
                      Delete Session
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
