import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

function AdminDashboard() {
  const { user, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  if (!isLoading && !user) {
    navigate('/login');
    return null;
  }

  // Show loading state while fetching user data
  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <p className="text-center text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-6 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-600 mb-6 text-center"> Admin Dashboard </h1>
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-700">Welcome,  {user.name}!</h2>
          <p className="text-gray-600">
            This is the admin dashboard for JS Food Hub. Functionality to manage users, orders, and menu items will be added here.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;