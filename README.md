## 🚀 **Explainable AI for Credit Risk Prediction**

This project implements an **end-to-end Explainable AI (XAI) system** for credit risk prediction using a hybrid machine learning approach. It combines the predictive power of **XGBoost** with the interpretability of **Logistic Regression (stacking)** and integrates **SHAP (SHapley Additive exPlanations)** to provide transparent, feature-level insights for every prediction.

The system is deployed as a **FastAPI backend** and connected to a **React-based interactive dashboard**, enabling real-time predictions, visual explanations, and “what-if” analysis.

---

## 🎯 **Key Features**

* 🔥 Hybrid ML Model (XGBoost + Logistic Regression - Stacking)
* 📊 Explainable AI using SHAP (local + global interpretability)
* ⚡ FastAPI backend for real-time predictions
* 🎨 Interactive React dashboard
* 🎯 Risk probability + classification (Low / Medium / High)
* 📉 Feature impact visualization (SHAP-style charts)
* 🎛️ What-if simulation using sliders
* 💡 Actionable recommendations based on model explanations

---

## 🧠 **Tech Stack**

* **Backend:** Python, FastAPI, Uvicorn
* **Machine Learning:** XGBoost, Scikit-learn
* **Explainability:** SHAP
* **Frontend:** React, Tailwind CSS, Recharts
* **Data Processing:** Pandas, NumPy

---

## 📊 **Model Performance**

* Accuracy: ~0.77
* Precision: ~0.78
* Recall: ~0.75
* F1 Score: ~0.77
* ROC-AUC: ~0.85
* KS Statistic: ~0.55
* Gini Coefficient: ~0.70

---

## 🔍 **How It Works**

1. Input financial data (income, debt, delinquency, etc.)
2. Preprocessing + feature engineering
3. Hybrid model predicts risk probability
4. SHAP explains feature contributions
5. API returns prediction + explanation
6. Frontend visualizes results + allows simulation

---

## 📦 **Project Structure**

```bash
credit-risk-xai/
│
├── model/        # ML pipeline (training, preprocessing)
├── backend/      # FastAPI server
├── frontend/     # React dashboard
├── artifacts/    # saved models & explainer
├── data/         # dataset
```

---

## ▶️ **Run Locally**

### Backend

```bash
cd backend
python -m uvicorn app:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 💡 **Applications**

* Credit scoring for banks & NBFCs
* Loan approval systems
* Fintech risk analysis platforms
* Explainable decision-support tools

---

## 🏆 **Highlights**

✔ Combines accuracy + interpretability
✔ Real-time explainable predictions
✔ Interactive decision-making system
✔ Production-ready architecture

---

## 📌 **Future Improvements**

* Bias & fairness analysis
* Model deployment (AWS / Docker)
* Real-time financial data integration
* Advanced SHAP visualizations

---

## ⭐ **If you like this project**

Give it a ⭐ and feel free to contribute!

---


