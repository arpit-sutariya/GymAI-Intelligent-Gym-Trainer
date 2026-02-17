from app import db
from datetime import datetime


class WorkoutSession(db.Model):
    __tablename__ = "workout_sessions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    duration_seconds = db.Column(db.Integer, nullable=True)   # total session duration
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    exercise_sets = db.relationship("ExerciseSet", backref="session", lazy=True, cascade="all, delete-orphan")

    @property
    def total_reps(self):
        return sum(s.reps for s in self.exercise_sets)

    @property
    def exercises_performed(self):
        return list({s.exercise_type for s in self.exercise_sets})

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "date": self.date.isoformat(),
            "duration_seconds": self.duration_seconds,
            "notes": self.notes,
            "total_reps": self.total_reps,
            "exercises_performed": self.exercises_performed,
            "exercise_sets": [s.to_dict() for s in self.exercise_sets],
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self):
        return f"<WorkoutSession {self.id} by User {self.user_id}>"


class ExerciseSet(db.Model):
    __tablename__ = "exercise_sets"

    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey("workout_sessions.id"), nullable=False)
    exercise_type = db.Column(db.String(50), nullable=False)   # curls, squats, pushups, etc.
    reps = db.Column(db.Integer, nullable=False, default=0)
    duration_seconds = db.Column(db.Integer, nullable=True)    # for plank
    accuracy_score = db.Column(db.Float, nullable=True)        # 0-100 form score (future use)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Valid exercise types
    EXERCISE_TYPES = ["curls", "pushups", "squats", "lunges", "crunches", "plank"]

    def to_dict(self):
        return {
            "id": self.id,
            "session_id": self.session_id,
            "exercise_type": self.exercise_type,
            "reps": self.reps,
            "duration_seconds": self.duration_seconds,
            "accuracy_score": self.accuracy_score,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self):
        return f"<ExerciseSet {self.exercise_type} - {self.reps} reps>"
