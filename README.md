# Customer Churn Prediction

An end-to-end machine learning project that predicts which telecom customers are likely to leave, built using the IBM Telco Customer Churn dataset.

The project covers exploratory data analysis, data preprocessing, model comparison, hyperparameter tuning, threshold optimization, final model evaluation, and deployment through a FastAPI backend and Next.js frontend.

## Live Demo

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | https://customer-churn-prediction-plum-five.vercel.app/ |
| Backend API | Render | YOUR_RENDER_API_URL |
| Interactive API Documentation | FastAPI Swagger UI | YOUR_RENDER_API_URL/docs |

## Headline Results

The final model is a tuned XGBoost classifier, evaluated on a held-out test set of 1,409 customers, including 374 customers who churned.

| Metric | Result |
|---|---:|
| ROC-AUC | 0.843 |
| PR-AUC | 0.662 |
| Recall | 0.733 |
| Precision | 0.560 |
| F1-score | 0.635 |
| Accuracy | 0.776 |
| Selected Threshold | 0.57 |

At this threshold, the model identifies approximately 73% of actual churners while flagging approximately 35% of customers for potential retention action.

The model's churn score is a ranking score rather than a calibrated probability because SMOTE was used during training.

---

## Table of Contents

1. Project Overview
2. Dataset
3. Exploratory Data Analysis
4. Data Preprocessing
5. Model Training and Comparison
6. Hyperparameter Tuning
7. Threshold Optimization
8. Final Model and Evaluation
9. Backend API Development
10. Frontend Development
11. Hosting and Deployment
12. Repository Structure
13. Reproducing the Results
14. Limitations and Future Improvements
15. Author

---

## 1. Project Overview

### Objective

The objective is to predict whether a telecom customer is likely to leave the company.

The model helps businesses identify high-risk customers so that retention teams can prioritize their efforts and potentially reduce customer churn.

### Machine Learning Pipeline

1. Load the raw dataset.
2. Perform exploratory data analysis.
3. Clean and preprocess the data.
4. Split the dataset into training and testing sets.
5. Encode categorical features and scale numerical features.
6. Handle class imbalance using SMOTE.
7. Train and compare multiple classification algorithms.
8. Perform hyperparameter tuning.
9. Optimize the classification threshold.
10. Evaluate the final model using unseen test data.
11. Save the trained model and preprocessing objects.
12. Develop a FastAPI backend.
13. Develop a Next.js frontend.
14. Deploy the backend and frontend using Render and Vercel.

### Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python, JavaScript |
| Data Processing | Pandas, NumPy |
| Data Visualization | Matplotlib |
| Machine Learning | Scikit-learn, XGBoost |
| Imbalance Handling | Imbalanced-learn (SMOTE) |
| Backend | FastAPI |
| Frontend | Next.js, React.js, Tailwind CSS |
| API Communication | Axios |
| Model Serialization | Joblib |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |
| Version Control | Git, GitHub |

---

## 2. Dataset

**Source:** IBM Telco Customer Churn sample dataset.

- Total records: 7,043 customers
- Total original columns: 21
- Target variable: `Churn`
- Identifier: `customerID`

### Dataset Features

| Category | Features |
|---|---|
| Demographics | gender, SeniorCitizen, Partner, Dependents |
| Account Information | tenure, Contract, PaperlessBilling, PaymentMethod, MonthlyCharges, TotalCharges |
| Phone Services | PhoneService, MultipleLines |
| Internet Services | InternetService, OnlineSecurity, OnlineBackup, DeviceProtection, TechSupport, StreamingTV, StreamingMovies |
| Identifier | customerID |
| Target | Churn |

### Class Distribution

| Customer Type | Customers | Percentage |
|---|---:|---:|
| Stayed | 5,174 | 73.5% |
| Churned | 1,869 | 26.5% |
| Total | 7,043 | 100% |

The dataset contains an imbalanced target variable, with significantly more customers staying than leaving.

---

## 3. Exploratory Data Analysis

Exploratory Data Analysis was performed to understand customer behavior, identify data quality issues, and investigate relationships between customer characteristics and churn.

### Key Findings

- Month-to-month customers have a significantly higher churn rate than customers with long-term contracts.
- Customers with fiber optic internet have a higher churn rate than customers without internet service.
- Customers without online security and technical support are more likely to churn.
- Customers with shorter tenure have a higher probability of leaving.
- Customers paying through electronic checks show higher churn rates.
- Gender has very little relationship with churn.

### Important Observations

