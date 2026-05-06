import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';
import BookingModal from './BookingModal';
import BookingHistory from './BookingHistory';

const IndiaCenter = [22.9734, 78.6569];
const IndiaBounds = [
  [6.4627, 68.1097],  // SW
  [35.5133, 97.3956]  // NE
];

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Red navigation-like pin using DivIcon with inline SVG
const redNavIcon = new L.DivIcon({
  className: 'ev-red-pin',
  html: `
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" fill="#ef4444"/>
    </svg>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 26],
  popupAnchor: [0, -24]
});

// Blue user location pin
const userLocationIcon = new L.DivIcon({
  className: 'user-location-pin',
  html: `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="#3b82f6" stroke="white" stroke-width="2"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// Green nearest station pin
const nearestStationIcon = new L.DivIcon({
  className: 'nearest-station-pin',
  html: `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" fill="#10b981"/>
    </svg>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 26],
  popupAnchor: [0, -24]
});

export default function IndiaEVMap() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [count, setCount] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [nearestStations, setNearestStations] = useState([]);
  const [locationError, setLocationError] = useState('');
  const [selectedStation, setSelectedStation] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showBookingHistory, setShowBookingHistory] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Function to get user location
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lon: longitude });
        setLocationError('');
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Location access denied by user.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            break;
        }
        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Function to find nearest stations
  const findNearestStations = (stations, userLat, userLon, limit = 5) => {
    return stations
      .map(station => ({
        ...station,
        distance: calculateDistance(userLat, userLon, station.lat, station.lon)
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);
  };

  // Function to handle station booking
  const handleBookStation = (station) => {
    setSelectedStation(station);
    setShowBookingModal(true);
  };

  // Function to handle successful booking
  const handleBookingSuccess = (booking) => {
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 3000); // Hide success message after 3 seconds
  };

  // Function to close booking modal
  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedStation(null);
  };

  useEffect(() => {
    // Initialize Leaflet map only once
    if (!mapInstanceRef.current && mapRef.current) {
      const map = L.map(mapRef.current, {
        center: IndiaCenter,
        zoom: 5,
        minZoom: 4,
        maxZoom: 16,
        maxBounds: IndiaBounds,
        maxBoundsViscosity: 0.7,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const markersLayer = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      markersLayerRef.current = markersLayer;
    }

    return () => {
      // do not destroy map between route switches; CRA HMR will remount component
    };
  }, []);


  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/stations');
        if (!mounted) return;
        const stations = res.data?.data || [];
        setCount(stations.length);

        // Clear any existing markers
        if (markersLayerRef.current) {
          markersLayerRef.current.clearLayers();
        }

        // Add user location marker if available
        if (userLocation) {
          const userMarker = L.marker([userLocation.lat, userLocation.lon], { icon: userLocationIcon });
          userMarker.bindPopup(`
            <div style="max-width:200px">
              <strong>📍 Your Location</strong>
              <div style="color:#475569;margin-top:4px">Lat: ${userLocation.lat.toFixed(4)}, Lon: ${userLocation.lon.toFixed(4)}</div>
            </div>
          `);
          markersLayerRef.current.addLayer(userMarker);

          // Find and highlight nearest stations
          const nearest = findNearestStations(stations, userLocation.lat, userLocation.lon);
          setNearestStations(nearest);

          // Add nearest station markers with special icon
          nearest.forEach((station) => {
            const marker = L.marker([station.lat, station.lon], { icon: nearestStationIcon });
            const parts = [station.address, station.town, station.state].filter(Boolean).join(', ');
            
            // Create a custom popup element
            const popupContent = document.createElement('div');
            popupContent.style.maxWidth = '280px';
            popupContent.innerHTML = `
              <div>
                <strong>${station.title || 'EV Station'}</strong>
                <div style="color:#475569;margin-top:4px">${parts || 'India'}</div>
                ${station.operators ? `<div style="margin-top:6px">Operator: ${station.operators}</div>` : ''}
                <div style="margin-top:6px;color:#10b981;font-weight:600">📍 ${station.distance.toFixed(1)} km away</div>
                <div style="margin-top:12px">
                  <button id="book-btn-${station.id}" 
                          style="background:#10b981;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px;width:100%">
                    🔌 Book This Station
                  </button>
                </div>
              </div>
            `;
            
            // Add click event listener to the button
            const bookBtn = popupContent.querySelector(`#book-btn-${station.id}`);
            bookBtn.addEventListener('click', () => {
              handleBookStation(station);
            });
            
            marker.bindPopup(popupContent);
            markersLayerRef.current.addLayer(marker);
          });

          // Add regular station markers (excluding nearest ones)
          const nearestIds = new Set(nearest.map(s => s.id));
          stations.forEach((s) => {
            if (typeof s.lat === 'number' && typeof s.lon === 'number' && !nearestIds.has(s.id)) {
              const m = L.marker([s.lat, s.lon], { icon: redNavIcon });
              const parts = [s.address, s.town, s.state].filter(Boolean).join(', ');
              
              // Create a custom popup element
              const popupContent = document.createElement('div');
              popupContent.style.maxWidth = '280px';
              popupContent.innerHTML = `
                <div>
                  <strong>${s.title || 'EV Station'}</strong>
                  <div style="color:#475569;margin-top:4px">${parts || 'India'}</div>
                  ${s.operators ? `<div style="margin-top:6px">Operator: ${s.operators}</div>` : ''}
                  <div style="margin-top:12px">
                    <button id="book-btn-${s.id}" 
                            style="background:#ef4444;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px;width:100%">
                      🔌 Book This Station
                    </button>
                  </div>
                </div>
              `;
              
              // Add click event listener to the button
              const bookBtn = popupContent.querySelector(`#book-btn-${s.id}`);
              bookBtn.addEventListener('click', () => {
                handleBookStation(s);
              });
              
              m.bindPopup(popupContent);
              markersLayerRef.current.addLayer(m);
            }
          });

          // Center map on user location
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([userLocation.lat, userLocation.lon], 10);
          }
        } else {
          // Add all station markers if no user location
          stations.forEach((s) => {
            if (typeof s.lat === 'number' && typeof s.lon === 'number') {
              const m = L.marker([s.lat, s.lon], { icon: redNavIcon });
              const parts = [s.address, s.town, s.state].filter(Boolean).join(', ');
              
              // Create a custom popup element
              const popupContent = document.createElement('div');
              popupContent.style.maxWidth = '280px';
              popupContent.innerHTML = `
                <div>
                  <strong>${s.title || 'EV Station'}</strong>
                  <div style="color:#475569;margin-top:4px">${parts || 'India'}</div>
                  ${s.operators ? `<div style="margin-top:6px">Operator: ${s.operators}</div>` : ''}
                  <div style="margin-top:12px">
                    <button id="book-btn-${s.id}" 
                            style="background:#ef4444;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px;width:100%">
                      🔌 Book This Station
                    </button>
                  </div>
                </div>
              `;
              
              // Add click event listener to the button
              const bookBtn = popupContent.querySelector(`#book-btn-${s.id}`);
              bookBtn.addEventListener('click', () => {
                handleBookStation(s);
              });
              
              m.bindPopup(popupContent);
              markersLayerRef.current.addLayer(m);
            }
          });
        }
      } catch (err) {
        setError('Failed to load stations');
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [userLocation]);

  return (
    <div style={{
      marginTop: 20,
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: 16,
      boxShadow: '0 10px 30px rgba(2, 6, 23, 0.08)'
    }}>
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontWeight: 600, color: '#0f172a' }}>EV Charging Stations in India</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setShowBookingHistory(true)}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #6b7280',
              background: 'white',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📋 My Bookings
          </button>
          <button
            onClick={getUserLocation}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #3b82f6',
              background: userLocation ? '#3b82f6' : 'white',
              color: userLocation ? 'white' : '#3b82f6',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📍 {userLocation ? 'Location Found' : 'Find My Location'}
          </button>
          <div style={{ fontSize: 13, color: '#64748b' }}>
            {loading ? 'Loading…' : error ? error : `${count.toLocaleString()} locations`}
          </div>
        </div>
      </div>
      
      {locationError && (
        <div style={{ 
          padding: '12px 16px', 
          background: '#fef2f2', 
          borderBottom: '1px solid #e5e7eb',
          color: '#dc2626',
          fontSize: '14px'
        }}>
          ⚠️ {locationError}
        </div>
      )}

      {nearestStations.length > 0 && (
        <div style={{ 
          padding: '12px 16px', 
          background: '#f0fdf4', 
          borderBottom: '1px solid #e5e7eb',
          fontSize: '14px'
        }}>
          <div style={{ fontWeight: 600, color: '#166534', marginBottom: '8px' }}>
            🎯 Nearest Charging Stations:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {nearestStations.map((station, index) => (
              <div key={station.id} style={{
                background: 'white',
                padding: '6px 10px',
                borderRadius: 6,
                border: '1px solid #bbf7d0',
                fontSize: '12px',
                color: '#166534'
              }}>
                <strong>{index + 1}.</strong> {station.title || 'EV Station'} 
                <span style={{ color: '#10b981', fontWeight: 600 }}> ({station.distance.toFixed(1)} km)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {bookingSuccess && (
        <div style={{ 
          padding: '12px 16px', 
          background: '#f0fdf4', 
          borderBottom: '1px solid #e5e7eb',
          fontSize: '14px',
          color: '#166534',
          fontWeight: '600',
          textAlign: 'center'
        }}>
          ✅ Booking created successfully! Check "My Bookings" to manage your reservation.
        </div>
      )}

      <div ref={mapRef} style={{ height: 520, borderRadius: '0 0 16px 16px', overflow: 'hidden' }} />
      {/* Booking Modal */}
      <BookingModal
        station={selectedStation}
        isOpen={showBookingModal}
        onClose={closeBookingModal}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* Booking History Modal */}
      <BookingHistory
        isOpen={showBookingHistory}
        onClose={() => setShowBookingHistory(false)}
      />
    </div>
  );
}