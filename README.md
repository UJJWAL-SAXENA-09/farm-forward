# Farm Forward

Farm Forward is a college project by **Ujjwal Saxena**. It combines a crop data dashboard, a trained crop recommendation model, and an account API in one website. React builds the dashboard; Express serves the frontend and API; MongoDB stores accounts. The model is trained in Python and exported as JSON for inference in Node, so deployment needs no Python process.

> **Scope:** Crop recommendation works end to end. Fertilizer, pest, and plant disease prediction need separate datasets and validated models. Their routes return `501` and the dashboard marks them unavailable. The separate experimental image endpoint returns a fixed demonstration value and is excluded from deployment.

## Dashboard

These screenshots were captured from the running website with its API and crop model connected.

![Farm Forward dashboard overview](docs/screenshots/dashboard-desktop.png)

![Crop recommendation showing a rice prediction](docs/screenshots/crop-recommendation.png)

<details>
<summary>Crop explorer and mobile view</summary>

![Crop explorer showing the coffee profile](docs/screenshots/crop-explorer.png)

<img src="docs/screenshots/dashboard-mobile.png" alt="Farm Forward mobile dashboard" width="390" />

</details>

## Features

| Area | What it does |
| --- | --- |
| Crop recommendation | Accepts nitrogen, phosphorus, potassium, temperature, humidity, pH, and rainfall; returns a crop, two alternative class patterns, and a warning when an input is outside the dataset range. |
| Crop explorer | Shows records and summary ranges for 22 crop classes from the included dataset. |
| Accounts | Registration, login, profile update, password change and security question reset, and account deletion. Passwords and security answers are hashed. |
| Research notebook | Explores the crop dataset and compares classification algorithms. |
| Service status | Explains why fertilizer, pest, and plant disease tools are not yet available. |

The included crop dataset has **2,200 rows and 22 labels**. A Gaussian Naive Bayes classifier scored **99.55% on a 440-row holdout** using an 80/20 split with `random_state=42`. The exported classifier was then fitted on all 2,200 rows. That score measures performance on this dataset; it is **not field validation or planting advice**. See [`ml/train_crop_model.py`](ml/train_crop_model.py) for the reproducible export and [`api/ml/cropModel.js`](api/ml/cropModel.js) for inference.

## Repository layout

```text
api/                         Express API, accounts, and Node model inference
data/crop_recommendation.csv  Crop dataset
docs/screenshots/             Captures of the running website
ml/crop_recommendation.ipynb  Original analysis notebook
ml/train_crop_model.py        Reproducible model export
ml/crop_model.json            Model used by the API
ml/image_api.py               Separate, fixed-output image demo
web/                         React and Vite frontend
compose.yaml                  Local MongoDB
render.yaml                   Free Render web service configuration
```

## Run locally

Requirements: Node.js 20.19+ and npm. Docker is optional if you already have MongoDB.

From the repository root:

```bash
docker compose up -d
cp api/.env.example api/.env
npm ci --prefix api
npm ci --prefix web
```

Replace `JWT_SECRET` in `api/.env` with a long random value. The example `MONGO_URL` points to the local database. In separate terminals:

```bash
cd api && npm start
```

```bash
cd web && npm run dev
```

Open `http://127.0.0.1:5173/`. Vite forwards `/api` to the Node server on port `5050`. The server starts after MongoDB connects. For a production-style check, run `npm run build --prefix web` from the root and open `http://127.0.0.1:5050/`; the built frontend and API then share one origin. Stop local MongoDB with `docker compose down`.

To retrain, install [`ml/requirements.txt`](ml/requirements.txt) and run `python ml/train_crop_model.py` from the root. Python is needed for training only. Launch Jupyter from `ml/` because the notebook's data path is relative to that folder.

## Deploy for free

The [`render.yaml`](render.yaml) Blueprint builds the frontend and API as **one Render Free web service**. The model runs in that Node process. MongoDB Atlas Free supplies the account database.

1. Create a free **MongoDB Atlas M0** cluster, a database user, and a connection string in the form `mongodb+srv://.../farm_forward`. Use a strong password and keep the string out of Git.
2. In Atlas **Network Access**, allow the Render service's outbound IP ranges. Render shows them under the service's **Connect → Outbound** area after creation. For initial setup, you can add a temporary range, then replace it with the Render ranges. `0.0.0.0/0` allows connections from anywhere and should not be a permanent setting.
3. In Render, choose **New → Blueprint**, connect this GitHub repository, and apply `render.yaml` on the Free plan. Render will request `MONGO_URL`; paste the Atlas connection string. The Blueprint generates `JWT_SECRET` and sets `SALTROUND` and the Node version.
4. Open the Render URL after the build. Check `/api/v1/test/test-json`, submit the sample crop form, and register a test account to confirm Atlas connectivity.

Render Free has **512 MB RAM**, spins down after **15 minutes of inactivity**, and can take about a minute to wake. Free services share **750 instance hours per month** per workspace. Atlas M0 has **512 MB storage**. These limits suit a portfolio demo. Render's local filesystem is ephemeral, so account data belongs in Atlas. See [Render Free services](https://render.com/docs/free), [Render outbound IPs](https://render.com/docs/outbound-ip-addresses), and [Atlas Free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/).

## API

All routes are under `/api/v1`. Protected routes need `Authorization: Bearer <token>` from login.

| Method | Path | Result |
| --- | --- | --- |
| `GET` | `/test/test-json` | Health check |
| `POST` | `/prediction/cropRecommendation` | Trained crop model result |
| `POST` | `/prediction/fertilizerRecommendation` | `501`, model unavailable |
| `POST` | `/prediction/pestPrediction` | `501`, model unavailable |
| `POST` | `/prediction/plantDiseasePrediction` | `501`, model unavailable |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Return JWT and profile |
| `GET` | `/user/getUser` | Read profile; protected |
| `POST` | `/user/updateUser` | Update profile; protected |
| `POST` | `/user/updatePassword` | Change password; protected |
| `POST` | `/user/resetPassword` | Reset with security question |
| `DELETE` | `/user/deleteUser/:email` | Delete own account; protected |

Example crop request:

```bash
curl -X POST http://127.0.0.1:5050/api/v1/prediction/cropRecommendation \
  -H 'Content-Type: application/json' \
  -d '{"N":90,"P":42,"K":43,"temperature":20.9,"humidity":82,"ph":6.5,"rainfall":203}'
```

Registration accepts `userName`, `email`, `password`, `phone`, optional `address` (array), and `security: {"question":"...","answer":"..."}`. Authentication routes have basic request limits. This is a college implementation; use test credentials and review account recovery and security controls before storing real user data.

## Data and model limitations

- The crop dataset's original download source was not recorded in the project files. It matches the structure of [Atharva Ingle's Crop Recommendation Dataset](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset); verify provenance and reuse terms before commercial use.
- Input checks reject clearly invalid measurements and warn about values outside the training dataset. Neither check proves the result is agronomically appropriate for a location or season.
- The old [`ml/image_api.py`](ml/image_api.py) endpoint resizes images and returns a fixed value. It does not diagnose plants and is excluded from online deployment.
- Fertilizer, pest, and disease models require suitable labeled data, licensing review, training, and validation. Their UI and API state this explicitly.

## Author

**Ujjwal Saxena** — built as a college project.
