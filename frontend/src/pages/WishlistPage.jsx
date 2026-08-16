import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import ListingCard from '../components/listing/ListingCard';
import { Heart, ShoppingBag } from 'lucide-react';

export default function WishlistPage() {
  const { listings, wishlistIds } = useAppContext();
  const navigate = useNavigate();
  const wishlisted = listings.filter(l => wishlistIds.has(l._id || l.id));

  return (
    <div className="flex flex-col flex-1 pb-8 min-h-screen">
      <TopBar title="Saved" showBack={false} />

      {wishlisted.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 px-6 py-16 text-center gap-5">
          {/* Illustration */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center -rotate-3">
              <Heart size={32} className="text-red-300 rotate-3" strokeWidth={1.5} />
            </div>
            <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-moss-soft border border-moss/20" />
            <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full bg-gold-soft border border-gold/20" />
          </div>

          <div>
            <h2 className="font-serif text-[22px] font-bold text-ink mb-2">Nothing saved yet</h2>
            <p className="text-[14px] text-ink-soft max-w-xs leading-relaxed">
              Tap the heart icon on any listing to save it here. Your wishlist is private — only you can see it.
            </p>
          </div>

          <button
            onClick={() => navigate('/buy')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-moss text-paper
                       font-semibold text-[14px] hover:bg-[#3c5940] active:scale-[0.97]
                       transition-all shadow-sm shadow-moss/20"
          >
            <ShoppingBag size={16} strokeWidth={2} />
            Browse listings
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-1">
            <h2 className="font-serif text-[20px] font-bold text-ink">Saved items</h2>
            <span className="text-[13px] text-ink-soft font-medium bg-ink-faint px-2.5 py-1 rounded-full">
              {wishlisted.length} item{wishlisted.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="p-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {wishlisted.map(l => (
              <ListingCard key={l._id || l.id} listing={l} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
