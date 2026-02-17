from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.workout import WorkoutSession, ExerciseSet
from sqlalchemy import func
from datetime import datetime, timedelta

workout_bp = Blueprint("workout", __name__)


# Sessions

@workout_bp.route("/sessions", methods=["POST"])
@jwt_required()
def create_session():
    """Start or log a new workout session."""
    user_id = get_jwt_identity()
    data = request.get_json()

    session = WorkoutSession(
        user_id=user_id,
        duration_seconds=data.get("duration_seconds"),
        notes=data.get("notes"),
    )
    db.session.add(session)
    db.session.flush()  # get session.id before commit

    # Optionally add exercise sets in the same request
    sets_data = data.get("exercise_sets", [])
    for s in sets_data:
        if s.get("exercise_type") not in ExerciseSet.EXERCISE_TYPES:
            return jsonify({"error": f"Invalid exercise type: {s.get('exercise_type')}"}), 400

        exercise_set = ExerciseSet(
            session_id=session.id,
            exercise_type=s["exercise_type"],
            reps=s.get("reps", 0),
            duration_seconds=s.get("duration_seconds"),
            accuracy_score=s.get("accuracy_score"),
        )
        db.session.add(exercise_set)

    db.session.commit()
    return jsonify({"message": "Session logged", "session": session.to_dict()}), 201


@workout_bp.route("/sessions", methods=["GET"])
@jwt_required()
def get_sessions():
    """Get all workout sessions for the current user with optional filters."""
    user_id = get_jwt_identity()

    # Query params
    limit = request.args.get("limit", 20, type=int)
    offset = request.args.get("offset", 0, type=int)
    exercise = request.args.get("exercise")  # filter by exercise type
    days = request.args.get("days", type=int)  # last N days

    query = WorkoutSession.query.filter_by(user_id=user_id)

    if days:
        cutoff = datetime.utcnow() - timedelta(days=days)
        query = query.filter(WorkoutSession.date >= cutoff)

    if exercise:
        query = query.join(ExerciseSet).filter(ExerciseSet.exercise_type == exercise)

    total = query.count()
    sessions = query.order_by(WorkoutSession.date.desc()).limit(limit).offset(offset).all()

    return jsonify({
        "total": total,
        "limit": limit,
        "offset": offset,
        "sessions": [s.to_dict() for s in sessions],
    }), 200


@workout_bp.route("/sessions/<int:session_id>", methods=["GET"])
@jwt_required()
def get_session(session_id):
    user_id = get_jwt_identity()
    session = WorkoutSession.query.filter_by(id=session_id, user_id=user_id).first_or_404()
    return jsonify({"session": session.to_dict()}), 200


@workout_bp.route("/sessions/<int:session_id>", methods=["DELETE"])
@jwt_required()
def delete_session(session_id):
    user_id = get_jwt_identity()
    session = WorkoutSession.query.filter_by(id=session_id, user_id=user_id).first_or_404()
    db.session.delete(session)
    db.session.commit()
    return jsonify({"message": "Session deleted"}), 200


# Exercise Sets 

@workout_bp.route("/sessions/<int:session_id>/sets", methods=["POST"])
@jwt_required()
def add_exercise_set(session_id):
    """Add an exercise set to an existing session."""
    user_id = get_jwt_identity()
    WorkoutSession.query.filter_by(id=session_id, user_id=user_id).first_or_404()

    data = request.get_json()
    if data.get("exercise_type") not in ExerciseSet.EXERCISE_TYPES:
        return jsonify({"error": f"Invalid exercise type. Choose from: {ExerciseSet.EXERCISE_TYPES}"}), 400

    exercise_set = ExerciseSet(
        session_id=session_id,
        exercise_type=data["exercise_type"],
        reps=data.get("reps", 0),
        duration_seconds=data.get("duration_seconds"),
        accuracy_score=data.get("accuracy_score"),
    )
    db.session.add(exercise_set)
    db.session.commit()
    return jsonify({"message": "Set added", "set": exercise_set.to_dict()}), 201


# Stats 
@workout_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_stats():
    """Aggregate stats for the current user's dashboard."""
    user_id = get_jwt_identity()
    days = request.args.get("days", 30, type=int)
    cutoff = datetime.utcnow() - timedelta(days=days)

    # Total sessions
    total_sessions = WorkoutSession.query.filter(
        WorkoutSession.user_id == user_id,
        WorkoutSession.date >= cutoff,
    ).count()

    # Total reps per exercise
    reps_by_exercise = (
        db.session.query(ExerciseSet.exercise_type, func.sum(ExerciseSet.reps))
        .join(WorkoutSession)
        .filter(WorkoutSession.user_id == user_id, WorkoutSession.date >= cutoff)
        .group_by(ExerciseSet.exercise_type)
        .all()
    )

    # Workouts per day (for chart)
    sessions_per_day = (
        db.session.query(
            func.date(WorkoutSession.date).label("day"),
            func.count(WorkoutSession.id).label("count"),
        )
        .filter(WorkoutSession.user_id == user_id, WorkoutSession.date >= cutoff)
        .group_by(func.date(WorkoutSession.date))
        .order_by(func.date(WorkoutSession.date))
        .all()
    )

    return jsonify({
        "period_days": days,
        "total_sessions": total_sessions,
        "reps_by_exercise": {ex: int(reps) for ex, reps in reps_by_exercise},
        "sessions_per_day": [{"date": str(day), "count": count} for day, count in sessions_per_day],
    }), 200
