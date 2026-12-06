import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header/Header";
import Hero from "./Hero/Hero";
import Features from "./Features/Features";
import HowItWorks from "./HowItWorks/HowItWorks";
import Footer from "./Footer/Footer";
import Dashboard from "./Dashboard/Dashboard";
import useSession from "../../hooks/useSession";

const HomePage = () => {
  const { hash } = useLocation();
  const session = useSession();

  // Scroll to a section (e.g. /#features) when arriving via a link, or to the top otherwise
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash, session]);

  // Logged in: personal overview. Logged out: the landing page.
  if (session) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Header />
        <main className="flex-1">
          <Dashboard email={session.user.email ?? ""} />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <Header />
      {/* Wait for the session check, so logged-in users don't see the landing page flash */}
      {session === null && (
        <>
          <Hero />
          <Features />
          <HowItWorks />
        </>
      )}
      {session === undefined && (
        <div className="min-h-[70vh] flex items-center justify-center" role="status" aria-label="Loading">
          <span className="w-8 h-8 rounded-full border-[3px] border-blue-600 border-t-transparent animate-spin" />
        </div>
      )}
      <Footer />
    </>
  );
};

export default HomePage;
