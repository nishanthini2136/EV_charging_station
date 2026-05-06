import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentFeature, setCurrentFeature] = useState(0);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      navigate('/home');
    }
  }, [user, navigate]);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: '📍',
      title: 'Find Nearest Stations',
      description: 'Locate EV charging stations near you with real-time availability'
    },
    {
      icon: '🔌',
      title: 'Easy Booking',
      description: 'Book your charging slot in advance and avoid waiting times'
    },
    {
      icon: '📱',
      title: 'Track Usage',
      description: 'Monitor your charging history and costs in one place'
    }
  ];

  const stats = [
    { number: '500+', label: 'Charging Stations' },
    { number: '10K+', label: 'Happy Users' },
    { number: '50+', label: 'Cities Covered' },
    { number: '99%', label: 'Uptime' }
  ];

  const handleGetStarted = () => {
    navigate('/login');
  };

  return (
    <div className="landing-container">
      {/* Animated Background */}
      <div className="background-elements">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
        <div className="floating-shape shape-5"></div>
        <div className="floating-shape shape-6"></div>
      </div>

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">EV Charge</span>
          </div>
          <div className="nav-links">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/signup" className="nav-link signup-link">Sign Up</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Power Your Journey with
              Smart EV Charging
            </h1>
            <p className="hero-description">
              Find, book, and manage EV charging stations across India. 
              Experience seamless electric vehicle charging with our intelligent platform.
            </p>
             <div className="hero-buttons">
               <button className="cta-button primary" onClick={handleGetStarted}>
                 <span className="button-icon">🚀</span>
                 Get Started
               </button>
             </div>
          </div>
          <div className="hero-visual">
            <div className="phone-mockup">
              <div className="phone-screen">
                <div className="mockup-map">
                  <div className="mockup-pin active"></div>
                  <div className="mockup-pin"></div>
                  <div className="mockup-pin"></div>
                  <div className="mockup-pin"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-container">
          {stats.map((stat, index) => (
            <div key={index} className="stat-item">
              <div className="stat-number">{stat.number}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2 className="section-title">Why Choose EV Charge?</h2>
            <p className="section-description">
              Experience the future of electric vehicle charging with our comprehensive platform
            </p>
          </div>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className={`feature-card ${currentFeature === index ? 'active' : ''}`}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Start Your EV Journey?</h2>
            <p className="cta-description">
              Join thousands of EV owners who trust EV Charge for their charging needs
            </p>
            <button className="cta-button primary large" onClick={handleGetStarted}>
              <span className="button-icon">⚡</span>
              Get Started Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-bottom">
            <p>&copy; 2024 EV Charge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
