import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bed, Bath, Square, MapPin, ArrowLeft, Phone, Mail, CheckCircle } from 'lucide-react';
import { getPropertyById } from '../utils/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScheduleViewingModal from '../components/ScheduleViewingModal';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isViewingModalOpen, setIsViewingModalOpen] = useState(false);
  const [viewingSuccessMessage, setViewingSuccessMessage] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    const fetchProperty = async () => {
      try {
        const response = await getPropertyById(id);
        if (response.success) {
          setProperty(response.property);
          setActiveImageIndex(0);
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-off-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[80vh]">
          <p className="text-charcoal">Loading...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-off-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-charcoal mb-4">Property Not Found</h2>
            <Link to="/" className="text-champagne hover:underline">
              Return to Home
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const propertyImages =
    (() => {
      const fallbackImage =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'%3E%3Crect width='100%25' height='100%25' fill='%23f5f5f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777777' font-family='Arial' font-size='36'%3ENo Image%3C/text%3E%3C/svg%3E";
      return property?.images?.length > 0
        ? property.images
        : property?.image
          ? [property.image]
          : [fallbackImage];
    })();

  return (
    <div className="min-h-screen bg-off-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-charcoal hover:text-champagne transition-colors font-medium"
        >
          <ArrowLeft size={20} />
          Back to Properties
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12"
      >
        <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl">
          <img
            src={propertyImages[activeImageIndex] || propertyImages[0]}
            alt={property.title}
            className="w-full h-full object-cover"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
          
          <div className="absolute top-6 left-6 flex flex-wrap gap-3">
            {property.featured && (
              <div className="bg-champagne text-white px-4 py-2 rounded-full text-sm font-semibold">
                Featured
              </div>
            )}
            <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2">
              <MapPin size={16} className="text-champagne" />
              <span className="text-sm font-medium text-charcoal">{property.location}</span>
            </div>
          </div>
        </div>
        {propertyImages.length > 1 && (
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {propertyImages.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                className={`relative rounded-lg overflow-hidden border-2 transition-all min-h-11 ${
                  activeImageIndex === index ? 'border-champagne' : 'border-transparent hover:border-champagne/50'
                }`}
              >
                <img src={image} alt={`${property.title} ${index + 1}`} className="w-full aspect-video object-cover" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold text-charcoal mb-4">
                {property.title}
              </h1>
              <p className="text-3xl font-bold text-champagne mb-6">
                {formatPrice(property.price)}
              </p>
              
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 mb-8 p-4 sm:p-6 bg-white rounded-xl shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="bg-champagne/10 p-2 sm:p-3 rounded-lg">
                    <Bed className="text-champagne" size={20} />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-charcoal/70">Bedrooms</p>
                    <p className="text-lg sm:text-xl font-bold text-charcoal">{property.bedrooms}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-champagne/10 p-2 sm:p-3 rounded-lg">
                    <Bath className="text-champagne" size={20} />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-charcoal/70">Bathrooms</p>
                    <p className="text-lg sm:text-xl font-bold text-charcoal">{property.bathrooms}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-champagne/10 p-2 sm:p-3 rounded-lg">
                    <Square className="text-champagne" size={20} />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-charcoal/70">Area</p>
                    <p className="text-lg sm:text-xl font-bold text-charcoal">{property.area.toLocaleString()} sq m</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-champagne/10 p-2 sm:p-3 rounded-lg">
                    <MapPin className="text-champagne" size={20} />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-charcoal/70">Type</p>
                    <p className="text-lg sm:text-xl font-bold text-charcoal">{property.type}</p>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-2xl font-bold text-charcoal mb-4">Description</h2>
                <p className="text-charcoal/80 leading-relaxed text-lg">
                  {property.description}
                </p>
              </div>

            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="sticky top-20 sm:top-24 bg-white rounded-2xl shadow-xl p-4 sm:p-6"
            >
              <h3 className="text-xl sm:text-2xl font-bold text-charcoal mb-4 sm:mb-6">Interested in this property?</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 text-charcoal/70">
                  <Phone size={20} className="text-champagne" />
                  <span>+353 1 XXX XXXX</span>
                </div>
                <div className="flex items-center gap-3 text-charcoal/70">
                  <Mail size={20} className="text-champagne" />
                  <span>info@nexusireland.ie</span>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsViewingModalOpen(true)}
                className="w-full min-h-11 bg-champagne text-white py-4 rounded-lg font-semibold hover:bg-champagne/90 transition-colors shadow-lg mb-4"
              >
                Schedule a Viewing
              </motion.button>

              {viewingSuccessMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 flex items-start gap-2"
                >
                  <CheckCircle size={18} className="mt-0.5 flex-shrink-0" />
                  <p className="text-sm leading-relaxed">{viewingSuccessMessage}</p>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <Footer />
      <ScheduleViewingModal
        isOpen={isViewingModalOpen}
        onClose={() => setIsViewingModalOpen(false)}
        propertyId={property?._id}
        propertyTitle={property?.title}
        onSuccess={(message) => {
          setViewingSuccessMessage(message);
          setTimeout(() => setViewingSuccessMessage(''), 6000);
        }}
      />
    </div>
  );
};

export default PropertyDetails;
