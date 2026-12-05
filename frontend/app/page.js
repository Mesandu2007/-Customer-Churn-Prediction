
"use client";

import { useState } from "react";
import { predictCustomer } from "../services/predictionService";

const initialFormData = {
  customerID: "TEST001",
  gender: "Male",
  SeniorCitizen: "0",
  Partner: "Yes",
  Dependents: "No",
  tenure: "12",
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "DSL",
  OnlineSecurity: "No",
  OnlineBackup: "Yes",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "No",
  StreamingMovies: "No",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: "70.35",
  TotalCharges: "844.2",
};

const selectOptions = {
  gender: ["Male", "Female"],
  SeniorCitizen: [
    { value: "0", label: "No" },
    { value: "1", label: "Yes" },
  ],
  Partner: ["Yes", "No"],
  Dependents: ["Yes", "No"],
  PhoneService: ["Yes", "No"],
  MultipleLines: ["Yes", "No", "No phone service"],
  InternetService: ["DSL", "Fiber optic", "No"],
  OnlineSecurity: ["Yes", "No", "No internet service"],
  OnlineBackup: ["Yes", "No", "No internet service"],
  DeviceProtection: ["Yes", "No", "No internet service"],
  TechSupport: ["Yes", "No", "No internet service"],
  StreamingTV: ["Yes", "No", "No internet service"],
  StreamingMovies: ["Yes", "No", "No internet service"],
  Contract: ["Month-to-month", "One year", "Two year"],
  PaperlessBilling: ["Yes", "No"],
  PaymentMethod: [
    "Electronic check",
    "Mailed check",
    "Bank transfer (automatic)",
    "Credit card (automatic)",
  ],
};

