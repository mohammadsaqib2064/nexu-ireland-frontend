import { Search, Home, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';

const Hero = ({ filters, onFilterChange, onSearch }) => {
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    onFilterChange(newFilters);
  };

  const handleSearchClick = () => {
    onSearch(filters);
  };

  const priceRanges = [
    { label: 'Any Price', value: '' },
    { label: 'Under 500K EUR', value: '0-500000' },
    { label: '500K - 1M EUR', value: '500000-1000000' },
    { label: '1M - 2M EUR', value: '1000000-2000000' },
    { label: 'Above 2M EUR', value: '2000000-999999999' },
  ];

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-charcoal via-charcoal to-charcoal/95"
    >
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C5A059' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-[clamp(2.25rem,7vw,5.5rem)] font-bold mb-6"
          >
            <span className="text-off-white">Exquisite Living in the</span>
            <br />
            <span className="text-gradient">Heart of Ireland</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-[clamp(1rem,2.2vw,1.5rem)] text-off-white/80 max-w-3xl mx-auto font-light"
          >
            Discover luxury properties that redefine elegance and sophistication
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 md:p-8 border border-white/20 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <label className="block text-off-white/90 text-sm font-medium mb-2">
                  Property Type
                </label>
                <div className="relative">
                  <Home className="absolute left-4 top-1/2 transform -translate-y-1/2 text-champagne" size={20} />
                  <select
                    value={filters.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                    className="w-full min-h-11 pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-off-white focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-charcoal">All Types</option>
                    <option value="Semi-Detached" className="bg-charcoal">Semi-Detached</option>
                    <option value="Townhouse" className="bg-charcoal">Townhouse</option>
                    <option value="Apartment" className="bg-charcoal">Apartment</option>
                  </select>
                </div>
              </div>

              <div className="relative">
                <label className="block text-off-white/90 text-sm font-medium mb-2">
                  Price Range
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-champagne" size={20} />
                  <select
                    value={filters.priceRange}
                    onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                    className="w-full min-h-11 pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-off-white focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent appearance-none cursor-pointer"
                  >
                    {priceRanges.map((range) => (
                      <option key={range.value} value={range.value} className="bg-charcoal">
                        {range.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSearchClick}
                  className="w-full min-h-11 bg-champagne text-white py-3 rounded-lg font-semibold hover:bg-champagne/90 transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Search size={20} />
                  Search Properties
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-champagne/50 rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1 h-3 bg-champagne rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
