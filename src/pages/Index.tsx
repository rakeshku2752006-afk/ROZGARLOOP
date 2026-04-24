import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PublicSkillsFeed from "@/components/PublicSkillsFeed";
import HowItWorks from "@/components/HowItWorks";
import AIAnalyzer from "@/components/AIAnalyzer";
import GrowthLadder from "@/components/GrowthLadder";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <div id="explore"><PublicSkillsFeed /></div>
      <div id="how"><HowItWorks /></div>
      <div id="analyzer"><AIAnalyzer /></div>
      <div id="growth"><GrowthLadder /></div>
      <div id="about"><AboutSection /></div>
      <Footer />
    </div>
  );
};

export default Index;