| Feature | Higher Churn Group | Lower Churn Group |
|---|---|---|
| Contract | Month-to-month: 42.7% | Two year: 2.8% |
| Internet Service | Fiber optic: 41.9% | No internet: 7.4% |
| Payment Method | Electronic check: 45.3% | Automatic credit card: 15.2% |
| Tech Support | No: 41.6% | Yes: 15.2% |
| Online Security | No: 41.8% | Yes: 14.6% |

### Tenure and Churn

Customers with shorter relationships with the company are more likely to leave.

| Tenure | Churn Rate |
|---|---:|
| 0–12 months | 47.4% |
| 13–24 months | 28.7% |
| 25–48 months | 20.4% |
| 49–72 months | 9.5% |

These findings represent statistical associations and do not establish causation.

---

## 4. Data Preprocessing

The following preprocessing operations were performed:

| Step | Description |
|---|---|
| Missing Values | Converted TotalCharges into numeric format and handled 11 blank values |
| Category Cleaning | Replaced No phone service and No internet service with No |
| Identifier Removal | Dropped customerID from model features |
| Binary Encoding | Converted Yes/No and gender categories into numerical values |
| One-Hot Encoding | Encoded InternetService, Contract, and PaymentMethod |
| Feature Scaling | Applied StandardScaler to numerical features |
| Class Imbalance | Applied SMOTE to training data only |

### Train-Test Split

The dataset was split using an 80/20 stratified split.

| Dataset | Records |
|---|---:|
| Training Set | 5,634 |
| Testing Set | 1,409 |

The test set maintained the original class distribution.

### SMOTE

SMOTE (Synthetic Minority Over-sampling Technique) was used to handle class imbalance.

- Applied only to training data.
- Used inside each cross-validation training fold.
- Increased the training data from 5,634 to 8,278 records.
- Created a balanced training dataset.

The test set was not oversampled.

---

## 5. Model Training and Comparison

Three classification algorithms were trained and compared:

1. Logistic Regression
2. Random Forest
3. XGBoost

### Initial Model Comparison

The following results were obtained before hyperparameter tuning, using a threshold of 0.5.

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
|---|---:|---:|---:|---:|---:|
| Logistic Regression | 0.759 | 0.533 | 0.746 | 0.622 | 0.835 |
| Random Forest | 0.761 | 0.543 | 0.623 | 0.580 | 0.823 |
| XGBoost | 0.767 | 0.550 | 0.658 | 0.599 | 0.814 |

Logistic Regression achieved the highest recall among the initial models, while Random Forest and XGBoost showed different precision and accuracy trade-offs.

---

## 6. Hyperparameter Tuning

GridSearchCV with stratified 5-fold cross-validation was used to optimize model hyperparameters.

ROC-AUC was selected as the primary tuning metric because it evaluates ranking performance without depending on a specific classification threshold.

### Cross-Validation Results

| Model | Before Tuning | After Tuning |
|---|---:|---:|
| Logistic Regression | 0.8339 | 0.8398 |
| Random Forest | 0.8213 | 0.8456 |
| XGBoost | 0.8159 | 0.8462 |

### Best Hyperparameters

**Logistic Regression**
- C = 0.01

**Random Forest**
- max_depth = 6
- min_samples_leaf = 20
- max_features = 0.5
- n_estimators = 300

**XGBoost**
- n_estimators = 400
- max_depth = 3
- learning_rate = 0.01
- subsample = 0.7

SMOTE was applied within the cross-validation pipeline to prevent data leakage.

---

## 7. Threshold Optimization

A classification threshold determines whether a customer is classified as likely to churn.

The default threshold is 0.5, but it is not necessarily the best threshold for every business problem.

### Threshold Selection

The final threshold was selected using out-of-fold predictions generated from the training data.

The F1-maximizing threshold was:

**Selected Threshold: 0.57**

The corresponding out-of-fold F1-score was 0.637.

The test set was not used to select the threshold.

### Why 0.57?

The selected threshold balances precision and recall.

| Increasing Threshold | Decreasing Threshold |
|---|---|
| Fewer customers flagged | More customers flagged |
| Usually higher precision | Usually higher recall |
| Usually lower recall | Usually lower precision |

The threshold was selected using F1-score because both identifying churners and limiting false alarms are important.

A future improvement would be to optimize the threshold using actual business costs associated with missed churners and retention offers.

---

## 8. Final Model and Evaluation

The tuned XGBoost classifier was selected as the final model.

### Final Model Comparison

Test-set results at a threshold of 0.5:

| Metric | Logistic Regression | Random Forest | XGBoost |
|---|---:|---:|---:|
| Accuracy | 0.747 | 0.752 | 0.752 |
| Precision | 0.516 | 0.523 | 0.522 |
| Recall | 0.741 | 0.770 | 0.791 |
| F1-score | 0.608 | 0.623 | 0.629 |
| ROC-AUC | 0.834 | 0.844 | 0.843 |
| PR-AUC | 0.628 | 0.654 | 0.662 |

