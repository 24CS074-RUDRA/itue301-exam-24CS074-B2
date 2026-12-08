import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Phone, User, Stethoscope } from 'lucide-react';
import { loginUser, registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateForm = () => {
    if (!formData.email.trim() || !formData.password.trim()) {
      return 'Email and password are required.';
    }

    if (isRegisterMode) {
      if (!formData.name.trim()) {
        return 'Full name is required.';
      }
      if (!/^\d{10}$/.test(formData.phone.trim())) {
        return 'Phone number must be exactly 10 digits.';
      }
      if (formData.password.length < 6) {
        return 'Password must be at least 6 characters.';
      }
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        await registerUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.trim(),
        });
        setSuccessMessage('Registration successful! Please sign in with your credentials.');
        setIsRegisterMode(false);
        setFormData((prev) => ({ ...prev, password: '' }));
      } else {
        const res = await loginUser({
          email: formData.email.trim(),
          password: formData.password,
        });
        const { token: authToken, user } = res.data;
        login(user, authToken);
        navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (registerMode) => {
    setIsRegisterMode(registerMode);
    setError('');
    setSuccessMessage('');
  };

  return (
    <section className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <Stethoscope size={28} />
          </div>
          <h1>MediSlot Clinic</h1>
          <p className="subtitle">
            {isRegisterMode
              ? 'Create a patient account to book clinic visits'
              : 'Sign in to manage your clinic appointments'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${!isRegisterMode ? 'active' : ''}`}
            onClick={() => toggleMode(false)}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${isRegisterMode ? 'active' : ''}`}
            onClick={() => toggleMode(true)}
          >
            Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-icon-wrap">
                <User size={18} className="input-icon" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon-wrap">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number (10 digits)</label>
              <div className="input-icon-wrap">
                <Phone size={18} className="input-icon" />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="9876543210"
                  maxLength={10}
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading
              ? isRegisterMode
                ? 'Creating Account...'
                : 'Signing In...'
              : isRegisterMode
                ? 'Create Patient Account'
                : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default LoginPage;
