import os
from app import create_app, db
from app.models import User, WorkoutSession, ExerciseSet

app = create_app(os.getenv("FLASK_ENV", "development"))


@app.shell_context_processor
def make_shell_context():
    """Make models available in flask shell for debugging."""
    return {"db": db, "User": User, "WorkoutSession": WorkoutSession, "ExerciseSet": ExerciseSet}


@app.cli.command("init-db")
def init_db():
    """Initialize the database tables."""
    with app.app_context():
        db.create_all()
        print("Database tables created.")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
