# FraudScan India 🛡️

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5+-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3+-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.3+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)
![Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge)

---

**FraudScan India** is a professional, full-stack AI-powered medical billing fraud detection platform. Developed as a final-year thesis project, it leverages machine learning to identify fraudulent patterns in healthcare claims, including upcoding, phantom billing, and excessive charges.

The system provides transparency through **SHAP explainability**, allowing users to understand the specific features driving each fraud prediction.

---

## 🚀 Live Demo

| Service | URL |
|---------|-----|
| 🌐 Frontend | [https://fraud-scan-india.vercel.app](https://fraud-scan-india.vercel.app) |
| ⚙️ Backend API | [https://fraudscan-india.onrender.com](https://fraudscan-india.onrender.com) |

---

## 🏗️ Architecture

The project follows a modern client-server architecture:

```
┌─────────────────────────────────────────────────────┐
│                   USER BROWSER                      │
│         React.js + Vite + Tailwind CSS              │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP / REST
┌──────────────────────▼──────────────────────────────┐
│               FASTAPI BACKEND                       │
│         Async API Handling + CORS                   │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│              ML ENGINE                              │
│   Scikit-Learn Model → Fraud / Non-Fraud / Mid-Fraud│
│   SHAP Explainability → Feature Importance          │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

```yaml
Languages:
  - Python 3.10+
  - TypeScript 5+

Frameworks:
  - FastAPI        # Backend REST API
  - React (Vite)   # Frontend SPA

Libraries:
  - Scikit-Learn   # ML model training & inference
  - Pandas         # Data manipulation
  - NumPy          # Numerical computing
  - SHAP           # Model explainability
  - Lucide React   # UI icons

Deployment:
  - Render         # Backend hosting
  - Vercel         # Frontend hosting
```

---

## 📁 Project Structure

```
FraudScanIndia/
├── backend/                  # FastAPI server & ML logic
│   ├── main.py               # Entry point & CORS setup
│   └── model/                # Pre-trained ML models
│       ├── fraud_model.pkl   # Serialized ML model
│       └── shap_explainer.pkl# SHAP explainer object
│
├── src/                      # React frontend source code
│   ├── components/           # Reusable UI components
│   │   ├── Dashboard.tsx     # Main dashboard view
│   │   ├── ResultCard.tsx    # Fraud result display
│   │   └── ShapChart.tsx     # SHAP feature chart
│   └── App.tsx               # Main frontend logic & routing
│
├── fraudscan_test_data_200.csv  # Sample test dataset
├── requirements.txt             # Python dependencies
├── package.json                 # Frontend dependencies
├── .env.example                 # Environment variable template
└── README.md                    # Project documentation
```

---

## ⚙️ Setup & Installation

### Prerequisites

```bash
# Ensure the following are installed:
node --version      # v18+
python --version    # v3.10+
npm --version       # v9+
```

### 🐍 Backend Setup

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create a virtual environment
python -m venv venv

# 3. Activate it
# Windows:
.\venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r ../requirements.txt

# 5. Run the development server
python -m uvicorn main:app --reload
```

> ✅ API will be live at: `http://localhost:8000`
> 📖 Swagger docs at: `http://localhost:8000/docs`

---

### ⚛️ Frontend Setup

```bash
# 1. From the root directory, install packages
npm install

# 2. Create your environment file
cp .env.example .env

# 3. Set the backend URL inside .env
VITE_API_URL=http://localhost:8000

# 4. Start the dev server
npm run dev
```

> ✅ Frontend will be live at: `http://localhost:5173`

---

## 📊 Testing

```bash
# Use the provided CSV to verify system performance
# File: fraudscan_test_data_200.csv

# Upload it via the dashboard UI, or test the API directly:
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"claim_amount": 15000, "procedure_code": "99215", ...}'
```

The dashboard will display:
- ✅ Real-time fraud classification (Fraud / Non-Fraud / Mid-Fraud)
- 📊 Fraud probability score
- 🔍 SHAP feature importance graphs

---

## 🤝 Contributing

```bash
# 1. Fork this repository
# 2. Create your feature branch
git checkout -b feature/your-feature-name

# 3. Commit your changes
git commit -m "feat: add your feature description"

# 4. Push to the branch
git push origin feature/your-feature-name

# 5. Open a Pull Request
```

---

## 👤 Author

```
Name    : Prachi
Degree  : B.Tech — Electronics and Communication Engineering
College : Narula Institute of Technology
Year    : Final Year (Thesis Project)
```

---

## 📄 License

```
MIT License — feel free to use, modify, and distribute with attribution.
```

---

<p align="center">Made with ❤️ for transparent AI in Indian Healthcare</p>