XGBoost was selected because it achieved the highest recall, F1-score, and PR-AUC among the tuned models.

### Final Test Results

The final XGBoost model was evaluated using the selected threshold of 0.57.

| Metric | Result |
|---|---:|
| Accuracy | 0.776 |
| Precision | 0.560 |
| Recall | 0.733 |
| Specificity | 0.792 |
| F1-score | 0.635 |
| ROC-AUC | 0.843 |
| PR-AUC | 0.662 |

### Final Confusion Matrix

| | Predicted Stay | Predicted Churn |
|---|---:|---:|
| Actually Stayed | 820 | 215 |
| Actually Churned | 100 | 274 |

The model correctly identified 274 out of 374 customers who actually churned.

### Final Model Files

The trained model and preprocessing objects were saved using Joblib.

| File | Description |
|---|---|
| `xgboost_model.pkl` | Trained XGBoost classifier |
| `imputer.pkl` | Fitted SimpleImputer |
| `scaler.pkl` | Fitted StandardScaler |
| `config.json` | Threshold, feature columns, and preprocessing configuration |

These files are loaded by the FastAPI backend to make predictions.

---

## 9. Backend API Development

A REST API was developed using **FastAPI** to make the trained machine learning model accessible to the frontend.

### Backend Responsibilities

1. Receive customer information through HTTP requests.
2. Convert the incoming data into a Pandas DataFrame.
3. Apply the same preprocessing operations used during training.
4. Load the saved XGBoost model.
5. Generate churn scores.
6. Apply the selected classification threshold.
7. Return prediction results as JSON.

### API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check whether the API is running |
| GET | `/health` | Check backend and model status |
| POST | `/predict` | Predict churn for one customer |
| POST | `/predict/batch` | Predict churn for multiple customers |

### Example Prediction Request

```json
{
  "customerID": "NEW-1",
  "gender": "Female",
  "SeniorCitizen": 0,
  "Partner": "No",
  "Dependents": "No",
  "tenure": 2,
  "PhoneService": "Yes",
  "MultipleLines": "No",
  "InternetService": "Fiber optic",
  "OnlineSecurity": "No",
  "OnlineBackup": "No",
  "DeviceProtection": "No",
  "TechSupport": "No",
  "StreamingTV": "No",
  "StreamingMovies": "No",
  "Contract": "Month-to-month",
  "PaperlessBilling": "Yes",
  "PaymentMethod": "Electronic check",
  "MonthlyCharges": 75.5,
  "TotalCharges": 151.0
}
```

### Example Prediction Response

```json
{
  "customerID": "NEW-1",
  "churn_score": 0.8534,
  "will_churn": true,
  "risk_level": "high"
}
```

The actual score depends on the trained model and input data.

### Risk Classification

| Risk Level | Condition |
|---|---|
| High | Score >= 0.57 |
| Medium | Score >= 0.30 and < 0.57 |
| Low | Score < 0.30 |

The medium-risk cutoff is illustrative and can be adjusted based on business requirements.

---

## 10. Frontend Development

A web application was developed using **Next.js and React.js** to allow users to interact with the churn prediction model.

### Frontend Features

- Customer information input form.
- Personal information section.
- Account information section.
- Phone service information.
- Internet service information.
- Customer churn prediction.
- Churn score display.
- Churn risk classification.
- Prediction result display.
- Loading and error handling.
- Reset functionality.

### Frontend and Backend Communication

Axios was used to communicate with the FastAPI backend.

A separate API service file was created:

`services/predictedService.js`

This keeps API communication separate from the frontend page components.

The frontend sends customer information to the `/predict` endpoint and displays the returned prediction.

---

## 11. Hosting and Deployment

The project was deployed using two hosting platforms:

- **Render:** FastAPI machine learning backend.
- **Vercel:** Next.js frontend application.

The frontend and backend are hosted separately and communicate through HTTP API requests.

### 11.1 Backend Deployment – Render

The FastAPI backend was deployed as a Render Web Service.

**Deployment process:**

1. Pushed the project source code to GitHub.
2. Connected the GitHub repository to Render.
3. Created a new Web Service.
4. Configured the Python build command.
5. Configured the Uvicorn start command.
6. Added the required Python dependencies.
7. Deployed the FastAPI application.

**Build Command:**

```bash
pip install -r requirements.txt
```

**Start Command:**

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

The backend loads the trained model files from the `models/` directory when the application starts.

**Backend Environment Variable:**

The following environment variable was configured in Render:

| Variable | Value |
|---|---|
| `FRONTEND_URL` | `https://customer-churn-prediction-plum-five.vercel.app` |

