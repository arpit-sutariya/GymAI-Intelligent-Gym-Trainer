import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { workoutService } from "../services/api";
import { Card, Spinner, Badge } from "../components/ui";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import "./Dashboard.css";

const EXERCISE_ICONS = {
  curls: "💪", pushups: "🤸", squats: "🏋️",
  lunges: "🦵", crunches: "🔥", plank: "⚡",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          workoutService.getStats({ days: period }),
          workoutService.getSessions({ limit: 5 }),
        ]);
        setStats(statsRes.data);
        setSessions(sessionsRes.data.sessions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [period]);

  if (loading) return <Spinner />;

  const repData = Object.entries(stats?.reps_by_exercise || {}).map(([name, reps]) => ({ name, reps }));
  const totalReps = repData.reduce((acc, d) => acc + d.reps, 0);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-greeting">
            Hey, <span>{user?.username}</span> 👋
          </h1>
          <p className="dashboard-sub">Here's your fitness overview</p>
        </div>
        <div className="period-tabs">
          {[7, 30, 90].map((d) => (
            <button key={d} className={`period-tab ${period === d ? "active" : ""}`} onClick={() => setPeriod(d)}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <Card className="stat-card stat-card--accent">
          <div className="stat-label">Total Sessions</div>
          <div className="stat-value">{stats?.total_sessions ?? 0}</div>
          <div className="stat-period">last {period} days</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Total Reps</div>
          <div className="stat-value">{totalReps.toLocaleString()}</div>
          <div className="stat-period">last {period} days</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Exercises Done</div>
          <div className="stat-value">{repData.length}</div>
          <div className="stat-period">unique types</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Avg Reps/Session</div>
          <div className="stat-value">
            {stats?.total_sessions ? Math.round(totalReps / stats.total_sessions) : 0}
          </div>
          <div className="stat-period">per session</div>
        </Card>
      </div>

      <div className="dashboard-bottom">
        {/* Reps by Exercise Chart */}
        <Card className="chart-card">
          <h2 className="card-title">Reps by Exercise</h2>
          {repData.length === 0 ? (
            <p className="empty-state">No workouts logged yet. Hit the gym! 💪</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={repData} barSize={36}>
                <XAxis dataKey="name" tick={{ fill: "#666", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#666", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 8 }}
                  labelStyle={{ color: "#f0f0f0" }}
                  cursor={{ fill: "rgba(200,241,53,0.05)" }}
                />
                <Bar dataKey="reps" radius={[6, 6, 0, 0]}>
                  {repData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? "#c8f135" : "#2a2a2a"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Recent Sessions */}
        <Card className="recent-card">
          <h2 className="card-title">Recent Sessions</h2>
          {sessions.length === 0 ? (
            <p className="empty-state">No sessions yet.</p>
          ) : (
            <div className="session-list">
              {sessions.map((s) => (
                <div key={s.id} className="session-item">
                  <div className="session-icons">
                    {s.exercises_performed.slice(0, 3).map((ex) => (
                      <span key={ex} title={ex}>{EXERCISE_ICONS[ex] || "🏃"}</span>
                    ))}
                  </div>
                  <div className="session-info">
                    <div className="session-date">
                      {new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" })}
                    </div>
                    <div className="session-meta">{s.exercises_performed.join(", ")}</div>
                  </div>
                  <Badge>{s.total_reps} reps</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
