import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { X } from 'lucide-react';

export default function VerifyBanner() {
  const { user, loggedIn } = useAppContext();
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  // If not logged in, or already verified, or user closed it in this session -> don't show
  if (!loggedIn || user?.verificationStatus === 'active_verified' || dismissed) {
    return null;
  }

  return (
    <div 
      className="bg-gold-soft border-b border-[#D9A441]/45 py-2.5 px-4 flex items-center gap-2.5 text-[13px]" 
      role="alert"
    >
      <span className="flex-1">
        Verify your college email. You cannot post or sell items without verification.
      </span>
      <button 
        onClick={() => navigate('/verify')}
        className="shrink-0 bg-gold text-ink font-semibold px-3 py-1.5 rounded-[7px] text-[12.5px] hover:bg-gold/90 transition-colors"
      >
        Verify Now
      </button>
      <button 
        onClick={() => setDismissed(true)}
        aria-label="Dismiss banner"
        className="shrink-0 w-7 h-7 flex items-center justify-center text-ink-soft hover:bg-gold/20 rounded-md transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );
}
