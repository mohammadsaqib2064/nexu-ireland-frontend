import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PropertyCard from './PropertyCard';
import { getProperties } from '../utils/api';

const FeaturedGrid = ({ filters, onResetFilters }) => {
  const [showAll, setShowAll] = useState(false);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const response = await getProperties(filters);
        if (response.success && response.properties) {
          setProperties(response.properties);
        } else {
          setProperties([]);
        }
      } catch (error) {
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [filters]);

  const filteredProperties = properties.filter(property => {
    if (filters.type && property.type !== filters.type) return false;
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      if (property.price < min || property.price > max) return false;
    }
    return true;
  });

  const sortedProperties = [...filteredProperties].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });

  const displayedProperties = showAll ? sortedProperties : sortedProperties.slice(0, 6);

  return (
    <section id="properties" className="bg-off-white py-16 md:py-24 xl:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-charcoal mb-4">
            Featured <span className="text-gradient">Properties</span>
          </h2>
          <p className="text-base sm:text-lg text-charcoal/70 max-w-2xl mx-auto">
            Discover our curated selection of Ireland's most exclusive properties
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-xl text-charcoal/70">Loading properties...</p>
          </div>
        ) : sortedProperties.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 xl:gap-8 mb-12">
              {displayedProperties.map((property, index) => (
                <PropertyCard key={property._id || property.id || index} property={property} index={index} />
              ))}
            </div>

            {sortedProperties.length > 6 && (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowAll(!showAll);
                    if (showAll) {
                      setTimeout(() => {
                        const propertiesSection = document.getElementById('properties');
                        if (propertiesSection) {
                          propertiesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }, 100);
                    }
                  }}
                  className="bg-champagne text-white px-6 sm:px-8 min-h-11 py-3 rounded-lg font-semibold hover:bg-champagne/90 transition-colors shadow-lg"
                >
                  {showAll ? 'Show Less' : `View All ${sortedProperties.length} Properties`}
                </motion.button>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <p className="text-xl text-charcoal/70">
              No properties found matching your criteria.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onResetFilters}
              className="mt-4 bg-champagne text-white px-6 min-h-11 py-3 rounded-lg font-semibold hover:bg-champagne/90 transition-colors"
            >
              Reset Filters
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default FeaturedGrid;