function SelectField({ label, name, value, options, onChange }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-gray-800"
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-black outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {options.map((option) => {
          const optionValue =
            typeof option === "string" ? option : option.value;

          const optionLabel =
            typeof option === "string" ? option : option.label;

          return (
            <option
              key={optionValue}
              value={optionValue}
              className="bg-white text-black"
            >
              {optionLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = "text",
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-gray-800"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        step={type === "number" ? "any" : undefined}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-black placeholder:text-gray-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

export default function Home() {
  const [formData, setFormData] = useState(initialFormData);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const customerData = {
        ...formData,
        SeniorCitizen: Number(formData.SeniorCitizen),
        tenure: Number(formData.tenure),
        MonthlyCharges: Number(formData.MonthlyCharges),
        TotalCharges: Number(formData.TotalCharges),
      };

      const response = await predictCustomer(customerData);

      setResult(response);
    } catch (err) {
      console.error("Prediction error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to predict customer churn. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setResult(null);
    setError("");
  };

  const probability = result
    ? (result.churn_score * 100).toFixed(2)
    : "0.00";

  const riskStyles = {
    high: "bg-red-100 text-red-700 border-red-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    low: "bg-green-100 text-green-700 border-green-200",
  };

  const riskClass =
    riskStyles[result?.risk_level] || "bg-gray-100 text-gray-700";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-blue-600">
            Machine Learning Project
          </p>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Customer Churn Prediction
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Predict whether a telecom customer is likely to leave the
            company using our XGBoost machine learning model.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

          {/* Customer Form */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2 md:p-8">
            <div className="mb-7">
              <h2 className="text-xl font-bold text-gray-900">
                Customer Information
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Enter the customer's details to predict churn probability.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Personal Information */}
              <section>
                <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <InputField
                    label="Customer ID"
                    name="customerID"
                    value={formData.customerID}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Gender"
                    name="gender"
                    value={formData.gender}
                    options={selectOptions.gender}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Senior Citizen"
                    name="SeniorCitizen"
                    value={formData.SeniorCitizen}
                    options={selectOptions.SeniorCitizen}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Partner"
                    name="Partner"
                    value={formData.Partner}
                    options={selectOptions.Partner}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Dependents"
                    name="Dependents"
                    value={formData.Dependents}
                    options={selectOptions.Dependents}
                    onChange={handleChange}
                  />
                </div>
              </section>

              {/* Account Information */}
              <section>
                <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                  Account Information
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <InputField
                    label="Tenure (Months)"
                    name="tenure"
                    type="number"
                    value={formData.tenure}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Contract"
                    name="Contract"
                    value={formData.Contract}
                    options={selectOptions.Contract}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Paperless Billing"
                    name="PaperlessBilling"
                    value={formData.PaperlessBilling}
                    options={selectOptions.PaperlessBilling}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Payment Method"
                    name="PaymentMethod"
                    value={formData.PaymentMethod}
                    options={selectOptions.PaymentMethod}
                    onChange={handleChange}
                  />

                  <InputField
                    label="Monthly Charges"
                    name="MonthlyCharges"
                    type="number"
                    value={formData.MonthlyCharges}
                    onChange={handleChange}
                  />

                  <InputField
                    label="Total Charges"
                    name="TotalCharges"
                    type="number"
                    value={formData.TotalCharges}
                    onChange={handleChange}
                  />
                </div>
              </section>

              {/* Phone Services */}
              <section>
                <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                  Phone Services
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField
                    label="Phone Service"
                    name="PhoneService"
                    value={formData.PhoneService}
                    options={selectOptions.PhoneService}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Multiple Lines"
                    name="MultipleLines"
                    value={formData.MultipleLines}
                    options={selectOptions.MultipleLines}
                    onChange={handleChange}
                  />
                </div>
              </section>

              {/* Internet Services */}
              <section>
                <h3 className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                  Internet Services
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField
                    label="Internet Service"
                    name="InternetService"
                    value={formData.InternetService}
                    options={selectOptions.InternetService}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Online Security"
                    name="OnlineSecurity"
                    value={formData.OnlineSecurity}
                    options={selectOptions.OnlineSecurity}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Online Backup"
                    name="OnlineBackup"
                    value={formData.OnlineBackup}
                    options={selectOptions.OnlineBackup}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Device Protection"
                    name="DeviceProtection"
                    value={formData.DeviceProtection}
                    options={selectOptions.DeviceProtection}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Tech Support"
                    name="TechSupport"
                    value={formData.TechSupport}
                    options={selectOptions.TechSupport}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Streaming TV"
                    name="StreamingTV"
                    value={formData.StreamingTV}
                    options={selectOptions.StreamingTV}
                    onChange={handleChange}
                  />

                  <SelectField
                    label="Streaming Movies"
                    name="StreamingMovies"
                    value={formData.StreamingMovies}
                    options={selectOptions.StreamingMovies}
                    onChange={handleChange}
                  />
                </div>
              </section>

              {/* Error */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col gap-3 border-t border-gray-200 pt-6 sm:flex-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Predicting..." : "Predict Customer Churn"}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Prediction Result */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-xl font-bold text-gray-900">
              Prediction Result
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Machine learning analysis
            </p>

            {!result && !loading && (
              <div className="mt-8 rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
                  📊
                </div>

                <h3 className="font-semibold text-gray-800">
                  No Prediction Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Complete the customer form and click the prediction
                  button to see the results.
                </p>
              </div>
            )}

            {loading && (
              <div className="mt-10 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>

                <p className="mt-4 font-medium text-gray-700">
                  Analyzing customer data...
                </p>
              </div>
            )}

            {result && !loading && (
              <div className="mt-8 space-y-6">

                {/* Churn Probability */}
                <div className="rounded-xl bg-blue-50 p-6 text-center">
                  <p className="text-sm font-medium text-blue-700">
                    Churn Probability
                  </p>

                  <p className="mt-2 text-5xl font-bold text-blue-700">
                    {probability}%
                  </p>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-blue-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{
                        width: `${Number(probability)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Risk Level */}
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Risk Level
                  </p>

                  <span
                    className={`inline-block rounded-full border px-4 py-2 text-sm font-bold capitalize ${riskClass}`}
                  >
                    {result.risk_level} Risk
                  </span>
                </div>

                {/* Prediction */}
                <div>
                  <p className="mb-2 text-sm font-medium text-gray-500">
                    Prediction
                  </p>

                  <div
                    className={`rounded-xl p-4 ${
                      result.will_churn
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    <p className="text-lg font-bold">
                      {result.will_churn
                        ? "Customer Likely to Churn"
                        : "Customer Likely to Stay"}
                    </p>

                    <p className="mt-1 text-sm">
                      {result.will_churn
                        ? "This customer is predicted to leave the company."
                        : "This customer is predicted to remain with the company."}
                    </p>
                  </div>
                </div>

                {/* Customer ID */}
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-sm text-gray-500">
                    Customer ID
                  </p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {result.customerID || formData.customerID}
                  </p>
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-sm text-gray-400">
          Customer Churn Prediction System | Powered by XGBoost
        </footer>

      </div>
    </main>
  );
}
