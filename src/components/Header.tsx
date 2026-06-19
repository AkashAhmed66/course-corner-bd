import { Link, useNavigate, useLocation  } from 'react-router-dom';
import { Globe } from 'lucide-react';
import logo from '@/assets/logo.png';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { resolveAssetUrl } from '@/lib/asset';

const normalizeAvatarSrc = (src?: string | null) => {
  return resolveAssetUrl(src ?? undefined);
};

export const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isInstructor = hasRole('instructor') || user?.roles?.some((role: any) => role?.name?.toLowerCase() === 'instructor');
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          {isAuthenticated && <SidebarTrigger />}
          <Link
            to="/"
            className="flex items-center gap-2 group hover:opacity-90 transition-all duration-300"
          >
            <div className="relative flex items-center justify-center rounded-xl p-2 shadow-md group-hover:shadow-lg">
              <img
                src={logo}
                alt="NBM Academy Logo"
                className="h-8 w-8 object-contain"
              />
            </div>
            <span className="text-2xl font-extrabold tracking-wide text-[#426384] group-hover:text-[#2e4b64] transition-colors duration-300">
              NBM<span className="text-muted-foreground font-semibold ml-1">Academy</span>
            </span>
          </Link>
        </div>


        <div className="flex items-center gap-4">
          {isAuthenticated && (
            <Link to="/dashboard">
              <Button variant="ghost">{t('dashboard')}</Button>
            </Link>
          )}

          {/* Explore button — always visible */}
          <Link to="/explore">
            <Button variant="ghost">{t('explore')}</Button>
          </Link>

          {/* Verify a certificate — public utility, always visible */}
          <Link to="/verify-certificate">
            <Button variant="ghost">Verify</Button>
          </Link>

          {/* Teach on NBM button —  visible when user is authenticated and on home page*/}
            {isAuthenticated && !isInstructor && location.pathname !== '/' && (
    <Link to="/teach">
        <Button className="bg-[#426384] hover:bg-[#2e4b64] text-white">
            {t('teachOnNBM')}
        </Button>
    </Link>
)}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Globe className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLanguage('en')}>
                {language === 'en' ? '✓ ' : ''}English
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('bn')}>
                {language === 'bn' ? '✓ ' : ''}বাংলা
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {isAuthenticated ? (
            <Button variant="outline" onClick={() => navigate('/profile')}>
              <span className="flex items-center gap-2">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={normalizeAvatarSrc(user?.avatar_url || user?.avatar)} alt={user?.name || 'Profile'} />
                  <AvatarFallback>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
                </Avatar>
                <span>{user?.name}</span>
              </span>
            </Button>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline">{t('login')}</Button>
              </Link>
              <Link to="/register">
                <Button>{t('register')}</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
