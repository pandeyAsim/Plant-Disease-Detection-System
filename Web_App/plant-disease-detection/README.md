# LeafCheck — Plant Disease Detection

A full-stack web application that uses a trained TensorFlow/Keras CNN to
diagnose plant diseases from a leaf photo, with user accounts, saved
prediction history, and treatment/prevention guidance.

Built as a college minor project (2 credits) demonstrating a complete
ML product: React frontend, FastAPI backend, PostgreSQL database.

---

## Tech Stack

| Layer      | Technology                                            |
|------------|--------------------------------------------------------|
| Frontend   | React (Vite), Tailwind CSS, React Router, Axios, React Hook Form |
| Backend    | FastAPI, TensorFlow/Keras, SQLAlchemy, Pydantic, JWT   |
| Database   | PostgreSQL (Neon)                                      |
| Deployment | Vercel (frontend), Render (backend), Neon (database)   |

---

## Folder Structure

```
plant-disease-detection/
│
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint (CORS, startup, routers)
│   │   ├── config.py            # env-driven settings
│   │   ├── database/
│   │   │   ├── base.py          # SQLAlchemy declarative base
│   │   │   └── session.py       # engine, session factory, get_db dependency
│   │   ├── models/               # SQLAlchemy ORM models (User, Disease, Prediction)
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   ├── routers/              # auth, predict, history, diseases
│   │   ├── services/
│   │   │   ├── auth_service.py  # password hashing, JWT, get_current_user
│   │   │   └── ml_service.py    # model loading + inference
│   │   └── ml/
│   │       ├── trained_model.keras   # ← you provide this (not in git)
│   │       └── class_labels.json     # model output index → class name
│   ├── uploads/                  # stored leaf images
│   ├── requirements.txt
│   ├── .env.example
│   └── seed_diseases.py          # populates the diseases table
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, Card, Spinner, ResultCard, etc.
│   │   ├── pages/                # Home, Login, Register, Predict, History, Dashboard
│   │   ├── services/             # api.js (Axios client), authService, predictionService
│   │   ├── context/               # AuthContext
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── .env.example
│
├── render.yaml                   # Render deployment config (backend)
├── .gitignore
└── README.md
```

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- A PostgreSQL database (local, or a free [Neon](https://neon.tech) project)
- Your trained model file: `trained_model.keras`

---

## 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

pip install -r requirements.txt
```

### Add your trained model

Copy your trained model into place:

```bash
cp /path/to/your/trained_model.keras backend/app/ml/trained_model.keras
```

**Important:** open `backend/app/ml/class_labels.json` and confirm the list
matches your model's actual output class order (the order Keras'
`ImageDataGenerator` assigned during training — normally alphabetical by
folder name). The file currently contains the standard 38-class PlantVillage
label set as a placeholder. If your model was trained on different or fewer
classes, edit this file to match exactly, or predictions will be mislabeled.

### Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set at minimum:

- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_SECRET_KEY` — generate one with `openssl rand -hex 32`

### Seed the diseases table

```bash
python seed_diseases.py
```

This creates all tables (if they don't exist yet) and populates the
`diseases` table with info for each disease class.

### Run the backend

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.
Interactive API docs: `http://localhost:8000/docs`.

---

## 2. Frontend Setup

```bash
cd frontend
npm install
```

For local development, no `.env` is required — `vite.config.js` proxies
`/api` requests to `http://localhost:8000` automatically.

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 3. PostgreSQL Setup

### Option A — Local PostgreSQL

```bash
createdb plant_disease_db
```

Set `DATABASE_URL` in `backend/.env`:

```
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/plant_disease_db
```

### Option B — Neon (recommended for deployment)

1. Create a free project at [neon.tech](https://neon.tech)
2. Copy the connection string it gives you (includes `?sslmode=require`)
3. Paste it into `DATABASE_URL` in `backend/.env`

Tables are created automatically on first backend startup — no manual
migration step needed for this project's scope.

---

## 4. Environment Variables Reference

### Backend (`backend/.env`)

| Variable                        | Description                                      |
|----------------------------------|---------------------------------------------------|
| `DATABASE_URL`                   | PostgreSQL connection string                      |
| `JWT_SECRET_KEY`                 | Secret used to sign JWTs                          |
| `JWT_ALGORITHM`                  | Default `HS256`                                   |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES`| Token lifetime in minutes (default `1440` = 24h)  |
| `CORS_ORIGINS`                   | Comma-separated list of allowed frontend origins  |
| `UPLOAD_DIR`                     | Directory for stored images (default `uploads`)   |
| `MAX_UPLOAD_SIZE_MB`             | Max upload size (default `5`)                     |
| `MODEL_PATH`                     | Path to the `.keras` model file                   |
| `CLASS_LABELS_PATH`              | Path to `class_labels.json`                       |
| `MODEL_INPUT_SIZE`               | Model's expected square input size (default `224`)|

### Frontend (`frontend/.env`)

| Variable              | Description                                              |
|------------------------|-----------------------------------------------------------|
| `VITE_API_BASE_URL`    | Deployed backend URL (leave unset for local dev proxy)    |

---

## 5. Running Locally (both together)

```bash
# Terminal 1
cd backend && source venv/bin/activate && uvicorn app.main:app --reload

# Terminal 2
cd frontend && npm run dev
```

Visit `http://localhost:5173`, register an account, and try uploading a
leaf photo on the Diagnose page.

---

## 6. Deployment

### Database — Neon

Already covered above. Note the connection string for the next steps.

### Backend — Render

1. Push this repo to GitHub.
2. In Render, create a new **Web Service** from the repo — it will detect
   `render.yaml` automatically (root directory: `backend`).
3. Set the `DATABASE_URL` and `CORS_ORIGINS` environment variables in the
   Render dashboard (they're marked `sync: false` in `render.yaml` so
   they aren't committed to git).
4. **Model file:** `trained_model.keras` is excluded from git via
   `.gitignore` (model files are typically too large for a git repo).
   Upload it to Render's persistent disk, or host it externally (e.g. a
   cloud storage bucket) and adjust `ml_service.py`'s startup logic to
   download it if not present locally.
5. Deploy. Note the resulting URL, e.g. `https://your-backend.onrender.com`.

### Frontend — Vercel

1. Import the repo into Vercel, set the project root to `frontend`.
2. Vercel will detect `vercel.json` and the Vite framework automatically.
3. Add environment variable `VITE_API_BASE_URL` = your Render backend URL.
4. Deploy.

### Final step

Update `CORS_ORIGINS` on Render to include your deployed Vercel URL, then
redeploy the backend so the frontend can call it.

---

## API Reference

| Method | Endpoint          | Auth required | Description                          |
|--------|-------------------|:--------------:|---------------------------------------|
| POST   | `/register`        | No             | Create a new user account            |
| POST   | `/login`            | No             | Log in, receive a JWT                |
| GET    | `/profile`          | Yes            | Get the current user's profile       |
| POST   | `/predict`          | Yes            | Upload a leaf image, get a diagnosis |
| GET    | `/history`          | Yes            | List the current user's predictions  |
| DELETE | `/history/{id}`     | Yes            | Delete a prediction                  |
| GET    | `/diseases`         | No             | List all diseases in the knowledge base |
| GET    | `/disease/{id}`     | No             | Full detail for one disease          |

Full interactive documentation is available at `/docs` when the backend
is running (Swagger UI, auto-generated by FastAPI).

---

## Notes

- Passwords are hashed with bcrypt; never stored in plaintext.
- JWTs are required (`Authorization: Bearer <token>`) for all protected
  routes; the frontend attaches this automatically via an Axios interceptor.
- The ML model is loaded exactly once at server startup and reused for
  every request — not reloaded per-prediction.
- If a predicted class isn't yet in the `diseases` table, `/predict` will
  auto-create a stub entry rather than fail, so the app never breaks on an
  unseeded class — just re-run or edit `seed_diseases.py` to fill in real
  content for it.
