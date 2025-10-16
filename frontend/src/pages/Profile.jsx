import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';



function Profile() {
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
      <div className='min-h-screen flex items-center justify-center bg-gray-100'>
        <p className='text-center text-gray-500'>Loading...</p>
      </div>
    );
  }


  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100 py-6 sm:py-12'>
      <div className='w-full max-w-md bg-white rounded-lg shadow-lg p-6 sm:p-8'>
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-600 mb-6 text-center">User Profile</h1>
        <div className='space-y-4'>
          <div className="flex flex-col">
            <span className='font-medium text-gray-700'>Name:</span>{' '}
            <span className='text-gray-900'>{user.name}</span>
          </div>
          <div className="flex flex-col">
            <span className='font-medium text-gray-700'>Email:</span>{' '}
            <span className='text-gray-900'>{user.email}</span>
          </div>
          <div className="flex flex-col">
            <span className='font-medium text-gray-700'>Role:</span>{' '}
            <span className='text-gray-900 capitalize'>{user.role}</span>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;