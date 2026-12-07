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

const retailItems = [
  "Góndola",
  "Mostrador",
  "Caja",
  "Farmacia",
  "Promos",
  "Retiro",
  "Delivery",
];

function Landing() {
  return (
    <div className="landing">
      <Navbar />

      <main>
        <Hero />

        <div className="lp-retail-strip" aria-hidden="true">
          <div className="lp-retail-strip__track">
            {[...retailItems, ...retailItems].map((item, index) => (
              <span key={`${item}-${index}`}>{item}</span>
            ))}
          </div>
        </div>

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
