import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import logo from '@/assets/logo.png';

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t" style={{ backgroundColor: 'rgb(62, 91, 116)' }}>
      <div className="container py-12 text-gray-100">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Logo + Description */}
          <div className="space-y-4">
            <Link
              to="/"
              className="flex items-center gap-3 group transition-all duration-300"
            >
              <div className="relative flex items-center justify-center rounded-xl bg-white p-2 shadow-lg group-hover:shadow-lg">
                <img
                  src={logo}
                  alt="NBM Academy Logo"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <span className="text-xl font-bold text-white group-hover:text-gray-200 transition-colors">
                NBM Academy
              </span>
            </Link>
            <p className="text-sm text-gray-200">
              Your trusted platform for online learning and skill development.
            </p>
          </div>

          {/* About Us */}
          <div>
            <h3 className="mb-4 font-semibold text-white">{t('aboutUs')}</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-white transition-colors">
                  Team
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Support</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  {t('contactUs')}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Legal</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  {t('privacyPolicy')}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  {t('termsOfService')}
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-white transition-colors">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 border-t border-gray-500 pt-8 text-center text-sm text-gray-300">
          <p>&copy; {new Date().getFullYear()} NBM International Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
