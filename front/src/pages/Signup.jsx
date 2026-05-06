import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './auth.css';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(name, email, password);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleInputBlur = () => {
    setFocusedField('');
  };

  return (
    <div className="auth-container">
      {/* Animated Background Elements */}
      <div className="background-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-container">
            <div className="logo-icon">⚡</div>
            <h2>Create Account</h2>
          </div>
          <p className="subtitle">Join the EV platform</p>
        </div>

        {error && (
          <div className="error">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className={`field ${focusedField === 'name' ? 'focused' : ''}`}>
            <label>Full Name</label>
            <div className="input-container">
              <span className="input-icon">👤</span>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                onFocus={() => handleInputFocus('name')}
                onBlur={handleInputBlur}
                required 
                placeholder="Your full name" 
              />
            </div>
          </div>

          <div className={`field ${focusedField === 'email' ? 'focused' : ''}`}>
            <label>Email Address</label>
            <div className="input-container">
              <span className="input-icon">📧</span>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                onFocus={() => handleInputFocus('email')}
                onBlur={handleInputBlur}
                required 
                placeholder="you@example.com" 
              />
            </div>
          </div>

          <div className={`field ${focusedField === 'password' ? 'focused' : ''}`}>
            <label>Password</label>
            <div className="input-container">
              <span className="input-icon">🔒</span>
              <input 
                type={showPassword ? 'text' : 'password'} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                onFocus={() => handleInputFocus('password')}
                onBlur={handleInputBlur}
                required 
                placeholder="Create a strong password" 
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button className={`primary ${loading ? 'loading' : ''}`} type="submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : (
              <>
                <span className="button-icon">🚀</span>
                Sign Up
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p className="switch">
            Already have an account? <Link to="/login" className="link">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
