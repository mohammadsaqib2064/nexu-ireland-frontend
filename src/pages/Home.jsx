import { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import FeaturedGrid from '../components/FeaturedGrid';
import About from '../components/About';
import Footer from '../components/Footer';

const Home = () => {
  const [filters, setFilters] = useState({
    type: '',
    priceRange: '',
  });

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
    setTimeout(() => {
      const propertiesSection = document.getElementById('properties');
      if (propertiesSection) {
        propertiesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleResetFilters = () => {
    const defaultFilters = { type: '', priceRange: '' };
    setFilters(defaultFilters);
  };

  return (
    <div className="min-h-screen bg-off-white">
      <Navbar />
      <Hero filters={filters} onFilterChange={handleFilterChange} onSearch={handleSearch} />
      <FeaturedGrid filters={filters} onResetFilters={handleResetFilters} />
      <About />
      <Footer />
    </div>
  );
};

export default Home;
