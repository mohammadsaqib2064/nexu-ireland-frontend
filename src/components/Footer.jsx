import { motion } from 'framer-motion';
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const footerLinks = {
    quickLinks: [
      { name: 'Home', href: '#home' },
      { name: 'Properties', href: '#properties' },
      { name: 'About Us', href: '#about' },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: 'https://www.facebook.com', label: 'Facebook', target: '_blank', rel: 'noopener noreferrer' },
    { icon: Twitter, href: 'https://www.twitter.com', label: 'Twitter', target: '_blank', rel: 'noopener noreferrer' },
    { icon: Instagram, href: 'https://www.instagram.com', label: 'Instagram', target: '_blank', rel: 'noopener noreferrer' },
    { icon: Linkedin, href: 'https://www.linkedin.com', label: 'LinkedIn', target: '_blank', rel: 'noopener noreferrer' },
  ];

  return (
    <footer className="bg-charcoal text-off-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-2"
          >
            <h3 className="text-2xl font-bold text-gradient mb-4">Nexus Ireland</h3>
            <p className="text-off-white/70 mb-8 leading-relaxed max-w-2xl">
              Your trusted partner in finding premium properties across Ireland. Experience excellence in every transaction.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 text-off-white/80 bg-white/5 rounded-lg p-3">
                <MapPin size={18} className="text-champagne flex-shrink-0" />
                <span className="text-sm leading-snug">Dublin, Ireland</span>
              </div>
              <div className="flex items-center gap-3 text-off-white/80 bg-white/5 rounded-lg p-3">
                <Phone size={18} className="text-champagne flex-shrink-0" />
                <span className="text-sm">+353 1 XXX XXXX</span>
              </div>
              <div className="flex items-center gap-3 text-off-white/80 bg-white/5 rounded-lg p-3">
                <Mail size={18} className="text-champagne flex-shrink-0" />
                <span className="text-sm">info@nexusireland.ie</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className="text-lg font-semibold mb-4">Explore</h4>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      const section = document.getElementById(link.href.substring(1));
                      if (section) {
                        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="inline-flex text-off-white/70 hover:text-champagne transition-colors text-sm cursor-pointer"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-white/10">
              <a
                href="/login"
                className="text-xs text-off-white/50 hover:text-champagne transition-colors"
              >
                Agent Portal
              </a>
            </div>
          </motion.div>

        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="border-t border-white/10 pt-8 mt-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-off-white/60 text-sm">
              © {new Date().getFullYear()} Nexus Ireland. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target={social.target}
                  rel={social.rel}
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  className="text-off-white/70 hover:text-champagne transition-colors"
                  aria-label={social.label}
                >
                  <social.icon size={20} />
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
