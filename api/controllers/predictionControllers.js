const { predictCrop, InputError } = require('../ml/cropModel');

const cropRecommendationController = (req, res) => {
  try {
    const prediction = predictCrop(req.body);
    return res.status(200).json({ success: true, prediction });
  } catch (error) {
    if (error instanceof InputError) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('Crop prediction failed:', error);
    return res.status(500).json({ success: false, message: 'Crop prediction failed.' });
  }
};

const unavailable = (feature) => (_req, res) => res.status(501).json({
  success: false,
  message: `${feature} is not available: this project has no trained model for it.`,
});

module.exports = {
  cropRecommendationController,
  fertilizerRecommendationController: unavailable('Fertilizer recommendation'),
  pestPredictionController: unavailable('Pest prediction'),
  plantDiseasePredictionController: unavailable('Plant disease prediction'),
};
