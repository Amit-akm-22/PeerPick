import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

export default function LoginPage() {
  const { loggedIn, googleLogin } = useAppContext();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Redirect if already logged in
    if (loggedIn) {
      const isMobile = window.innerWidth < 768;
      const from = isMobile ? '/buy' : (location.state?.from?.pathname || '/');
      navigate(from, { replace: true });
    }
  }, [loggedIn, navigate, location]);

  if (loggedIn) return null;

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await googleLogin(credentialResponse.credential);
      toast('Signed in with Google — welcome to Campus Market!');
      const isMobile = window.innerWidth < 768;
      const from = isMobile ? '/buy' : (location.state?.from?.pathname || '/');
      navigate(from, { replace: true });
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to authenticate with Google');
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-paper relative justify-center">
      {/* Hero Image as Background */}
      <div className="absolute top-0 left-0 w-full h-[min(55vh,400px)] overflow-hidden z-0">
        <img
          src="/images/campus-hero.webp"
          alt="Campus"
          className="w-full h-full object-cover block"
          onError={e => { e.target.src = 'https://images.pexels.com/photos/207691/pexels-photo-207691.jpeg?auto=compress&cs=tinysrgb&w=800'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(251,247,239,0)] via-[rgba(251,247,239,0.85)] to-paper" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 to-transparent" />
        <div className="absolute top-4 left-5 flex items-center gap-2 text-white font-serif font-bold text-[19px] drop-shadow-md">
          <span className="w-2.5 h-2.5 rounded-sm bg-paper shrink-0 -rotate-6" />
          Campus Market
        </div>
      </div>

      {/* Centered Content */}
      <div className="relative z-10 flex flex-col px-6 gap-0 items-center justify-center w-full max-w-md mx-auto mt-16 sm:mt-24">
        <h1 className="font-serif text-[32px] sm:text-[36px] font-bold text-ink mb-3 text-center">Welcome</h1>
        <p className="text-ink-soft mb-10 text-[15px] sm:text-[16px] text-center max-w-[280px]">
          Student to student. Zero commission. One campus.
        </p>

        <div className="flex justify-center w-full max-w-sm">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => toast('Google Sign-In failed')}
            shape="pill"
            theme="outline"
            size="large"
            text="continue_with"
            width="300"
          />
        </div>
        <p className="text-ink-soft text-xs mt-5 text-center">
          Sign in with your Google account.
        </p>
        
        <div className="w-full max-w-sm mt-12 flex flex-col items-center gap-3">
          <div className="w-full flex items-center justify-center gap-4 border-t border-ink/10 pt-6">
            <span className="font-bold text-[13px] text-ink flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-moss inline-block" /> Campus Market
            </span>
            <span className="text-ink-soft/40 text-[12px]">·</span>
            <span className="text-ink-soft text-[12px] font-medium">© 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
