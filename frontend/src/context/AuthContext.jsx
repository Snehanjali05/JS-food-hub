import { createContext, useState, useEffect } from "react";
import { toast } from 'react-toastify';
import { getMe, login, logout, register } from '../services/authApi';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch user on app load
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userData = await getMe();
                setUser(userData);
            } catch (error) {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, []);

    const loginUser = async (credentials) => {
        try {
            const response = await login(credentials);

            // check if the email is not verified
            if (response.user && !response.user.isEmailVerified) {
                toast.info('Please verify your email before logging in');
                // Redirect user to verify-email page
                return { redirectToVerify: true, email: response.user.email };
            }

            if (response.user && response.token) {
                setUser(response.user);
                toast.success('Login successful!');
                return response;
            }

        } catch (error) {
            toast.error(error || 'Login Failed!');
            throw error;
        }
    };


    const logoutUser = async () => {
        try {
            await logout();
            setUser(null);
            toast.success('Logged out successfully!');
        } catch (error) {
            toast.error('Logout failed');
            throw error;
        }
    };


    const registerUser = async (userData) => {
        try {
            const response = await register(userData)
            toast.success('Registration successful! PLease check your email for verification');
            return response;
        } catch (error) {
            toast.error(error || 'Registration failed!');
            throw error;
        }
    };

    const value = {
        user,
        setUser,
        isLoading,
        login: loginUser,
        logout: logoutUser,
        register: registerUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};