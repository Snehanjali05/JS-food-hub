import { NavLink, useNavigate } from 'react-router-dom';
//import { useSelector, useDispatch} from 'react-redux';
//import { toast } from 'react-toastify';
//import { clearToken } from '../store/authSlice';
//import { logout } from '../services/authApi';
import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';


export default function Header () {
    const { user, isLoading,logoutUser } = useContext(AuthContext);
    //const dispatch = useDispatch();
    const navigate = useNavigate();
    //const token = useSelector((state) => state.auth.token);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    //console.log(token)

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await logoutUser();
            //dispatch(clearToken());
            //toast.success('Logged out successfully!');
            navigate('/login');
        }   catch (error) {
            //toast.error(error?.message || 'Logout failed');
            //dispatch(clearToken()); // Clear state even if API fails
            navigate('/login');
        }   finally {
            setIsLoggingOut(false);
        }
    };


    // Show loading state during /api/me fetch
    if (isLoading) {
        return (
            <header className='bg-blue-600 text-white p-4'>
                <div className='container mx-auto flex justify-between items-center'>
                    <div className='flex items-center'>
                        <div className='h-10 w-10 mr-2 bg-gray-300 animate-pulse rounded'></div>
                        <h1 className='text-2xl font-bold'> JS FOOD HUB </h1>
                    </div>
                    <nav className="space-x-4">
                        <span className="inline-block w-20 h-6 bg-gray-300 animate-pulse rounded"></span>
                    </nav>
                </div>
            </header>
        );
    }

    return (
        <header className='bg-blue-600 text-white p-4 shadow-md'>
            <div className='container mx-auto flex justify-between items-center px-4'>
                <div className='flex items-center space-x-3'>
                    <img 
                    src='/logo.png'
                    alt='JS Food Hub Logo'
                    className='h-8 w-8'
                    />
                    <h1 className='text-xl font-bold'> JS FOOD HUB </h1>
                </div>

                {/* Hamburger button for mobile & tablet */}
                <button 
                    className='block lg:hidden focus:outline-none'
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label='Toggle menu'
                >
                    <svg
                        className='w-6 h-6'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                        xmlns='https://www.w3.org/2000/svg'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth='2'
                            d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}    
                        />
                    </svg>
                </button>

                {/* Navbar links */}

                <nav 
                    className={`${
                        isMenuOpen ? 'flex' : 'hidden'
                    } 
                    lg:flex
                    flex-col lg:flex-row 
                    absolute lg:static top-16 left-0
                    w-full lg:w-auto
                    bg-blue-600 lg:bg-transparent 
                    p-4 lg:p-0 z-10`}
                >
                    <ul className='flex flex-col lg:flex-row gap-4 lg:gap-8 text-lg font-medium'>
                        <li>
                            <NavLink
                                to='/'
                                className={({ isActive }) => 
                                    `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                }
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Home
                            </NavLink>
                        </li>

                        <li>
                            <NavLink
                                to='/menu'
                                className={({ isActive }) => 
                                    `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                }
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Menu
                            </NavLink>
                        </li>

                        <li>
                            <NavLink
                                to='/offers'
                                className={({ isActive }) => 
                                    `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                }
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Offers
                            </NavLink>
                        </li>

                        <li>
                            <NavLink
                                to='/reserve'
                                className={({ isActive }) => 
                                    `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                }
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Reserve a Table
                            </NavLink>
                        </li>

                        <li>
                            <NavLink
                                to='/cart'
                                className={({ isActive }) => 
                                    `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                }
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Cart
                            </NavLink>
                        </li>

                        {user ? (
                            <>
                                <li>
                                    <NavLink
                                        to="/profile"
                                        className={({ isActive }) => 
                                            `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                        }
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Profile 
                                    </NavLink>
                                </li>

                                <li>
                                    {user.role === 'admin' && (
                                        <NavLink
                                            to='/admin/dashboard'
                                            className={({ isActive }) => 
                                                `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                            }
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Admin Dashboard
                                        </NavLink>
                                    )}
                                </li>
                                
                                <li>
                                    <button 
                                        onClick={() => {
                                            handleLogout();
                                            setIsMenuOpen(false);
                                        }}
                                        disabled={isLoggingOut}
                                        className={`focus:outline-none ${
                                            isLoggingOut ? 'text-gray-400 cursor-not-allowed' : 'hover:text-yellow-300'
                                        }`}
                                    >
                                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                                    </button>
                                </li>
                            </>
                        ) : (
                            <>
                                <li>
                                    <NavLink
                                        to='/login'
                                        className={({ isActive }) => 
                                            `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                        }
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Login
                                    </NavLink>
                                </li>

                                <li>
                                    <NavLink
                                        to='/register'
                                        className={({ isActive }) => 
                                            `hover:text-yellow-300 ${isActive ? 'text-yellow-300 font-semibold' : ''}`
                                        }
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Register
                                    </NavLink>
                                </li>
                            </>
                        )}

                    </ul>
                </nav>
            </div>

        </header>
    );

}

