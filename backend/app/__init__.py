from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from flask_cors import CORS
import redis

from app.config import config

db = SQLAlchemy()
jwt = JWTManager()
bcrypt = Bcrypt()


def create_app(config_name="default"):
    app = Flask(__name__)
    app.config.from_object(config[config_name])

    # Extensions
    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})

    # Redis client
    app.redis = redis.from_url(app.config["REDIS_URL"], decode_responses=True)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.workout import workout_bp
    from app.routes.user import user_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(workout_bp, url_prefix="/api/workouts")
    app.register_blueprint(user_bp, url_prefix="/api/user")

    # Health check
    @app.route("/api/health")
    def health():
        return {"status": "ok", "message": "Gym Trainer API is running"}, 200

    return app
