
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowRight, KeyRound } from 'lucide-react';
import {
  signInFailure,
  signInStart,
  signInSuccess,
} from '../redux/user/userSlice';
import OAuth from '../components/OAuth';

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setLoading(true);
    dispatch(signInStart());

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || 'Unable to sign in.');
      }

      dispatch(signInSuccess(data));
      navigate('/profile');
    } catch (error) {
      setErrorMessage(
        error.message || 'Something went wrong. Please try again.'
      );
      dispatch(signInFailure(error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div>
          <span className="eyebrow">Welcome back</span>
          <h2>Your next chapter starts with the right address.</h2>
          <p>
            Sign in to manage your profile, publish a property,
            and keep your search moving.
          </p>
        </div>
      </section>

      <section className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 48,
              height: 48,
              borderRadius: 14,
              background: '#edf1ed',
              color: '#173440',
              marginBottom: 22,
            }}
          >
            <KeyRound size={22} />
          </div>

          <h1>Welcome back</h1>
          <p>Sign in to manage your profile and property listings.</p>

          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  email: event.target.value,
                })
              }
              placeholder="you@example.com"
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              minLength={8}
              required
              value={formData.password}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  password: event.target.value,
                })
              }
              placeholder="At least 8 characters"
            />
          </div>

          {errorMessage && (
            <div className="form-error" role="alert">
              {errorMessage}
            </div>
          )}

          <button
            className="btn-primary auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <ArrowRight size={16} />}
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <OAuth />

          <div className="auth-switch">
            New to Ikrash Real Estate? <Link to="/sign-up">Create an account</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
