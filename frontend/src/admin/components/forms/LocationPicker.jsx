import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet markers in React
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import icon from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: shadow,
});

// Default center (MITS Gwalior coords roughly, or Gwalior city)
const DEFAULT_CENTER = [26.2461, 78.2045];

function MapClickHandler({ setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function MapFlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 15, { animate: true, duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

export default function LocationPicker({ position, setPosition, addressToSearch }) {
  // position is [lat, lng]
  const [mapCenter, setMapCenter] = useState(position || DEFAULT_CENTER);

  // Auto-geocode when address changes
  useEffect(() => {
    if (!addressToSearch || addressToSearch.trim().length < 3) return;

    const fetchCoords = async () => {
      try {
        // We append "Gwalior" to prioritize local results
        const query = encodeURIComponent(`${addressToSearch}, Gwalior, India`);
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`, {
          headers: {
            'User-Agent': 'CampusMarketAdmin/1.0'
          }
        });
        const data = await res.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setMapCenter([lat, lng]);
          // Optionally, auto-drop the pin if there isn't one yet?
          // If we want to auto-drop the pin, we could call setPosition([lat, lng]) here.
          // But panning is safer so the admin still confirms the exact spot.
        }
      } catch (err) {
        console.error('Geocoding failed:', err);
      }
    };

    fetchCoords();
  }, [addressToSearch]);

  // Keep center in sync with position if position is set manually (e.g. on load)
  useEffect(() => {
    if (position) {
      setMapCenter(position);
    }
  }, [position]);

  return (
    <div className="w-full h-64 rounded-xl overflow-hidden border border-surface-700 relative z-0">
      <MapContainer center={mapCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {position && <Marker position={position} />}
        <MapClickHandler setPosition={setPosition} />
        <MapFlyTo center={mapCenter} />
      </MapContainer>
    </div>
  );
}
