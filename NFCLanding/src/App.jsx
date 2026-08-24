import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Services from "./components/Services";
import UseCases from "./components/UseCases";
import DashboardPreview from "./components/DashboardPreview";
import Pricing from "./components/Pricing";
import CTA from "./components/CTA";
import ContactForm from "./components/ContactForm";
import Footer from "./components/Footer";

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <HowItWorks />
        <Services />
        <UseCases />
        <DashboardPreview />
        <Pricing />
        <CTA />
        <ContactForm />
      </main>

      <Footer />
    </>
  );
}

export default App;