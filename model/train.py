import os
import pickle

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import StackingClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

from preprocess import load_data, clean_data, split_data
from feature_engineering import create_features

# Load
df = load_data("../data/Credit Risk Benchmark Dataset.csv")
df = clean_data(df)

X, y = split_data(df)
X = create_features(X)

# Save columns (IMPORTANT)
os.makedirs("../artifacts", exist_ok=True)
pickle.dump(X.columns.tolist(), open("../artifacts/columns.pkl", "wb"))

# Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 🔥 Improved XGBoost
xgb = XGBClassifier(
    n_estimators=400,
    max_depth=7,
    learning_rate=0.03,
    subsample=0.9,
    colsample_bytree=0.9,
    scale_pos_weight=1.2,
    random_state=42
)

# Logistic pipeline
lr_pipeline = Pipeline([
    ('scaler', StandardScaler()),
    ('lr', LogisticRegression(max_iter=3000))
])

# Hybrid model
model = StackingClassifier(
    estimators=[
        ('xgb', xgb),
        ('lr', lr_pipeline)
    ],
    final_estimator=LogisticRegression(max_iter=2000)
)

# Train
model.fit(X_train, y_train)
xgb.fit(X_train, y_train)

# Save
pickle.dump(model, open("../artifacts/model.pkl", "wb"))
pickle.dump(xgb, open("../artifacts/xgb_model.pkl", "wb"))

print("✅ Training complete!")