This environment variable is used by FastAPI's CORS middleware to allow requests from the deployed frontend.

The API can be accessed through its Render URL, and its interactive documentation is available at `/docs`.

### 11.2 Frontend Deployment – Vercel

The Next.js frontend was deployed using Vercel.

**Deployment process:**

1. Pushed the frontend source code to GitHub.
2. Imported the GitHub repository into Vercel.
3. Selected Next.js as the framework.
4. Configured the project root directory as `frontend`.
5. Configured the production environment variable.
6. Deployed the frontend application.

**Vercel Environment Variable:**

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | Your deployed Render backend URL |

Example:

```env
NEXT_PUBLIC_API_URL=https://your-render-backend.onrender.com
```

The environment variable allows the frontend to communicate with the hosted FastAPI backend.

The `NEXT_PUBLIC_` prefix is required because this API URL is accessed by the browser-side Next.js application. It should contain only the public backend URL, never private credentials.

### 11.3 Connecting Frontend and Backend

The frontend and backend were connected through the following configuration:

**Frontend:**

`frontend/services/predictedService.js`

```javascript
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const predictCustomer = async (customerData) => {
  const response = await api.post("/predict", customerData);
  return response.data;
};
```

**Backend:**

FastAPI CORS middleware was configured to allow requests from the Vercel frontend domain.

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        url.strip()
        for url in FRONTEND_URL.split(",")
        if url.strip()
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)
```

### 11.4 Deployment Architecture

```text
                 USER
                   |
                   v
          NEXT.JS FRONTEND
               VERCEL
                   |
                   | Axios HTTP Request
                   |
                   v
            FASTAPI BACKEND
                RENDER
                   |
                   v
          DATA PREPROCESSING
                   |
                   v
          TRAINED XGBOOST MODEL
                   |
                   v
          CHURN PREDICTION
                   |
                   v
          JSON RESPONSE
                   |
                   v
          NEXT.JS FRONTEND
                   |
                   v
          DISPLAY PREDICTION
```

### 11.5 Updating the Deployed Application

GitHub was used as the source code repository for both deployments.

When automatic deployments are enabled, pushing new changes to the connected branch triggers a new deployment.

Typical update commands:

```bash
git add .
git commit -m "Update churn prediction project"
git push
```

Render and Vercel then build and deploy their respective applications.

**Important:** When changing frontend environment variables, redeploy the Vercel project. When changing backend environment variables, redeploy or restart the Render service.

---

## 12. Repository Structure

```text
Customer-Churn-Prediction/
│
├── app/
│   ├── __init__.py
│   └── main.py
│
├── models/
│   ├── xgboost_model.pkl
│   ├── imputer.pkl
│   ├── scaler.pkl
│   └── config.json
│
├── notebooks/
│   ├── 01_eda.ipynb
│   ├── 02_data_cleaning.ipynb
│   └── 04_modeling.ipynb
│
├── data/
│   └── Telco-Customer-Churn.csv
│
├── frontend/
│   ├── app/
│   │   ├── page.js
│   │   └── ...
│   │
│   ├── services/
│   │   └── predictedService.js
│   │
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .env
├── .gitignore
├── .python-version
├── requirements.txt
└── README.md
```

The `.env` file is used for local backend configuration and should not be committed to GitHub. The frontend's `.env.local` should also remain private and should not be committed.

---

## 13. Reproducing the Results

### Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git

cd YOUR-REPOSITORY
```

### Create a Virtual Environment

Windows:

```powershell
python -m venv venv

venv\Scripts\activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Run the Backend

From the project root:

```bash
python -m uvicorn app.main:app --reload
```

Open:

```text
http://127.0.0.1:8000/docs
```

### Run the Frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open:

```text
http://localhost:3000
```

For local development, configure the frontend `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Configure the backend `.env` file:

```env
FRONTEND_URL=http://localhost:3000
```

---

## 14. Limitations and Future Improvements

### Current Limitations

1. The dataset contains limited information about customer behavior and service quality.
2. Precision is relatively modest, meaning some customers flagged as potential churners will not actually leave.
3. The model's output scores are not calibrated probabilities because SMOTE was used during training.
4. Business costs associated with false positives and false negatives were not available.
5. The dataset represents a snapshot of customer churn behavior.

### Future Improvements

- Probability calibration using isotonic regression.
- Business-cost-based threshold optimization.
- SHAP explanations for individual predictions.
- Additional customer behavior and service-quality features.
- API authentication and rate limiting.
- Model performance monitoring.
- Data drift detection.
- Model retraining with updated customer data.
- Improved customer retention recommendations.

---

## 15. Author

**YOUR NAME**

Mesandu Gunawardhana

## License

