import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header/Header";
import Hero from "./Hero/Hero";
import Features from "./Features/Features";
import HowItWorks from "./HowItWorks/HowItWorks";
import Footer from "./Footer/Footer";

const HomePage = () => {
  const { hash } = useLocation();

  // Scroll to a section (e.g. /#features) when arriving via a link, or to the top otherwise
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <>
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <Footer />
    </>
  );
};

export default HomePage;
