import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score
import joblib
import warnings

warnings.filterwarnings('ignore')

print('Loading dataset...')
# Assuming test.csv is the training data, or user has KDDTrain+.csv
try:
    df = pd.read_csv('test.csv')  # or 'KDDTrain+.csv' if available
    print('Dataset loaded successfully')
except FileNotFoundError:
    print('Dataset not found. Please ensure test.csv or KDDTrain+.csv is available.')
    exit()

# Assuming columns are as in the notebook
columns = ['duration', 'protocol_type', 'service', 'flag', 'src_bytes', 'dst_bytes', 'land', 'wrong_fragment', 'urgent',
           'hot', 'num_failed_logins', 'logged_in', 'num_compromised', 'root_shell', 'su_attempted', 'num_root',
           'num_file_creations', 'num_shells', 'num_access_files', 'num_outbound_cmds', 'is_host_login',
           'is_guest_login', 'count', 'srv_count', 'serror_rate', 'srv_serror_rate', 'rerror_rate', 'srv_rerror_rate',
           'same_srv_rate', 'diff_srv_rate', 'srv_diff_host_rate', 'dst_host_count', 'dst_host_srv_count',
           'dst_host_same_srv_rate', 'dst_host_diff_srv_rate', 'dst_host_same_src_port_rate', 'dst_host_srv_diff_host_rate',
           'dst_host_serror_rate', 'dst_host_srv_serror_rate', 'dst_host_rerror_rate', 'dst_host_srv_rerror_rate', 'label']

if len(df.columns) != len(columns):
    print(f'Expected {len(columns)} columns, got {len(df.columns)}. Adjusting...')
    # If test.csv has different format, assume it's already processed
    if 'label' in df.columns:
        X = df.drop('label', axis=1)
        y_binary = df['label'].apply(lambda x: 'Normal' if str(x).lower() == 'normal' else 'Attack')
    else:
        print('No label column found.')
        exit()
else:
    df.columns = columns
    X = df.drop('label', axis=1)
    y_binary = df['label'].apply(lambda x: 'Normal' if x == 'normal' else 'Attack')

print('Preprocessing dataset...')
categorical_cols = ['protocol_type', 'service', 'flag']
label_encoders = {}
for col in categorical_cols:
    if col in X.columns:
        le = LabelEncoder()
        X[col] = pd.Series(le.fit_transform(X[col].astype(str)))
        label_encoders[col] = le

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

print('Training Random Forest Classifier with improved parameters...')
rf_model = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1, class_weight='balanced', max_depth=None, min_samples_split=2, min_samples_leaf=1)
rf_model.fit(X_scaled, y_binary)

preds = rf_model.predict(X_scaled)
print(f'Training Accuracy: {accuracy_score(y_binary, preds) * 100:.2f}%')

# Save models
joblib.dump(rf_model, 'ml_models/rf_model.pkl')
joblib.dump(scaler, 'ml_models/scaler.pkl')
joblib.dump(label_encoders, 'ml_models/label_encoders.pkl')
joblib.dump(list(X.columns), 'ml_models/features.pkl')

print('Models saved to ml_models/ directory.')
print('Retraining complete. The model should now provide higher confidence scores.')