import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { authAPI } from '../services/api';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import AuthButton from '../components/auth/AuthButton';
import AuthAlert from '../components/auth/AuthAlert';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Load remembered email on mount if previously saved
  useEffect(() => {
    const savedEmail = localStorage.getItem('archmind_remembered_email');
    if (savedEmail) {
      setFormData((prev) => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;
    if (loading) return;

    setLoading(true);

    try {
      const payload = {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      const { data } = await authAPI.login(payload);

      // Safe remember-me handling (stores only email address, NEVER passwords)
      if (rememberMe) {
        localStorage.setItem('archmind_remembered_email', payload.email);
      } else {
        localStorage.removeItem('archmind_remembered_email');
      }

      // Preserve existing token handling & user session
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Redirect directly to dashboard
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please verify your credentials and try again.';
      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="login">
      <div className="space-y-6">
        {/* Form Heading */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white tracking-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to continue to your ArchMind workspace.
          </p>
        </div>

        {/* Server Error Alert */}
        {serverError && <AuthAlert type="error" message={serverError} />}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <AuthInput
            id="login-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: null });
            }}
            icon={Mail}
            error={errors.email}
            autoComplete="email"
            disabled={loading}
            required
          />

          <div className="space-y-2">
            <PasswordInput
              id="login-password"
              name="password"
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value });
                if (errors.password) setErrors({ ...errors, password: null });
              }}
              error={errors.password}
              autoComplete="current-password"
              disabled={loading}
              required
            />

            {/* Remember Me Toggle */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-400 hover:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-primary-500 focus:ring-primary-500/20 focus:ring-offset-0"
                  disabled={loading}
                />
                <span>Remember my email</span>
              </label>
            </div>
          </div>

          <AuthButton
            type="submit"
            loading={loading}
            loadingText="Signing in..."
            className="mt-2"
          >
            <span>Sign In to ArchMind</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </AuthButton>
        </form>

        {/* Link to Registration */}
        <div className="pt-4 border-t border-slate-800/80 text-center text-sm text-slate-400">
          New to ArchMind?{' '}
          <Link
            to="/signup"
            className="font-medium text-primary-400 hover:text-primary-300 hover:underline transition-colors"
          >
            Create an account
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
