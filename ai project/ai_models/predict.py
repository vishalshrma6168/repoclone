"""Demo performance score estimator; not trained/validated for real student decisions."""
from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).parent / "performance.joblib"


def predict_performance(average_marks: float, attendance_rate: float) -> dict:
    if MODEL_PATH.exists():
        model = joblib.load(MODEL_PATH)
        score = float(model.predict([[average_marks, attendance_rate]])[0])
    else:
        score = 0.7 * average_marks + 0.3 * attendance_rate
    score = min(max(score, 0), 100)
    return {"predicted_score": round(score, 1), "risk": "support recommended" if score < 55 else "on track", "confidence": None}
