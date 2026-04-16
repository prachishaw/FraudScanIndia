from pydantic import BaseModel

class ClaimInput(BaseModel):
    amount: float
    procedure_code: str
    hospital_type: str
    insurance_status: str

class PredictionOutput(BaseModel):
    fraud: bool
    confidence: float
    shap_values: dict
    explanation: str

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool

class StatsResponse(BaseModel):
    accuracy: float
    training_samples: int
    feature_importances: dict
