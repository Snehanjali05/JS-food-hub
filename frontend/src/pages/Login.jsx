//import { login } from '../services/authApi';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
//import axios from 'axios';
import { toast } from 'react-toastify';
//import { useDispatch } from 'react-redux';
//import { setToken } from '../store/authSlice';
import { AuthContext } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';
import Input from '../components/Input';
import Button from '../components/Button';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';


// Validation schema
const schema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .email('Please enter a valid email ')
    .max(254, 'Email cannot exceed 254 characters'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});


function Login() {
  const { login: loginUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const response = await loginUser(data);

      if (response?.errors?.[0] === 'Please verify your email before logging in') {
        toast.error('Please verify your email');
        navigate('/verify-email', {state: {email: data.email } });
        return;
      }

      // Normal success flow
      toast.success('Login successful!');
      navigate('/profile');
    } catch (error) {
      toast.error(error.message || 'Failed to log in');
    }
  };

  

  return (
    <AuthForm title='Login' onSubmit={handleSubmit(onSubmit)}>
      <Input 
        label="Email"
        type="email"
        name="email"
        {...register('email')}
        error={errors.email?.message}
      />
      <Input
        label="Password"
        type="password"
        name="password"
        {...register('password')}
        error={errors.password?.message}
      />
      <Button loading={isSubmitting} disabled={isSubmitting}>
        Login
      </Button>
    </AuthForm>
  );


  
}



export default Login;