import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
import shap
import joblib
import json
import os

np.random.seed(42)
n = 5000

procedures = ['Consultation', 'Surgery', 'Lab Test', 'Imaging', 'Therapy']
hospitals = ['Public', 'Private', 'Clinic', 'Specialty']
insurance_statuses = ['Approved', 'Denied', 'Pending']

data = {
    'amount': np.random.exponential(30000, n).clip(500, 500000).astype(int),
    'procedure_code': np.random.choice(procedures, n),
    'hospital_type': np.random.choice(hospitals, n),
    'insurance_status': np.random.choice(insurance_statuses, n),
}

df = pd.DataFrame(data)

# Generate fraud labels weighted toward high amount + denied + private/specialty
fraud_prob = np.zeros(n)
fraud_prob += (df['amount'] > 100000).astype(float) * 0.3
fraud_prob += (df['amount'] > 50000).astype(float) * 0.1
fraud_prob += (df['insurance_status'] == 'Denied').astype(float) * 0.25
fraud_prob += (df['hospital_type'].isin(['Private', 'Specialty'])).astype(float) * 0.15
fraud_prob += (df['procedure_code'] == 'Surgery').astype(float) * 0.1
fraud_prob += np.random.uniform(0, 0.2, n)
df['fraud'] = (fraud_prob > 0.5).astype(int)

# Encode
label_encoders = {}
for col in ['procedure_code', 'hospital_type', 'insurance_status']:
    le = LabelEncoder()
    df[col + '_encoded'] = le.fit_transform(df[col])
    label_encoders[col] = le

features = ['amount', 'procedure_code_encoded', 'hospital_type_encoded', 'insurance_status_encoded']
X = df[features]
y = df['fraud']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Accuracy: {accuracy:.4f}")
print(classification_report(y_test, y_pred))

explainer = shap.TreeExplainer(model)

os.makedirs('model', exist_ok=True)
joblib.dump(model, 'model/fraud_model.pkl')
joblib.dump(label_encoders, 'model/label_encoders.pkl')
joblib.dump(explainer, 'model/shap_explainer.pkl')

importances = dict(zip(
    ['amount', 'procedure_code', 'hospital_type', 'insurance_status'],
    model.feature_importances_.tolist()
))
stats = {
    'accuracy': float(accuracy),
    'training_samples': len(X_train),
    'feature_importances': importances
}
with open('model/stats.json', 'w') as f:
    json.dump(stats, f, indent=2)

print("Model and artifacts saved to model/")
print(f"Stats: {json.dumps(stats, indent=2)}")
