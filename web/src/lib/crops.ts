import rawData from "../../../data/crop_recommendation.csv?raw";

export const features = [
  { key: "N", label: "Nitrogen" },
  { key: "P", label: "Phosphorus" },
  { key: "K", label: "Potassium" },
  { key: "temperature", label: "Temperature", unit: "°C" },
  { key: "humidity", label: "Humidity", unit: "%" },
  { key: "ph", label: "pH" },
  { key: "rainfall", label: "Rainfall", unit: "mm" },
] as const;

export type Feature = (typeof features)[number]["key"];
export type CropRow = Record<Feature, number> & { label: string };
export type CropProfile = {
  label: string;
  count: number;
  averages: Record<Feature, number>;
  ranges: Record<Feature, { min: number; max: number }>;
};

const lines = rawData.trim().split(/\r?\n/);
const headers = lines[0].split(",");

export const rows: CropRow[] = lines.slice(1).map((line) => {
  const values = line.split(",");
  const record = Object.fromEntries(
    headers.map((key, index) => [
      key,
      key === "label" ? values[index] : Number(values[index]),
    ]),
  );
  return record as CropRow;
});

export const profiles: CropProfile[] = Array.from(
  new Set(rows.map((row) => row.label)),
)
  .map((label) => {
    const cropRows = rows.filter((row) => row.label === label);
    const averages = {} as Record<Feature, number>;
    const ranges = {} as Record<Feature, { min: number; max: number }>;
    for (const feature of features) {
      const values = cropRows.map((row) => row[feature.key]);
      averages[feature.key] =
        values.reduce((sum, value) => sum + value, 0) / values.length;
      ranges[feature.key] = {
        min: Math.min(...values),
        max: Math.max(...values),
      };
    }
    return { label, count: cropRows.length, averages, ranges };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

export const datasetRanges = Object.fromEntries(
  features.map((feature) => {
    const values = rows.map((row) => row[feature.key]);
    return [
      feature.key,
      { min: Math.min(...values), max: Math.max(...values) },
    ];
  }),
) as Record<Feature, { min: number; max: number }>;

export function cropName(label: string) {
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function numberLabel(value: number, digits = 1) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: digits,
  }).format(value);
}
