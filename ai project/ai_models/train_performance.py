from pathlib import Path
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).parent
data = pd.read_csv(ROOT / "sample_students.csv")
X = data[["average_marks", "attendance_rate"]]
y = data["final_score"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)
model = RandomForestRegressor(n_estimators=100, random_state=42).fit(X_train, y_train)
print({"mae": mean_absolute_error(y_test, model.predict(X_test)), "r2": r2_score(y_test, model.predict(X_test))})
joblib.dump(model, ROOT / "performance.joblib")
