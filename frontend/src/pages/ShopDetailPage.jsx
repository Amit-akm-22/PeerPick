import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { shopService } from '../services/index';
import TopBar from '../components/layout/TopBar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import PriceTag from '../components/ui/PriceTag';
import ImageCarousel from '../components/listing/ImageCarousel';
import { MapPin } from 'lucide-react';

const FALLBACK_SHOP_IMG = 'https://images.pexels.com/photos/29911351/pexels-photo-29911351.jpeg?auto=compress&cs=tinysrgb&w=800';

export default function ShopDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { requireLogin } = useAppContext();
  const toast = useToast();

  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    shopService.getById(id)
      .then(res => setShop(res.data.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCallShop = () => {
    if (shop.phone) {
      window.location.href = `tel:${shop.phone}`;
    } else {
      toast('No phone number available.');
    }
  };

  const handleGetDirections = () => {
    let url = '';
    if (shop.latitude && shop.longitude) {
      url = `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
    } else if (shop.googleMapsLink) {
      url = shop.googleMapsLink;
    } else {
      url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address || shop.location + ', Gwalior')}`;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="flex flex-col flex-1 pb-4">
        <TopBar title="Shop" showBack onBack={() => navigate('/campus')} />
        <div className="animate-pulse p-4 space-y-3">
          <div className="w-full aspect-[2/1] bg-ink-faint/40 rounded-[7px]" />
          <div className="h-5 bg-ink-faint/40 rounded w-1/2" />
          <div className="h-20 bg-ink-faint/40 rounded" />
        </div>
      </div>
    );
  }

  if (notFound || !shop) {
    return (
      <div className="flex flex-col flex-1 pb-4">
        <TopBar title="Shop" showBack onBack={() => navigate('/campus')} />
        <div className="pt-8">
          <EmptyState title="Shop not found" message="This shop does not exist." mark="✕" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 pb-4">
      <TopBar title={shop.name} showBack onBack={() => navigate('/campus')} />
      
      <div className="w-full max-w-lg mx-auto">
        <ImageCarousel 
          images={(shop.images && shop.images.length > 0) ? shop.images : [shop.imageUrl || FALLBACK_SHOP_IMG]} 
          altText={`${shop.name} storefront`} 
        />
      </div>

      <div className="flex flex-col gap-3.5 p-4 max-w-lg mx-auto w-full">
        <div className="flex flex-wrap gap-2">
          {(shop.tags || []).map(t => <Badge key={t} variant="cond">{t}</Badge>)}
          <Badge variant="verified"><span className="flex items-center gap-1"><MapPin size={10} />{shop.location}</span></Badge>
        </div>

        {shop.description && (
          <p className="text-[14px] text-ink leading-relaxed mt-1">
            {shop.description}
          </p>
        )}

        <div className="bg-white border border-ink-faint rounded-[7px] p-3 flex flex-col gap-1.5">
          <span className="text-[13px] text-ink-soft">
            <strong className="text-ink">Address:</strong> {shop.address}
          </span>
          <span className="text-[13px] text-ink-soft">
            <strong className="text-ink">Contact:</strong> {shop.phone}
          </span>
        </div>

        <div className="flex gap-2.5">
          <button 
            onClick={handleCallShop}
            className="flex-1 py-2.5 rounded-[7px] font-semibold border hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
            style={{ backgroundColor: '#4a6b4d', color: '#fff', borderColor: '#4a6b4d' }}
          >
            Call Shop
          </button>
          <button 
            onClick={handleGetDirections}
            className="flex-1 py-2.5 rounded-[7px] font-semibold border hover:opacity-80 active:scale-[0.98] transition-all"
            style={{ backgroundColor: 'transparent', color: '#1f2937', borderColor: 'rgba(31,41,55,0.2)' }}
          >
            Get Directions
          </button>
        </div>

        {(shop.catalog || []).length > 0 && (
          <>
            <h2 className="font-serif text-[17px] font-bold text-ink mt-2">What they stock</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {shop.catalog.map((c, i) => (
                <div key={i} className="flex flex-col w-full text-left bg-white border border-ink-faint rounded-[7px] overflow-hidden">
                  <div className="aspect-square bg-[#efe9dd]">
                    <img src={c.imageUrl || FALLBACK_SHOP_IMG} alt={c.name} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 pb-3 flex flex-col items-start gap-1.5 flex-1">
                    <span className="font-semibold text-[13.5px] leading-[1.35] line-clamp-2">{c.name}</span>
                    <div className="mt-auto pt-1"><PriceTag price={c.price} /></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
