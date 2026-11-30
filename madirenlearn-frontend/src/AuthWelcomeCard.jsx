import React, { useState } from 'react';
import { FaGraduationCap, FaEye, FaEyeSlash } from 'react-icons/fa';
import { API_BASE, apiFetch } from './api';

export default function AuthWelcomeCard({
  onAuthenticated,
  mascotSrc = '/mascot-wave.gif',
}) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const response = await apiFetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error || data.message || 'Authentication failed. Please check your details.'
        );
      }

      if (typeof onAuthenticated === 'function') {
        onAuthenticated(data);
      }
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot reach the server right now. Please check your connection and try again.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-auth-backdrop">
      <div className="ml-auth-split-card">
        {/* Left Animated Mascot Panel */}
        <div className="ml-auth-mascot-pane">
          <img
            src={mascotSrc}
            alt="MadirenLearn AI Mascot"
            className="ml-auth-mascot-media"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="ml-auth-mascot-overlay">
            <h2>
              EXPLORE.
              <br />
              LEARN. GROW.
            </h2>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="ml-auth-form-pane">
          <div className="ml-auth-brand">
            <div className="ml-auth-brand-badge">
              <FaGraduationCap />
            </div>
            <span>MADIRENLEARN AI</span>
          </div>

          <h1 className="ml-auth-title">
            {mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
          </h1>
          <p className="ml-auth-subtitle">
            {mode === 'login'
              ? 'Enter your email and password to access your study space'
              : 'Join MadirenLearn AI to start learning, revising, and growing'}
          </p>

          {error && <div className="ml-auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="ml-auth-form">
            {mode === 'register' && (
              <div className="ml-field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="ml-field">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="ml-field">
              <label>Password</label>
              <div className="ml-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="ml-eye-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div className="ml-auth-row">
                <label className="ml-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="ml-link-btn"
                  onClick={() => setError('Please contact your instructor or create a new student account.')}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button type="submit" className="ml-auth-submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          <p className="ml-auth-switch">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('register');
                  }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}