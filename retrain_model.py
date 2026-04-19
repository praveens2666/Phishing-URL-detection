import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
import pickle
import warnings
warnings.filterwarnings('ignore')

# Load the dataset
data = pd.read_csv('phishing.csv')

# Use all columns except the last one (class label)
X = data.iloc[:, :-1]  # This includes Index column
y = data.iloc[:, -1]   # class label

print(f"Features shape: {X.shape}")
print(f"Number of features: {X.shape[1]}")

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)

# Train the model
print("Training Gradient Boosting Classifier...")
gbc = GradientBoostingClassifier(random_state=42)
gbc.fit(X_train, y_train)

# Evaluate the model
train_score = gbc.score(X_train, y_train)
test_score = gbc.score(X_test, y_test)
print(f"Train Accuracy: {train_score:.4f}")
print(f"Test Accuracy: {test_score:.4f}")

# Save the model
with open('pickle/model.pkl', 'wb') as f:
    pickle.dump(gbc, f)

print("Model saved to pickle/model.pkl")
