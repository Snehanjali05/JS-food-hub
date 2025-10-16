import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
//import { toast } from 'react-toastify';
//import { register as registerUser } from '../services/authApi';
import AuthForm from '../components/AuthForm';
import Input from '../components/Input';
import Button from '../components/Button';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom'; 



// Validation schema
const schema = yup.object({
  fullName: yup
    .string()
    .required('Full Name is required')
    .min(2, 'Full Name must be at least 2 characters')
    .max(50, 'Full Name cannot exceed 50 characters')
    .matches(/^[A-Za-z ]+$/, 'Full Name must contain only letters and spaces'),
  email: yup
    .string()
    .required('Email is required')
    .email('Please enter a valid email')
    .max(254, 'Email cannot exceed 254 characters'),
  phone: yup
    .string()
    .required('Phone number is required')
    .matches(
      /^\+?\d{10,}$/,
      'Phone number must be 10 digits (India) or follow E.164 format (e.g., +1234567890)',
    ),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      'Password must include 1 uppercase, 1 lowercase, 1 number, 1 special character',
    ),
  confirmPassword: yup
    .string()
    .required('Confirm Password is required')
    .oneOf([yup.ref('password')], 'Passwords must match'),
});


function Register() {
  const { register:registerUser } = useContext(AuthContext);
  const navigate = useNavigate(); 
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    const { fullName, email, phone, password } = data;

    try {
      await registerUser({ name: fullName, email, phone, password });
      navigate('/verify-email', { state: { email } });
    } catch (error) {
      console.error('Registration failed:', error);
    }

  };

  return (
    <AuthForm title="Register" onSubmit={handleSubmit(onSubmit)}>
      <Input
        label="Full Name"
        type="text"
        name="fullName"
        {...register('fullName')}
        error={errors.fullName?.message}
      />
      <Input
        label="Email"
        type="email"
        name="email"
        {...register('email')}
        error={errors.email?.message}
      />
      <Input
        label="Phone"
        type="tel"
        name="phone"
        {...register('phone')}
        error={errors.phone?.message}
      />
      <Input
        label="Password"
        type="password"
        name="password"
        {...register('password')}
        error={errors.password?.message}
      />
      <Input
        label="Confirm Password"
        type="password"
        name="confirmPassword"
        {...register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />
      <Button loading={isSubmitting} disabled={isSubmitting}>
        Register
      </Button>
    </AuthForm>
  );
}

export default Register;