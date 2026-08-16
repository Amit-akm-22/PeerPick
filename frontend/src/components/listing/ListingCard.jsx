import { useNavigate } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { COND_LABELS, IMGS_FALLBACK } from '../../constants/index';

const COND_COLOR = {
  'new':       'bg-moss-soft text-moss',
  'like_new':  'bg-[#eef4ee] text-moss',
  'used':      'bg-gold-soft text-[#8a6420]',
  'well_used': 'bg-rust-soft text-rust',
};

export default function ListingCard({ listing }) {
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist, requireLogin, user } = useAppContext();
  
  // Handle both mock data and real DB ids (_id)
  const id = listing._id || listing.id;
  
  const wishlisted = isWishlisted(id);

  const handleWishlist = (e) => {
    e.stopPropagation();
    requireLogin(() => toggleWishlist(id));
  };

  const isSold = listing.status === 'sold' || listing.status === 'Sold';
  const imgUrl = (listing.images && listing.images.length > 0) ? listing.images[0] : (listing.img || IMGS_FALLBACK.books);
  
  // Real DB populates seller as an object { _id, name }
  const sellerName = typeof listing.seller === 'object' ? listing.seller?.name : listing.seller;
  const isOwnListing = user && typeof listing.seller === 'object' && listing.seller?._id === user.id;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/listing/${id}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/listing/${id}`)}
      className="flex flex-col w-full text-left bg-white border border-ink/8 rounded-xl
                 overflow-hidden card-lift cursor-pointer
                 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss group"
    >
      {/* Image */}
      <div className="aspect-square bg-[#efe9dd] relative overflow-hidden">
        <img
          src={imgUrl}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-[1.04]"
        />

        {/* Sold overlay */}
        {isSold && (
          <div className="absolute inset-0 bg-paper/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-rust text-white font-bold text-[11px] py-1 px-3 -rotate-[2deg] rounded-[4px] tracking-wide shadow-sm">
              SOLD
            </span>
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center
            shadow-md border transition-all duration-200 active:scale-90
            ${wishlisted
              ? 'bg-red-500 border-red-400 text-white'
              : 'bg-white/85 backdrop-blur-sm border-white/60 text-ink/40 hover:bg-white hover:text-red-400 hover:border-red-200'
            }`}
        >
          <Heart
            size={14}
            fill={wishlisted ? 'currentColor' : 'none'}
            strokeWidth={2.2}
          />
        </button>

        {/* Condition badge — bottom left */}
        {!isSold && (listing.condition || listing.cond) && (
          <span className={`absolute bottom-2 left-2 text-[10.5px] font-semibold px-2 py-0.5 rounded-full
            backdrop-blur-sm border border-white/30 ${COND_COLOR[listing.condition || listing.cond] || 'bg-white/80 text-ink'}`}
          >
            {COND_LABELS[listing.condition || listing.cond] || (listing.condition || listing.cond)}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <span className="font-semibold text-[13.5px] leading-[1.35] line-clamp-2 text-ink">
          {listing.title}
        </span>

        {(listing.pickupLocation || listing.location || listing.loc) && (
          <span className="flex items-center gap-1 text-[11.5px] text-ink-soft/80 leading-tight">
            <MapPin size={10} className="shrink-0" />
            {(listing.pickupLocation || listing.location || listing.loc).split(',')[0]}
          </span>
        )}

        <div className="flex items-center justify-between mt-auto pt-1.5">
          <span className="price-tag">₹{listing.price.toLocaleString('en-IN')}</span>
          {sellerName && !isOwnListing && sellerName !== 'You' && (
            <span className="text-[11px] text-ink-soft font-medium truncate max-w-[80px] text-right">
              {sellerName}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
