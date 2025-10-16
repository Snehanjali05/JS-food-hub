import { Outlet } from 'react-router-dom';
import Header from './Header';
import AppToastContainer from './ToastContainer';

function Layout() {
    return (
        <div className='flex flex-col min-h-screen bg-gray-100'>
            <Header />
            <main className='flex-grow container mx-auto p-4'>
                <Outlet />
            </main>

            <AppToastContainer/>
        </div>
    );
}

export default Layout