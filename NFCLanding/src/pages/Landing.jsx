import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import DemosSection from "../components/DemosSection";
import Services from "../components/Services";
import UseCases from "../components/UseCases";
import DashboardPreview from "../components/DashboardPreview";
import Pricing from "../components/Pricing";
import CTA from "../components/CTA";
import ContactForm from "../components/ContactForm";
import Footer from "../components/Footer";

function Landing() {
  return (
    <div className="landing">
      <Navbar />

      <main>
        <Hero />
        <HowItWorks />
        <DemosSection />
        <Services />
        <UseCases />
        <DashboardPreview />
        <Pricing />
        <CTA />
        <ContactForm />
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
