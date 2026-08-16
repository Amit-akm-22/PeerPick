import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { shopService } from '../services/shopService';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import ErrorState from '../components/shared/ErrorState';
import { Store, MapPin, Tag } from 'lucide-react';
import { formatDate } from '../utils';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import icon from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: shadow,
});

export default function ShopDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    shopService.getShopById(id)
      .then((r) => setShop(r.data.data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load shop.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center h-48 items-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <ErrorState message={error} />;
  if (!shop) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title={shop.name} backTo="/admin/shops" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="card p-5 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
              {shop.image ? <img src={shop.image} alt={shop.name} className="w-full h-full object-cover rounded-2xl" /> : <Store size={32} className="text-surface-500" />}
            </div>
            <StatusBadge status={shop.status} />
          </div>
          
          <div className="card p-5 space-y-4">
            <div>
              <p className="text-xs text-surface-500 mb-1">Owner Name</p>
              <p className="text-sm font-medium text-surface-200">{shop.ownerName}</p>
            </div>
            <div>
              <p className="text-xs text-surface-500 mb-1">Contact Phone</p>
              <p className="text-sm font-medium text-surface-200">{shop.contactPhone}</p>
            </div>
            <div>
              <p className="text-xs text-surface-500 mb-1">Added On</p>
              <p className="text-sm text-surface-300">{formatDate(shop.createdAt)}</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-surface-200 mb-2">Description</h3>
            <p className="text-sm text-surface-400 leading-relaxed">
              {shop.description || 'No description provided.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2 mb-4">
                <MapPin size={16} className="text-brand-400" /> Location Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {shop.locationTags?.length ? shop.locationTags.map(tag => (
                  <span key={tag} className="badge bg-surface-800 text-surface-300 border border-surface-700">{tag}</span>
                )) : <span className="text-sm text-surface-500">None</span>}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2 mb-4">
                <Tag size={16} className="text-purple-400" /> Product Types
              </h3>
              <div className="flex flex-wrap gap-2">
                {shop.productTypes?.length ? shop.productTypes.map(tag => (
                  <span key={tag} className="badge bg-surface-800 text-surface-300 border border-surface-700">{tag}</span>
                )) : <span className="text-sm text-surface-500">None</span>}
              </div>
            </div>
          </div>

          {shop.latitude && shop.longitude && (
            <div className="card overflow-hidden">
              <div className="p-5 border-b border-surface-800">
                <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2">
                  <MapPin size={16} className="text-brand-400" /> Pinned Location
                </h3>
              </div>
              <div className="w-full h-64 relative z-0">
                <MapContainer center={[shop.latitude, shop.longitude]} zoom={16} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[shop.latitude, shop.longitude]} />
                </MapContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
