import React from 'react';
import LandingNavbar from '../components/landing/LandingNavbar';
import LandingHero from '../components/landing/LandingHero';
import ProductShowcase from '../components/landing/ProductShowcase';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import ArchitectureShowcase from '../components/landing/ArchitectureShowcase';
import WhyArchMindSection from '../components/landing/WhyArchMindSection';
import TechStackSection from '../components/landing/TechStackSection';
import FAQSection from '../components/landing/FAQSection';
import FinalCTA from '../components/landing/FinalCTA';
import LandingFooter from '../components/landing/LandingFooter';

const Landing = () => {
  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col font-sans selection:bg-primary-500/30 selection:text-primary-200">
      {/* 1. Sticky Navigation Bar */}
      <LandingNavbar />

      <main className="flex-grow">
        {/* 2. Hero Section */}
        <LandingHero />

        {/* 3. Product Showcase */}
        <ProductShowcase />

        {/* 4. Core Features */}
        <FeaturesSection />

        {/* 5. How It Works */}
        <HowItWorksSection />

        {/* 6. Architecture Showcase */}
        <ArchitectureShowcase />

        {/* 7. Why ArchMind */}
        <WhyArchMindSection />

        {/* 8. Technology Stack */}
        <TechStackSection />

        {/* 9. Developer FAQ */}
        <FAQSection />

        {/* 10. Final Conversion CTA */}
        <FinalCTA />
      </main>

      {/* 11. Footer */}
      <LandingFooter />
    </div>
  );
};

export default Landing;
