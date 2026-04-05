import React from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Chrome, Sparkles } from 'lucide-react';

export const Auth: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-8 border border-pink-50 dark:border-gray-800 shadow-2xl flex flex-col items-center text-center gap-8">
        <div className="w-20 h-20 rounded-full pink-gradient flex items-center justify-center text-white shadow-lg">
          <Sparkles size={40} />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome to Cosmetica</h1>
          <p className="text-gray-500">Join our community of beauty enthusiasts and discover your glow.</p>
        </div>
        
        <button
          onClick={handleGoogleLogin}
          className="w-full py-4 rounded-full border-2 border-pink-100 dark:border-gray-800 flex items-center justify-center gap-3 font-bold hover:bg-pink-50 dark:hover:bg-gray-800 transition-all group"
        >
          <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <Chrome size={20} className="text-blue-500" />
          </div>
          Continue with Google
        </button>

        <p className="text-xs text-gray-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};
