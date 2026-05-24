import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor - keep ApiResponse structure
api.interceptors.response.use(
  (response) => response.data, // returns { success, data, message }
  (error) => {
    const message = error.response?.data?.message || '请求失败，请稍后重试';
    console.error('[API Error]', message);
    return Promise.reject(error);
  },
);
