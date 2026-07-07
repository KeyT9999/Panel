import axios from 'axios';

// Pre-configured Axios instance for API calls
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Typed API Client methods
export const api = {
  /**
   * Log in user
   */
  async login(body: Record<string, any>) {
    const response = await apiClient.post('/auth/login', body);
    if (response.data?.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken || '');
    }
    return response.data;
  },

  /**
   * Log out user
   */
  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },

  /**
   * Get current user profile
   */
  async getMe() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  /**
   * Get credit balance
   */
  async getCredits() {
    const response = await apiClient.get('/credits/balance');
    return response.data;
  },

  /**
   * Upload an image file blob to local storage
   */
  async uploadImage(blob: Blob, fileName = 'input.png') {
    const formData = new FormData();
    formData.append('file', blob, fileName);

    const response = await apiClient.post('/images/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Create a new AI job
   */
  async createJob(body: { type: string; model: string; prompt: string; inputImageUrl?: string }) {
    const response = await apiClient.post('/jobs/create', body);
    return response.data;
  },

  /**
   * Retrieve job status by ID
   */
  async getJob(jobId: string) {
    const response = await apiClient.get(`/jobs/${jobId}`);
    return response.data;
  },
};

export default apiClient;
