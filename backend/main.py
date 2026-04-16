from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, FileResponse  # Added FileResponse
from fastapi.staticfiles import StaticFiles  # <--- Added this
import joblib
import numpy as np
import json
import os
from schemas import ClaimInput, PredictionOutput, HealthResponse, StatsResponse

print("🔥 CORRECT FILE RUNNING")

app = FastAPI()

# ✅ CORS
origins = [
    "https://fraud-scan-india.vercel.app",  # Your Vercel URL
    "http://localhost:5173",                # For local testing (Vite)
    "http://localhost:3000",                # For local testing (alternative)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ handle preflight manually
@app.options("/predict")
async def options_predict():
    return Response(status_code=200)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")

try:
    model = joblib.load(os.path.join(MODEL_DIR, "fraud_model.pkl"))
    label_encoders = joblib.load(os.path.join(MODEL_DIR, "label_encoders.pkl"))
    explainer = joblib.load(os.path.join(MODEL_DIR, "shap_explainer.pkl"))
    with open(os.path.join(MODEL_DIR, "stats.json")) as f:
        stats = json.load(f)
    model_loaded = True
except Exception as e:
    print(f"Warning: Could not load model artifacts: {e}")
    model_loaded = False
    model = None
    label_encoders = None
    explainer = None
    stats = None

FEATURE_NAMES = ['amount', 'procedure_code', 'hospital_type', 'insurance_status']

@app.get("/health", response_model=HealthResponse)
def health():
    return {"status": "ok", "model_loaded": model_loaded}

@app.get("/stats", response_model=StatsResponse)
def get_stats():
    if not stats:
        raise HTTPException(status_code=503, detail="Stats not available")
    return stats

@app.post("/predict", response_model=PredictionOutput)
def predict(claim: ClaimInput):
    if not model_loaded:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        print(f"🔍 Received claim: {claim}")
        encoded = [claim.amount]
        for col, val in [
            ('procedure_code', claim.procedure_code),
            ('hospital_type', claim.hospital_type),
            ('insurance_status', claim.insurance_status),
        ]:
            le = label_encoders[col]
            if val not in le.classes_:
                raise HTTPException(status_code=422, detail=f"Unknown value for {col}: {val}")
            encoded.append(le.transform([val])[0])
        
        X = np.array([encoded])
        print(f"✅ Encoded features: {X}")
        proba = model.predict_proba(X)[0]
        fraud = bool(proba[1] > 0.5)
        confidence = float(proba[1] * 100)
        print(f"🎯 Prediction: fraud={fraud}, confidence={confidence}")
        
        shap_values = explainer.shap_values(X)
        print(f"🔍 SHAP values shape: {shap_values.shape if hasattr(shap_values, 'shape') else 'unknown'}")
        
        # Handle SHAP values - shape should be (n_samples, n_features, n_classes)
        if isinstance(shap_values, np.ndarray) and shap_values.ndim == 3:
            # (n_samples, n_features, n_classes) - take class 1 (fraud) for first sample
            sv = shap_values[0, :, 1]
        elif isinstance(shap_values, list):
            # List of arrays for multi-class - take class 1 (fraud), first sample
            sv = shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0]
        else:
            # Single 2D array - first sample
            sv = shap_values[0]
        
        abs_sv = np.abs(sv)
        total = abs_sv.sum()
        if total > 0:
            pcts = (abs_sv / total * 100).tolist()
        else:
            pcts = [25.0] * 4
        
        shap_dict = dict(zip(FEATURE_NAMES, pcts))
        print(f"📊 SHAP values: {shap_dict}")
        
        top_feature = FEATURE_NAMES[int(np.argmax(abs_sv))]
        explanations = {
            'amount': f"the billing amount of ₹{claim.amount:,.0f} is {'significantly above' if claim.amount > 100000 else 'within'} average range",
            'procedure_code': f"the procedure type ({claim.procedure_code}) {'has elevated fraud rates' if claim.procedure_code in ['Surgery', 'Imaging'] else 'has typical fraud rates'}",
            'hospital_type': f"{'private and specialty' if claim.hospital_type in ['Private', 'Specialty'] else 'public'} hospitals {'show higher fraud patterns' if claim.hospital_type in ['Private', 'Specialty'] else 'have lower fraud incidence'}",
            'insurance_status': f"{'denied' if claim.insurance_status == 'Denied' else claim.insurance_status.lower()} insurance status is {'a strong fraud signal' if claim.insurance_status == 'Denied' else 'less associated with fraud'}",
        }
        
        verdict = "flagged as potentially fraudulent" if fraud else "classified as legitimate"
        explanation = f"This claim was {verdict} primarily because {explanations[top_feature]}."
        
        return {
            "fraud": fraud,
            "confidence": confidence,
            "shap_values": shap_dict,
            "explanation": explanation,
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

frontend_path = os.path.join(os.path.dirname(__file__), "dist")

# Add this route to handle the root URL
@app.get("/")
async def serve_index():
    # Make sure 'index.html' is actually inside your 'dist' folder
    return FileResponse(os.path.join(frontend_path, "index.html"))

if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="static")
else:
    print(f"⚠️ Warning: Frontend directory not found at {frontend_path}")