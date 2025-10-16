//import {BrowserRouter,Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
//import { store } from '../store';
import Layout from './Layout';
import Home from '../pages/Home';
import Menu from '../pages/Menu';
import Offers from '../pages/Offers';
import Reserve from '../pages/Reserve';
import Cart from '../pages/Cart';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import Dashboard from '../pages/Admin/Dashboard';
import { Routes, Route } from 'react-router-dom';

function App() {
    return (
        // <div className='flex items-center justify-center h-screen bg-gray-100'>
            //<Provider store={store}>
                //<BrowserRouter>
                    <Routes>
                        <Route path='/' element={<Layout/>} >
                            <Route index element={<Home/>} />
                            <Route path="/menu" element={<Menu />} />
                            <Route path="/offers" element={<Offers />} />
                            <Route path="/reserve" element={<Reserve />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path='/login' element={<Login/>} />
                            <Route path='/register' element={<Register/>} />
                            <Route path='/profile' element={<Profile/>} />
                            <Route path='admin/dashboard' element={<Dashboard/>} />
                        </Route>
                    </Routes>
                //</BrowserRouter>
            //</Provider>
        // </div>
    );
}

export default App;