import ScrollProgress from "@/components/ScrollProgress";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import PortfolioShorts from "@/components/PortfolioShorts";
import PortfolioLongform from "@/components/PortfolioLongform";
import Pricing from "@/components/Pricing";
import Process from "@/components/Process";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Header />
      <main>
        <Hero />
        <Services />
        <PortfolioShorts />
        <PortfolioLongform />
        <Pricing />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
