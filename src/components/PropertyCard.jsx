import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bed, Bath, Square, MapPin, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const PropertyCard = ({ property, index }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const fallbackImage =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3Crect width='100%25' height='100%25' fill='%23f5f5f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777777' font-family='Arial' font-size='28'%3ENo Image%3C/text%3E%3C/svg%3E";

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const allImages = property.images?.length ? property.images : property.image ? [property.image] : [fallbackImage];
  const primaryImage = allImages[activeImageIndex] || allImages[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <motion.img
          src={primaryImage}
          alt={property.title}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1))}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-black/60 transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1))}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-black/60 transition-colors"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
        
        {property.featured && (
          <div className="absolute top-4 left-4 bg-champagne text-white px-3 py-1 rounded-full text-xs font-semibold">
            Featured
          </div>
        )}

        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full">
          <MapPin size={14} className="text-champagne" />
          <span className="text-sm font-medium text-charcoal">{property.location}</span>
        </div>
      </div>

      {allImages.length > 1 && (
        <div className="px-6 pt-4 flex gap-2">
          {allImages.map((img, imageIndex) => (
            <button
              key={`${img}-${imageIndex}`}
              type="button"
              onClick={() => setActiveImageIndex(imageIndex)}
              aria-label={`Go to image ${imageIndex + 1}`}
              className={`h-6 rounded-full transition-all ${activeImageIndex === imageIndex ? 'w-8 bg-champagne' : 'w-6 bg-gray-300'}`}
            />
          ))}
        </div>
      )}

      <div className="p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-charcoal mb-2 group-hover:text-champagne transition-colors">
          {property.title}
        </h3>
        
        <p className="text-xl sm:text-2xl font-bold text-champagne mb-4">
          {formatPrice(property.price)}
        </p>

        <div className="flex items-center gap-4 mb-4 text-charcoal/70">
          <div className="flex items-center gap-1.5">
            <Bed size={18} />
            <span className="text-sm font-medium">{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath size={18} />
            <span className="text-sm font-medium">{property.bathrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Square size={18} />
            <span className="text-sm font-medium">{property.area.toLocaleString()} sq m</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-charcoal/60 uppercase tracking-wider bg-off-white px-3 py-1 rounded-full">
            {property.type}
          </span>
          
          <Link to={`/property/${property._id || property.id}`}>
            <motion.button
              whileHover={{ x: 5 }}
              className="flex items-center gap-2 text-champagne font-semibold hover:text-champagne/80 transition-colors min-h-11"
            >
              View Details
              <ArrowRight size={16} />
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
