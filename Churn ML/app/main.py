
import json
import os
from pathlib import Path

import joblib
import pandas as pd

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


# =====================================
# Load environment variables
# =====================================

load_dotenv()

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000,http://localhost:5173"
)


# =====================================
# Load trained model files
# =====================================

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

model = joblib.load(MODEL_DIR / "xgboost_model.pkl")
imputer = joblib.load(MODEL_DIR / "imputer.pkl")
scaler = joblib.load(MODEL_DIR / "scaler.pkl")

with open(MODEL_DIR / "config.json", "r") as file:
    config = json.load(file)


THRESHOLD = config["threshold"]
FEATURE_COLUMNS = config["feature_columns"]
SCALE_COLS = config["scale_cols"]
TEXT_COLS = config["text_cols"]

MEDIUM_RISK_FROM = 0.30


# =====================================
# FastAPI application
# =====================================

app = FastAPI(
    title="Customer Churn Prediction API",
    description="API for predicting customer churn using XGBoost",
    version="1.0.0"
)


# =====================================
# CORS configuration
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        url.strip()
        for url in FRONTEND_URL.split(",")
        if url.strip()
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =====================================
# Data preprocessing
# =====================================

def preprocess_data(raw):

    INTERNET_COLS = [
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies"
    ]

    YES_NO_COLS = [
        "Partner",
        "Dependents",
        "PhoneService",
        "MultipleLines",
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies",
        "PaperlessBilling"
    ]

    df = raw.copy()

    df = df.drop(
        columns=["customerID", "Churn"],
        errors="ignore"
    )

    df["TotalCharges"] = pd.to_numeric(
        df["TotalCharges"],
        errors="coerce"
    )

    df.loc[
        (df["tenure"] == 0) & df["TotalCharges"].isna(),
        "TotalCharges"
    ] = 0

    df["MultipleLines"] = df["MultipleLines"].replace(
        "No phone service",
        "No"
    )

    for col in INTERNET_COLS:

        df[col] = df[col].replace(
            "No internet service",
            "No"
        )

    for col in YES_NO_COLS:

        df[col] = df[col].map({
            "No": 0,
            "Yes": 1
        })

    df["gender"] = df["gender"].map({
        "Female": 0,
        "Male": 1
    })

    df = pd.get_dummies(
        df,
        columns=TEXT_COLS,
        dtype=int
    )

    df = df.reindex(
        columns=FEATURE_COLUMNS,
        fill_value=0
    )

    df[SCALE_COLS] = imputer.transform(
        df[SCALE_COLS]
    )

    df[SCALE_COLS] = scaler.transform(
        df[SCALE_COLS]
    )

    return df


# =====================================
# Risk classification
# =====================================

def get_risk(score):

    if score >= THRESHOLD:

        return "high"

    elif score >= MEDIUM_RISK_FROM:

        return "medium"

    else:

        return "low"


# =====================================
# Prediction function
# =====================================

def predict_customers(customers):

    raw = pd.DataFrame(customers)

    processed = preprocess_data(raw)

    probabilities = model.predict_proba(
        processed
    )[:, 1]

    results = []

    for i, probability in enumerate(probabilities):

        results.append({

            "customerID": customers[i].get("customerID"),

            "churn_score": round(
                float(probability),
                4
            ),

            "will_churn": bool(
                probability >= THRESHOLD
            ),

            "risk_level": get_risk(probability)

        })

    return results


# =====================================
# API endpoints
# =====================================

@app.get("/")
def home():

    return {
        "message": "Customer Churn Prediction API is running"
    }


@app.get("/health")
def health():

    return {
        "status": "ok",
        "model": config["model_name"]
    }


@app.post("/predict")
def predict(customer: dict):

    return predict_customers([customer])[0]


@app.post("/predict/batch")
def predict_batch(request: dict):

    return predict_customers(
        request["customers"]
    )
