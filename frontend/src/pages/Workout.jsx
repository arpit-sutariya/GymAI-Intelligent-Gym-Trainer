import { useState } from "react";
import { workoutService } from "../services/api";
import { Card, Button, Badge } from "../components/ui";
import "./Workout.css";

const EXERCISES = [
  { key: "curls",    icon: "💪", label: "Bicep Curls",  type: "reps" },
  { key: "pushups",  icon: "🤸", label: "Push-Ups",     type: "reps" },
  { key: "squats",   icon: "🏋️", label: "Squats",       type: "reps" },
  { key: "lunges",   icon: "🦵", label: "Lunges",       type: "reps" },
  { key: "crunches", icon: "🔥", label: "Crunches",     type: "reps" },
  { key: "plank",    icon: "⚡", label: "Plank",        type: "duration" },
];

export default function Workout() {
  const [sets, setSets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [repInput, setRepInput] = useState("");
  const [durInput, setDurInput] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const addSet = () => {
    if (!selected) return;
    const ex = EXERCISES.find((e) => e.key === selected);
    const newSet = {
      exercise_type: selected,
      icon: ex.icon,
      label: ex.label,
      reps: ex.type === "reps" ? parseInt(repInput) || 0 : 0,
      duration_seconds: ex.type === "duration" ? parseInt(durInput) || 0 : null,
    };
    setSets([...sets, newSet]);
    setRepInput("");
    setDurInput("");
  };

  const removeSet = (idx) => setSets(sets.filter((_, i) => i !== idx));

  const handleSave = async () => {
    if (sets.length === 0) return;
    setSaving(true);
    try {
      await workoutService.createSession({
        notes,
        exercise_sets: sets.map(({ exercise_type, reps, duration_seconds }) => ({
          exercise_type, reps, duration_seconds,
        })),
      });
      setSuccess(true);
      setSets([]);
      setNotes("");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert("Failed to save session.");
    } finally {
      setSaving(false);
    }
  };

  const selected_ex = EXERCISES.find((e) => e.key === selected);

  return (
    <div className="workout">
      <div className="workout-header">
        <h1 className="workout-title">Log Workout</h1>
        <p className="workout-sub">Select exercises and record your sets</p>
      </div>

      {success && (
        <div className="workout-success">
          ✅ Session saved! Great work today 💪
        </div>
      )}

      <div className="workout-layout">
        {/* Exercise Picker */}
        <div className="workout-left">
          <Card>
            <h2 className="section-title2">Choose Exercise</h2>
            <div className="exercise-grid">
              {EXERCISES.map((ex) => (
                <button
                  key={ex.key}
                  className={`exercise-tile ${selected === ex.key ? "exercise-tile--active" : ""}`}
                  onClick={() => setSelected(ex.key)}
                >
                  <span className="exercise-tile-icon">{ex.icon}</span>
                  <span className="exercise-tile-label">{ex.label}</span>
                </button>
              ))}
            </div>

            {selected && (
              <div className="add-set-row">
                {selected_ex?.type === "reps" ? (
                  <div className="input-inline">
                    <input
                      type="number"
                      min="1"
                      placeholder="Reps"
                      value={repInput}
                      onChange={(e) => setRepInput(e.target.value)}
                      className="inline-input"
                    />
                    <span className="input-unit">reps</span>
                  </div>
                ) : (
                  <div className="input-inline">
                    <input
                      type="number"
                      min="1"
                      placeholder="Duration"
                      value={durInput}
                      onChange={(e) => setDurInput(e.target.value)}
                      className="inline-input"
                    />
                    <span className="input-unit">seconds</span>
                  </div>
                )}
                <Button onClick={addSet}>Add Set</Button>
              </div>
            )}
          </Card>

          {/* Notes */}
          <Card className="notes-card">
            <h2 className="section-title2">Session Notes</h2>
            <textarea
              className="notes-input"
              placeholder="Optional notes about today's workout..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </Card>
        </div>

        {/* Session Builder */}
        <Card className="session-builder">
          <h2 className="section-title2">Today's Session</h2>
          {sets.length === 0 ? (
            <div className="builder-empty">
              <span>🎯</span>
              <p>Add sets to build your session</p>
            </div>
          ) : (
            <div className="builder-sets">
              {sets.map((s, i) => (
                <div key={i} className="builder-set">
                  <span className="builder-set-icon">{s.icon}</span>
                  <div className="builder-set-info">
                    <span className="builder-set-name">{s.label}</span>
                    <Badge>
                      {s.reps > 0 ? `${s.reps} reps` : `${s.duration_seconds}s`}
                    </Badge>
                  </div>
                  <button className="builder-remove" onClick={() => removeSet(i)}>✕</button>
                </div>
              ))}
            </div>
          )}

          <div className="builder-footer">
            <div className="builder-summary">
              <span>{sets.length} sets</span>
              <span>·</span>
              <span>{sets.reduce((a, s) => a + s.reps, 0)} total reps</span>
            </div>
            <Button fullWidth size="lg" loading={saving} onClick={handleSave} disabled={sets.length === 0}>
              Save Session
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
