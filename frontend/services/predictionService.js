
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

export const predictBatchCustomers = async (customers) => {
  const response = await api.post("/predict/batch", {
    customers,
  });

  return response.data;
};
