import React, { useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

// Lightweight toast utility without external dependencies
function showToast(message, variant = 'success') {
  try {
    const toast = document.createElement('div');
    const isSuccess = variant === 'success';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.style.position = 'fixed';
    toast.style.right = '20px';
    toast.style.bottom = '20px';
    toast.style.zIndex = '2147483647';
    toast.style.padding = '12px 16px';
    toast.style.borderRadius = '10px';
    toast.style.fontSize = '14px';
    toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
    toast.style.color = isSuccess ? '#065f46' : '#991b1b';
    toast.style.background = isSuccess ? '#ecfdf5' : '#fef2f2';
    toast.style.border = `1px solid ${isSuccess ? '#a7f3d0' : '#fecaca'}`;
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '8px';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 200ms ease, transform 200ms ease';

    const icon = document.createElement('span');
    icon.textContent = isSuccess ? '✅' : '⚠️';
    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    document.body.appendChild(toast);

    // enter
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    // auto-dismiss
    const ttl = 3000;
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => {
        if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, ttl);
  } catch (_) {
    // final fallback
    alert(message);
  }
}

const BookingModal = ({ station, isOpen, onClose, onBookingSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    startTime: '',
    endTime: '',
    vehicleType: '',
    connectorType: 'Type 2',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const vehicleTypes = [
    'Tesla Model 3',
    'Tesla Model S',
    'Tesla Model X',
    'Tesla Model Y',
    'Nissan Leaf',
    'BMW i3',
    'Audi e-tron',
    'Jaguar I-PACE',
    'Hyundai Kona Electric',
    'Kia e-Niro',
    'MG ZS EV',
    'Tata Nexon EV',
    'Mahindra eVerito',
    'Other'
  ];

  const connectorTypes = [
    'Type 2',
    'CCS',
    'CHAdeMO',
    'Tesla Supercharger',
    'AC Slow'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateDuration = () => {
    if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01T${formData.startTime}`);
      const end = new Date(`2000-01-01T${formData.endTime}`);
      const diffMs = end - start;
      const diffMins = Math.round(diffMs / (1000 * 60));
      return diffMins > 0 ? diffMins : 0;
    }
    return 0;
  };

  const calculateEstimatedCost = () => {
    const duration = calculateDuration();
    return duration * 10; // ₹10 per minute
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!user) {
      setError('You must be logged in to book a station');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const duration = calculateDuration();
      if (duration <= 0) {
        throw new Error('End time must be after start time');
      }

      // Create booking data
      const bookingData = {
        station: {
          id: station.id,
          title: station.title,
          address: station.address,
          town: station.town,
          state: station.state,
          lat: station.lat,
          lon: station.lon,
          operators: station.operators,
          distance: station.distance
        },
        startTime: new Date().toISOString().split('T')[0] + 'T' + formData.startTime,
        endTime: new Date().toISOString().split('T')[0] + 'T' + formData.endTime,
        vehicleType: formData.vehicleType,
        connectorType: formData.connectorType,
        notes: formData.notes
      };

      console.log('Sending booking request:', bookingData); // Debug log
      const response = await api.post('/api/bookings', bookingData);
      
      if (response.data) {
        onBookingSuccess(response.data.booking);
        showToast('Station booked successfully!', 'success');
        onClose();
        // Reset form
        setFormData({
          startTime: '',
          endTime: '',
          vehicleType: '',
          connectorType: 'Type 2',
          notes: ''
        });
      }
    } catch (err) {
      console.error('Booking error:', err); // Debug log
      setError(err.response?.data?.message || 'Failed to create booking');
      showToast(err.response?.data?.message || 'Failed to create booking', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{ margin: 0, color: '#0f172a' }}>Book Charging Station</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#64748b'
            }}
          >
            ×
          </button>
        </div>

        {/* Station Info */}
        <div style={{
          backgroundColor: '#f8fafc',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>
            {station.title || 'EV Station'}
          </h3>
          <p style={{ margin: '0 0 4px 0', color: '#475569' }}>
            {[station.address, station.town, station.state].filter(Boolean).join(', ')}
          </p>
          {station.operators && (
            <p style={{ margin: '0 0 4px 0', color: '#475569' }}>
              Operator: {station.operators}
            </p>
          )}
          {station.distance && (
            <p style={{ margin: '0', color: '#10b981', fontWeight: '600' }}>
              📍 {station.distance.toFixed(1)} km away
            </p>
          )}
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Vehicle Type *
            </label>
            <select
              name="vehicleType"
              value={formData.vehicleType}
              onChange={handleInputChange}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            >
              <option value="">Select your vehicle</option>
              {vehicleTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Connector Type
            </label>
            <select
              name="connectorType"
              value={formData.connectorType}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            >
              {connectorTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '500',
                color: '#374151'
              }}>
                Start Time *
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '500',
                color: '#374151'
              }}>
                End Time *
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleInputChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          {/* Duration and Cost Display */}
          {(formData.startTime && formData.endTime) && (
            <div style={{
              backgroundColor: '#f0fdf4',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '14px'
            }}>
              <div style={{ color: '#166534' }}>
                <strong>Duration:</strong> {calculateDuration()} minutes
              </div>
              <div style={{ color: '#166534' }}>
                <strong>Estimated Cost:</strong> ₹{calculateEstimatedCost()}
              </div>
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              color: '#374151'
            }}>
              Additional Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Any special requirements or notes..."
              rows={3}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                background: 'white',
                color: '#374151',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: loading ? '#9ca3af' : '#3b82f6',
                color: 'white',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              {loading ? 'Booking...' : 'Book Station'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
