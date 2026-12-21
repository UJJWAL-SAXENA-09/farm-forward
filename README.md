# Farm Forward

Farm Forward is a college project by **Ujjwal Saxena** exploring crop recommendation from soil and weather data. The repository includes a React dashboard, an Express and MongoDB user API, a Jupyter notebook comparing crop classification models, the dataset used by the notebook, and an experimental FastAPI image endpoint.

> **Project status:** The dashboard explores real dataset records and manages user accounts. The crop recommendation model exists in the notebook only. The Node prediction routes are placeholders, and the image endpoint returns a fixed demonstration value.

## Dashboard preview

These are screenshots of the running React frontend. The values shown in the crop explorer are summaries of the included dataset.

![Farm Forward dashboard showing crop profiles and dataset summary](docs/screenshots/dashboard-desktop.png)

![Crop explorer showing the coffee dataset profile](docs/screenshots/crop-explorer.png)

<details>
<summary>Mobile dashboard</summary>

<img src="docs/screenshots/dashboard-mobile.png" alt="Farm Forward dashboard on a mobile screen" width="390" />

</details>

## What is here

| Area | Implemented behavior |
| --- | --- |
| Dashboard | Responsive crop explorer with search, seven measured features, dataset ranges and averages, API status, account forms, and a clearly marked service preview. |
| User API | Registration, login with a 7 day JWT, profile read and update, password change and reset, and account deletion. Passwords and security answers are hashed with bcrypt. |
| Crop analysis | Exploratory analysis and comparison of nine classification algorithms using a train/test split and feature scaling. |
| Image API | Accepts an uploaded image and resizes it to 224 × 224, but returns the fixed value `345`; no image model is bundled. |

The notebook uses 2,200 examples across 22 crop labels. Inputs are nitrogen (`N`), phosphorus (`P`), potassium (`K`), temperature, humidity, pH, and rainfall. Its saved output reports 96.36% test accuracy for logistic regression and 99.55% for Gaussian Naive Bayes on an 80/20 split with `random_state=42`. These are notebook results, not a deployed prediction service or a field validation.

## Repository layout

```text
web/                         React and Vite dashboard
compose.yaml                  Local MongoDB service
docs/screenshots/             Screenshots from the running frontend
api/                         Express, Mongoose, and JWT API
  .env.example                API configuration template
  server.js                   API entry point
data/
  crop_recommendation.csv     Dataset used by the notebook
ml/
  crop_recommendation.ipynb   Analysis and model comparison
  image_api.py                Experimental FastAPI image endpoint
  requirements.txt            Python dependencies
```

## Run the dashboard and user API

Requirements: Node.js 20.19 or newer, npm, and MongoDB. The included Compose file starts MongoDB for local development. From the repository root:

```bash
docker compose up -d
```

In a second terminal, start the Node API:

```bash
cd api
cp .env.example .env
npm ci
npm start
```

Edit `api/.env` before starting. Replace `JWT_SECRET` with a long random value. The sample `MONGO_URL` points to the Compose container; you can set it to another MongoDB server if preferred. `PORT` defaults to `5050`; `SALTROUND` controls bcrypt cost. The server starts only after the database connection succeeds.

In a third terminal, start the dashboard:

```bash
cd web
npm ci
npm run dev
```

Open `http://127.0.0.1:5173/`. The crop explorer works without an account. Account actions require the Node API and MongoDB. Vite forwards `/api` requests to port `5050` and the optional `/image-api` requests to port `8000`. To stop local MongoDB later, run `docker compose down` from the repository root.

If an already open tab is blank after reinstalling frontend packages, restart `npm run dev` and hard refresh the tab. The dev script rebuilds Vite's dependency cache on startup.

To check it locally:

```bash
curl http://localhost:5050/api/v1/test/test-json
```

### API routes

All paths below use `http://localhost:5050`. Protected routes require `Authorization: Bearer <token>` from the login response.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Create a user |
| `POST` | `/api/v1/auth/login` | Return a JWT and user profile |
| `GET` | `/api/v1/user/getUser` | Read the signed in user's profile; protected |
| `POST` | `/api/v1/user/updateUser` | Update name, address, phone, or security question; protected |
| `POST` | `/api/v1/user/updatePassword` | Change password using the old password; protected |
| `POST` | `/api/v1/user/resetPassword` | Reset password using email and a security answer |
| `DELETE` | `/api/v1/user/deleteUser/:email` | Delete the signed in user's account; protected |
| `GET` | `/api/v1/test/test-json` | Basic JSON check |
| `POST` | `/api/v1/prediction/cropRecommendation` | Placeholder response |
| `POST` | `/api/v1/prediction/fertilizerRecommendation` | Placeholder response |
| `POST` | `/api/v1/prediction/pestPrediction` | Placeholder response |
| `POST` | `/api/v1/prediction/plantDiseasePrediction` | Placeholder response |

Registration accepts JSON with `userName`, `email`, `password`, `phone`, optional `address` (an array), and `security: {"question": "...", "answer": "..."}`. Login accepts `email` and `password`. The reset route accepts `email`, `newPassword`, and the same `security` object. For example:

```bash
curl -X POST http://localhost:5050/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"userName":"Demo Farmer","email":"demo@example.com","password":"change-me","phone":"1234567890","address":[],"security":{"question":"First school?","answer":"Demo School"}}'
```

## Run the notebook or image API

From the repository root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r ml/requirements.txt
cd ml
jupyter notebook crop_recommendation.ipynb
```

The notebook's dataset path is relative to `ml/`, so launch Jupyter from that directory. To run the separate image API, return to the repository root and run:

```bash
python ml/image_api.py
```

Its health check is at `http://127.0.0.1:8000/test`. `POST /predict/` accepts a multipart `file` field and currently returns `{"prediction":345}` for a valid image. It is independent of the Node API.

## Current limits

- The notebook does not export a trained model, and neither API loads one. The crop, fertilizer, pest, and disease routes in Express return a test message.
- The dashboard calls those prototype routes only in its **Service preview**. It never presents a test response as a crop recommendation.
- The image API has no classification model or label mapping. Its response is a demonstration value, not a diagnosis.
- Authentication is a college project implementation. Before production use, add stronger input validation, abuse protection, account recovery controls, and automated integration tests.
- The dataset's original download source was not recorded in the project files. It matches the structure of [Atharva Ingle's Crop Recommendation Dataset on Kaggle](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset); verify provenance and reuse terms before using it outside this project.

## Author

**Ujjwal Saxena** — college project.
