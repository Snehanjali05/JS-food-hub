//import { BrowserRouter,Routes, Route } from 'react-router-dom';
//import { Provider } from 'react-redux';
//import { store } from './store';
import Layout from './components/Layout';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Offers from './pages/Offers';
import Reserve from './pages/Reserve';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/Admin/AdminDashboard';
//import { AuthProvider } from './context/AuthContext';
import VerifyEmail from './pages/VerifyEmail';



function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />} >
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="offers" element={<Offers />} />
        <Route path="reserve" element={<Reserve />} />
        <Route path="cart" element={<Cart />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="verify-email" element={<VerifyEmail/>} />
        <Route element={<ProtectedRoute />} >
          <Route path="profile" element={<Profile/>} />
          <Route path="admin/dashboard" element={<AdminDashboard/>} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;