
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, UserRoundPlus } from 'lucide-react';
import OAuth from '../components/OAuth';

export default function SignUp() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || 'Unable to create your account.'
        );
      }

      setSuccessMessage(
        'Account created successfully. Taking you to sign in...'
      );

      window.setTimeout(() => navigate('/sign-in'), 900);
    } catch (error) {
      setErrorMessage(
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div>
          <span className="eyebrow">Make yourself at home</span>
          <h2>Find a place for the life you are building.</h2>
          <p>
            Create an account to save your details, publish listings,
            and connect with people searching for a home.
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
            <UserRoundPlus size={22} />
          </div>

          <h1>Create your account</h1>
          <p>Create an account to manage your profile and property listings.</p>

          <div className="form-field">
            <label htmlFor="username">Full name / username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              required
              value={formData.username}
              onChange={(event) =>
                setFormData({
                  ...formData,
                  username: event.target.value,
                })
              }
              placeholder="Your name"
            />
          </div>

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
              autoComplete="new-password"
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

          {successMessage && (
            <div className="form-success" role="status">
              {successMessage}
            </div>
          )}

          <button
            className="btn-primary auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account'}
            {!loading && <ArrowRight size={16} />}
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <OAuth />

          <div className="auth-switch">
            Already have an account? <Link to="/sign-in">Sign in</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
