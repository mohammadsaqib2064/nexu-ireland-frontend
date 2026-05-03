import { motion } from 'framer-motion';
import { Award, Users, Building2, TrendingUp, Shield, Globe } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Building2, value: '500+', label: 'Properties Listed' },
    { icon: Users, value: '10K+', label: 'Happy Clients' },
    { icon: Award, value: '15+', label: 'Years Experience' },
    { icon: TrendingUp, value: '98%', label: 'Success Rate' },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Trusted & Reliable',
      description: 'We have built our reputation on trust, transparency, and delivering exceptional results for our clients.',
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'We support both local and international landlords with compliant, transparent property management across Ireland.',
    },
    {
      icon: Award,
      title: 'Trusted in Dublin',
      description: 'Our Dublin-based team has built a strong reputation for reliability, responsive communication, and strong tenant outcomes.',
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: 'Our team of experienced professionals is dedicated to providing personalized service.',
    },
  ];

  return (
    <section id="about" className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-charcoal mb-4">
            About <span className="text-gradient">Nexus Ireland</span>
          </h2>
          <p className="text-lg text-charcoal/70 max-w-3xl mx-auto">
            A Dublin-based agency focused on premium property management, lettings, and investment support across Ireland.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-20">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center p-6 bg-off-white rounded-2xl hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-center mb-4">
                <div className="bg-champagne/10 p-4 rounded-full">
                  <stat.icon className="text-champagne" size={32} />
                </div>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-champagne mb-2">
                {stat.value}
              </h3>
              <p className="text-charcoal/70 font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-3xl md:text-4xl font-bold text-charcoal mb-6">
              Established Property Management in Dublin
            </h3>
            <div className="space-y-4 text-charcoal/80 leading-relaxed">
              <p>
                At Nexus Ireland, we manage residential portfolios with a long-term, performance-first approach. From Dublin city apartments to suburban family homes, we help owners protect value and reduce vacancy.
              </p>
              <p>
                Our specialists handle tenant sourcing, compliance, maintenance coordination, rent collection, and reporting in one streamlined service. Every process is designed to be clear, efficient, and accountable.
              </p>
              <p>
                We also work with international clients entering the Irish market, offering local expertise and hands-on support from onboarding through day-to-day management.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"
                alt="Ireland Property Management"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8 right-8">
                <h4 className="text-2xl font-bold text-off-white mb-2">
                  Dublin's Premium Property Partner
                </h4>
                <p className="text-off-white/90">
                  Managing high-quality Irish properties with consistency and care
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h3 className="text-3xl font-bold text-charcoal text-center mb-12">
            Why Choose <span className="text-gradient">Nexus Ireland</span>?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="p-6 bg-off-white rounded-xl hover:shadow-lg transition-all duration-300 hover:-translate-y-2"
              >
                <div className="bg-champagne/10 p-4 rounded-lg w-fit mb-4">
                  <feature.icon className="text-champagne" size={28} />
                </div>
                <h4 className="text-xl font-bold text-charcoal mb-3">
                  {feature.title}
                </h4>
                <p className="text-charcoal/70 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
