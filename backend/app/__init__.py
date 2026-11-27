
import os
from datetime import timedelta

from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from .models import db

load_dotenv()


def create_app(test_config=None):
    app = Flask(__name__)

    database_url = os.getenv(
        "DATABASE_URL",
        "sqlite:///jobby.db"
    )

    # Compatibility for PostgreSQL connection URLs
    if database_url.startswith("postgres://"):
        database_url = database_url.replace(
            "postgres://",
            "postgresql://",
            1
        )

    # Application configuration
    app.config.update(
        SQLALCHEMY_DATABASE_URI=database_url,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JWT_SECRET_KEY=os.getenv(
            "JWT_SECRET_KEY",
            "dev-only-secret-change-me-please-32bytes"
        ),
        JWT_ACCESS_TOKEN_EXPIRES=timedelta(days=7),
    )

    if test_config:
        app.config.update(test_config)

    # CORS configuration
    frontend_origin = os.getenv(
        "FRONTEND_ORIGIN",
        "http://localhost:5173"
    )

    allowed_origins = [
        origin.strip()
        for origin in frontend_origin.split(",")
        if origin.strip()
    ]

    CORS(
        app,
        origins=allowed_origins,
        supports_credentials=False,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    )

    # Initialize extensions
    db.init_app(app)
    JWTManager(app)

    # Register API routes
    from .routes import api
    from . import routes_more  # noqa: F401

    app.register_blueprint(api, url_prefix="/api")

    # Handle 404 errors
    @app.errorhandler(404)
    def not_found(_):
        return jsonify(error="Not found"), 404

    # Create database tables
    with app.app_context():
        db.create_all()

    return app