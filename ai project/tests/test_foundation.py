from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from backend.app.database import Base
from backend.app.main import app
from backend.app.security import create_access_token, decode_token, hash_password, verify_password


def test_password_hashing_and_jwt():
    hashed = hash_password("correct-horse-battery")
    assert hashed != "correct-horse-battery"
    assert verify_password("correct-horse-battery", hashed)
    assert not verify_password("wrong-password", hashed)
    claims = decode_token(create_access_token(42, "teacher"))
    assert claims["sub"] == "42"
    assert claims["role"] == "teacher"


def test_database_schema_and_health():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    assert set(Base.metadata.tables) >= {"users", "students", "teachers", "courses", "enrollments", "attendance", "marks", "assignments", "face_encodings", "placement_records", "chatbot_conversations"}
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"
