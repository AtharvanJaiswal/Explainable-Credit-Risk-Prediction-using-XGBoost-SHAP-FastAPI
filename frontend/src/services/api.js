import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Send form data to the prediction endpoint.
 * @param {Object} data - Form fields
 * @returns {Promise<{ risk: number, probability: number, top_reasons: string[] }>}
 */
export async function predictRisk(data) {
  const payload = {
    rev_util: parseFloat(data.rev_util),
    age: parseInt(data.age, 10),
    late_30_59: parseInt(data.late_30_59, 10),
    late_60_89: parseInt(data.late_60_89, 10),
    late_90: parseInt(data.late_90, 10),
    debt_ratio: parseFloat(data.debt_ratio),
    monthly_inc: parseFloat(data.monthly_inc),
    open_credit: parseInt(data.open_credit, 10),
    real_estate: parseInt(data.real_estate, 10),
    dependents: parseInt(data.dependents, 10),
  };

  const response = await apiClient.post('/predict', payload);
  return response.data;
}

export default apiClient;
