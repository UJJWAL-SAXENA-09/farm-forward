"""Train and export the lightweight crop classifier used by the Node API.

Run from the repository root with: python ml/train_crop_model.py
The Python environment is needed for training only; inference uses the JSON
artifact in Node and needs no Python process on the deployed server.
"""

import json
from pathlib import Path

import pandas as pd
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB


ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "crop_recommendation.csv"
ARTIFACT = Path(__file__).resolve().parent / "crop_model.json"
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


def main() -> None:
    data = pd.read_csv(DATASET)
    if list(data.columns) != FEATURES + ["label"] or data.isnull().any().any():
        raise ValueError("Unexpected crop dataset columns or missing values")

    inputs = data[FEATURES]
    labels = data["label"]
    x_train, x_test, y_train, y_test = train_test_split(
        inputs, labels, test_size=0.2, random_state=42
    )
    evaluation_model = GaussianNB().fit(x_train, y_train)
    accuracy = accuracy_score(y_test, evaluation_model.predict(x_test))

    production_model = GaussianNB().fit(inputs, labels)
    artifact = {
        "schemaVersion": 1,
        "algorithm": "GaussianNB",
        "features": FEATURES,
        "labels": production_model.classes_.tolist(),
        "means": production_model.theta_.tolist(),
        "variances": production_model.var_.tolist(),
        "priors": production_model.class_prior_.tolist(),
        "datasetRanges": {
            feature: {"min": float(inputs[feature].min()), "max": float(inputs[feature].max())}
            for feature in FEATURES
        },
        "evaluation": {
            "method": "80/20 holdout, random_state=42; refit on all rows for export",
            "testRows": len(x_test),
            "accuracy": float(accuracy),
        },
        "trainingRows": len(data),
    }
    ARTIFACT.write_text(json.dumps(artifact, indent=2) + "\n")
    print(f"Saved {ARTIFACT.name}: {len(data)} rows, {len(artifact['labels'])} crops")
    print(f"Holdout accuracy: {accuracy:.4%} on {len(x_test)} rows")


if __name__ == "__main__":
    main()
