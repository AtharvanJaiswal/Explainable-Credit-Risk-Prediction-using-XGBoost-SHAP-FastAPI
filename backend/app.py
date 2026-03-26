from fastapi import FastAPI
import pickle
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

# Add model folder to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'model')))

from feature_engineering import create_features

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all (dev mode)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = pickle.load(open("../artifacts/model.pkl", "rb"))
explainer = pickle.load(open("../artifacts/explainer.pkl", "rb"))
columns = pickle.load(open("../artifacts/columns.pkl", "rb"))

# ------------------------
# FORMAT EXPLANATION
# ------------------------
def format_explanation(shap_values, columns):
    exp = dict(zip(columns, shap_values))
    sorted_exp = sorted(exp.items(), key=lambda x: abs(x[1]), reverse=True)

    return [
        f"{k} {'increased' if v > 0 else 'decreased'} risk"
        for k, v in sorted_exp[:3]
    ]

# ------------------------
@app.get("/")
def home():
    return {"message": "API running"}

# ------------------------
@app.post("/predict")
def predict(data: dict):
    df = pd.DataFrame([data])

    # 🔥 Apply same feature engineering
    df = create_features(df)

    # Ensure correct column order
    df = df.reindex(columns=columns, fill_value=0)

    # Prediction
    prob = model.predict_proba(df)[0][1]
    pred = int(prob > 0.4)   # 👈 tuned threshold

    shap_values = explainer.shap_values(df)[0]

    return {
        "risk": pred,
        "probability": float(prob),
        "top_reasons": format_explanation(shap_values, columns)
    }