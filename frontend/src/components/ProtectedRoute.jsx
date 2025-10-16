import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';


function ProtectedRoute() {
    const { user, isLoading } = useContext(AuthContext);
    const location = useLocation();

    // Show loading state while fetching user data
    if (isLoading) {
        return (
            <div className='container mx-auto p-4'>
                <p className='text-center text-gray-500'> Loading...</p>
            </div>
        );
    }

    // Redirect to login with original URL in state if not authenticated
    if (!user) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    // Redirect non-admin users to homepage for /admin/dashboard
    if (location.pathname === '/admin/dashboard' && user.role !== 'admin') {
        return <Navigate to='/' replace />;
    }

    // Render child routes for authenticated users
    return <Outlet />;
}

export default ProtectedRoute;