import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const BookingHistory = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchBookings();
    }
  }, [isOpen]);

  const fetchBookings = async () => {
    if (!user) {
      setError('You must be logged in to view bookings');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const response = await api.get('/api/bookings/my-bookings');
      setBookings(response.data.bookings);
    } catch (err) {
      console.error('Fetch bookings error:', err); // Debug log
      setError('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      active: '#10b981',
      completed: '#059669',
      cancelled: '#dc2626'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      active: '🔌',
      completed: '✅',
      cancelled: '❌'
    };
    return icons[status] || '❓';
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.delete(`/api/bookings/${bookingId}`, {
        data: { cancellationReason: 'Cancelled by user' }
      });
      fetchBookings(); // Refresh the list
    } catch (err) {
      alert('Failed to cancel booking');
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await api.patch(`/api/bookings/${bookingId}/status`, {
        status: newStatus
      });
      fetchBookings(); // Refresh the list
    } catch (err) {
      alert('Failed to update booking status');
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
        maxWidth: '800px',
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
          <h2 style={{ margin: 0, color: '#0f172a' }}>My Bookings</h2>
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

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '18px', color: '#64748b' }}>Loading bookings...</div>
          </div>
        ) : error ? (
          <div style={{
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            ⚠️ {error}
          </div>
        ) : bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '18px', color: '#64748b' }}>No bookings found</div>
            <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '8px' }}>
              Book a charging station to see your reservations here
            </div>
          </div>
        ) : (
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {bookings.map((booking) => (
              <div key={booking._id} style={{
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '12px',
                backgroundColor: '#fafafa'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px 0', color: '#0f172a' }}>
                      {booking.station.title || 'EV Station'}
                    </h3>
                    <p style={{ margin: '0 0 4px 0', color: '#475569', fontSize: '14px' }}>
                      {[booking.station.address, booking.station.town, booking.station.state]
                        .filter(Boolean).join(', ')}
                    </p>
                    {booking.station.distance && (
                      <p style={{ margin: '0', color: '#10b981', fontSize: '14px', fontWeight: '600' }}>
                        📍 {booking.station.distance.toFixed(1)} km away
                      </p>
                    )}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: getStatusColor(booking.status),
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {getStatusIcon(booking.status)} {booking.status.toUpperCase()}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  marginBottom: '12px',
                  fontSize: '14px'
                }}>
                  <div>
                    <strong>Vehicle:</strong> {booking.bookingDetails.vehicleType}
                  </div>
                  <div>
                    <strong>Connector:</strong> {booking.bookingDetails.connectorType}
                  </div>
                  <div>
                    <strong>Start:</strong> {formatDateTime(booking.bookingDetails.startTime)}
                  </div>
                  <div>
                    <strong>End:</strong> {formatDateTime(booking.bookingDetails.endTime)}
                  </div>
                  <div>
                    <strong>Duration:</strong> {booking.bookingDetails.duration} minutes
                  </div>
                  <div>
                    <strong>Cost:</strong> ₹{booking.bookingDetails.estimatedCost}
                  </div>
                </div>

                {booking.bookingDetails.notes && (
                  <div style={{ marginBottom: '12px', fontSize: '14px' }}>
                    <strong>Notes:</strong> {booking.bookingDetails.notes}
                  </div>
                )}

                {booking.actualUsage && (
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    padding: '8px',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    fontSize: '14px'
                  }}>
                    <strong>Actual Usage:</strong><br />
                    Energy Consumed: {booking.actualUsage.energyConsumed} kWh<br />
                    Actual Cost: ₹{booking.actualUsage.actualCost}
                  </div>
                )}

                {booking.cancellationReason && (
                  <div style={{
                    backgroundColor: '#fef2f2',
                    padding: '8px',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    fontSize: '14px',
                    color: '#dc2626'
                  }}>
                    <strong>Cancellation Reason:</strong> {booking.cancellationReason}
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'flex-end'
                }}>
                  {booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid #dc2626',
                          background: 'white',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking._id, 'confirmed')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#3b82f6',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Confirm
                      </button>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <>
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid #dc2626',
                          background: 'white',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking._id, 'active')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#10b981',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Start Charging
                      </button>
                    </>
                  )}
                  {booking.status === 'active' && (
                    <button
                      onClick={() => handleStatusUpdate(booking._id, 'completed')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: '#059669',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      End Charging
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingHistory;