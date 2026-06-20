import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Exposed from "./components/Exposed";
import Invocation from "./components/Invocation";
import HowItWorks from "./components/HowItWorks";
import Oracle from "./components/Oracle";
import Guards from "./components/Guards";
import Oath from "./components/Oath";
import CTA from "./components/CTA";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="grain">
      <Nav />
      <main>
        <Hero />
        <div className="rule-glint mx-auto max-w-6xl opacity-50" />
        <Exposed />
        <Invocation />
        <div className="rule-glint mx-auto max-w-6xl opacity-50" />
        <HowItWorks />
        <Oracle />
        <Guards />
        <Oath />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
