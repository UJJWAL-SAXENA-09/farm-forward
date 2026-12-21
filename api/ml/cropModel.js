const model = require('../../ml/crop_model.json');

const limits = {
  N: [0, 500],
  P: [0, 500],
  K: [0, 500],
  temperature: [-20, 65],
  humidity: [0, 100],
  ph: [0, 14],
  rainfall: [0, 1000],
};

class InputError extends Error {}

function predictCrop(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new InputError('Provide the seven soil and weather measurements as JSON.');
  }

  const values = model.features.map((feature) => {
    const value = input[feature];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new InputError(`${feature} must be a finite number.`);
    }
    const [min, max] = limits[feature];
    if (value < min || value > max) {
      throw new InputError(`${feature} must be between ${min} and ${max}.`);
    }
    return value;
  });

  const warnings = model.features.filter((feature, index) => {
    const range = model.datasetRanges[feature];
    return values[index] < range.min || values[index] > range.max;
  });

  const scores = model.labels.map((label, classIndex) => {
    let score = Math.log(model.priors[classIndex]);
    for (let featureIndex = 0; featureIndex < values.length; featureIndex++) {
      const variance = model.variances[classIndex][featureIndex];
      const difference = values[featureIndex] - model.means[classIndex][featureIndex];
      score -= 0.5 * (Math.log(2 * Math.PI * variance) + difference * difference / variance);
    }
    return { label, score };
  }).sort((a, b) => b.score - a.score);

  return {
    crop: scores[0].label,
    alternatives: scores.slice(1, 3).map((item) => item.label),
    outsideTrainingRange: warnings,
    model: model.algorithm,
  };
}

module.exports = { predictCrop, InputError };
