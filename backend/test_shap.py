import joblib
import numpy as np
import os

model_dir = 'model'
explainer = joblib.load(os.path.join(model_dir, 'shap_explainer.pkl'))

# Create test data - just first 2 samples
X = np.array([
    [180000.0, 3.0, 1.0, 1.0],
    [3500.0, 0.0, 0.0, 0.0]
])

shap_values = explainer.shap_values(X)
print(f'SHAP values type: {type(shap_values)}')
print(f'SHAP values is list: {isinstance(shap_values, list)}')
if isinstance(shap_values, list):
    print(f'List length: {len(shap_values)}')
    for i, sv in enumerate(shap_values):
        print(f'  Element {i}: type={type(sv)}, shape={sv.shape if hasattr(sv, "shape") else "N/A"}')
        if hasattr(sv, 'shape') and len(sv) > 0:
            print(f'    First row shape: {sv[0].shape}')
else:
    print(f'Shape: {shap_values.shape}')
    print(f'ndim: {shap_values.ndim}')

# Test the extraction
if isinstance(shap_values, list):
    sv = shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0]
else:
    sv = shap_values[0]

print(f'\nExtracted SHAP vector shape: {sv.shape}')
print(f'Vector: {sv}')
