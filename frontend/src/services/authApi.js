import axios from 'axios';

// Configure Axios instance for API Calls
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true,
});

// Helper tp extract error messages from backend
const extractError = (error, fallback) => {
    const message = error.response?.data?.errors?.[0] || fallback;
    return new Error(message);
};

// Authentication API Calls
export const login = async (credentials) => {
    try {
        const response = await api.post('/auth/login', credentials);
        return response.data; // Expects {token, message }
    } catch (error) {
        throw extractError(error, 'Login failed');
    }
};

export const register = async (userData) => {
    try {
        const response = await api.post('/auth/register', userData);
        return response.data;
    } catch (error) {
        throw extractError(error, 'Registration failed');
    }
};

export const logout = async () => {
    try {
        const response = await api.post('/auth/logout');
        return response.data;
    } catch (error) {
        throw extractError(error, 'Logout failed');
    }
};


export const getMe = async () => {
    try {
        const response = await api.get('/auth/me');
        return response.data; // Expects { userId, name, email, role }
    } catch (error) {
        throw extractError(error, 'Failed to fetch user');
    }
};

export const verifyEmail = async (data) => {
    try {
        const response = await api.post('/auth/verify-email', data);
        return response.data;
    } catch (error) {
        throw extractError(error, 'OTP verification failed');
    }
};

export default {
    login,
    register,
    logout,
    getMe,
    verifyEmail,
};