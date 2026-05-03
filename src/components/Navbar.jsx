import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLightBackground = location.pathname !== '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const shouldUseLightNavbar = isLightBackground || isScrolled;

  const navItems = [
    { name: 'Home', href: '#home', section: 'home' },
    { name: 'Properties', href: '#properties', section: 'properties' },
    { name: 'About', href: '#about', section: 'about' },
  ];

  const handleNavClick = (e, item) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const section = document.getElementById(item.section);
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const section = document.getElementById(item.section);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleBrandClick = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        shouldUseLightNavbar
          ? 'glassmorphism shadow-lg bg-white/80 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex-shrink-0"
          >
            <a 
              href="#home" 
              onClick={handleBrandClick}
              className={`text-2xl font-bold transition-colors ${
                shouldUseLightNavbar 
                  ? 'text-gradient' 
                  : 'text-off-white hover:text-champagne'
              }`}
            >
              Nexus Ireland
            </a>
          </motion.div>

          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <motion.a
                key={item.name}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                whileHover={{ y: -2 }}
                className={`transition-colors font-medium cursor-pointer ${
                  shouldUseLightNavbar
                    ? 'text-charcoal hover:text-champagne'
                    : 'text-off-white hover:text-champagne'
                }`}
              >
                {item.name}
              </motion.a>
            ))}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="bg-champagne text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-champagne/90 transition-colors shadow-lg border-2 border-white/60 ring-2 ring-champagne/20"
            >
              Agent Portal
            </motion.button>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden transition-colors ${
              shouldUseLightNavbar ? 'text-charcoal' : 'text-off-white'
            }`}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:hidden backdrop-blur-xl border-t transition-colors ${
              shouldUseLightNavbar
                ? 'bg-white/95 border-gray-200'
                : 'bg-charcoal/95 border-white/20'
            }`}
          >
            <div className="px-4 py-6 space-y-4">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleNavClick(e, item);
                  }}
                  className={`block transition-colors font-medium py-2 cursor-pointer ${
                    shouldUseLightNavbar
                      ? 'text-charcoal hover:text-champagne'
                      : 'text-off-white hover:text-champagne'
                  }`}
                >
                  {item.name}
                </a>
              ))}
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="w-full bg-champagne text-white px-6 py-3 rounded-lg font-semibold hover:bg-champagne/90 transition-colors border-2 border-white/30"
              >
                Agent Portal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
