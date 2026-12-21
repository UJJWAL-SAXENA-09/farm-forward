import { useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, ArrowRight, RotateCcw, Sprout } from "lucide-react";
import { api } from "./lib/api";
import type { CropPrediction } from "./lib/api";
import { cropName, features } from "./lib/crops";
import type { Feature } from "./lib/crops";

const emptyValues = Object.fromEntries(
  features.map(({ key }) => [key, ""]),
) as Record<Feature, string>;
const sampleValues: Record<Feature, string> = {
  N: "90",
  P: "42",
  K: "43",
  temperature: "20.9",
  humidity: "82",
  ph: "6.5",
  rainfall: "203",
};

export default function CropRecommendation() {
  const [values, setValues] = useState<Record<Feature, string>>(emptyValues);
  const [result, setResult] = useState<CropPrediction | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const numbers = Object.fromEntries(
        features.map(({ key }) => [key, Number(values[key])]),
      ) as Record<Feature, number>;
      const response = await api.cropRecommendation(numbers);
      setResult(response.prediction);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Prediction failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-intro">
        <p className="section-kicker">Trained crop model</p>
        <h2>Enter your field measurements.</h2>
        <p>
          The model compares seven soil and weather readings with patterns in
          the included crop dataset. Treat its output as a starting point for
          research, not planting advice.
        </p>
      </div>
      <div className="recommend-layout">
        <form className="panel recommend-form" onSubmit={submit}>
          <div className="recommend-form-header">
            <div>
              <h3>Conditions</h3>
              <p>Enter numbers using the same units as the dataset.</p>
            </div>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setValues(sampleValues);
                setResult(null);
                setError("");
              }}
            >
              Use sample values <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="recommend-fields">
            {features.map((feature) => (
              <label key={feature.key} htmlFor={"recommend-" + feature.key}>
                <span>
                  {feature.label}
                  {"unit" in feature ? " (" + feature.unit + ")" : ""}
                </span>
                <input
                  id={"recommend-" + feature.key}
                  type="number"
                  inputMode="decimal"
                  step="any"
                  required
                  value={values[feature.key]}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [feature.key]: event.target.value,
                    }))
                  }
                  placeholder={
                    feature.key === "ph" ? "e.g. 6.5" : "Enter value"
                  }
                />
              </label>
            ))}
          </div>
          <button
            className="button button-dark recommend-submit"
            disabled={loading}
          >
            {loading ? "Comparing conditions…" : "Suggest a crop"}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
        </form>
        <section className="panel recommend-result" aria-live="polite">
          <span className="recommend-result-icon">
            <Sprout size={29} aria-hidden="true" />
          </span>
          <p className="section-kicker">Model output</p>
          {result ? (
            <>
              <h3>{cropName(result.crop)}</h3>
              <p>Closest crop pattern in the training data</p>
              <div className="recommend-alternatives">
                <strong>Other patterns to explore</strong>
                <span>{result.alternatives.map(cropName).join(" · ")}</span>
              </div>
              {result.outsideTrainingRange.length > 0 && (
                <p className="recommend-warning">
                  <AlertCircle size={17} aria-hidden="true" /> Outside the
                  dataset range: {result.outsideTrainingRange.join(", ")}. This
                  result is less reliable.
                </p>
              )}
            </>
          ) : (
            <>
              <h3>Your result will appear here.</h3>
              <p>Enter all seven measurements, then select “Suggest a crop.”</p>
            </>
          )}
          <div className="recommend-caution">
            <AlertCircle size={18} aria-hidden="true" />
            <span>
              Demo model trained on 2,200 historical examples. Confirm with
              local agronomic guidance before acting.
            </span>
          </div>
        </section>
      </div>
    </>
  );
}
