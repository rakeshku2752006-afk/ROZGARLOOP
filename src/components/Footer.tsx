import { Zap } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border py-12">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-6 h-6 text-accent" />
              <span className="font-display font-bold text-lg">ROJGAR LOOP</span>
            </div>
            <p className="text-muted-foreground text-sm">India's First Skill-Based Parallel Economy</p>
          </div>
          <div>
            <h4 className="font-display font-bold mb-4 text-sm">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground transition-colors cursor-pointer">Explore Skills</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Post Your Skill</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">AI Analyzer</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Growth Ladder</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-bold mb-4 text-sm">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground transition-colors cursor-pointer">About Us</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Blog</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Contact</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">FAQ</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-bold mb-4 text-sm">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground transition-colors cursor-pointer">Privacy Policy</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Terms & Conditions</li>
              <li className="hover:text-foreground transition-colors cursor-pointer">Safety Guidelines</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Made with <span className="font-bold text-accent">BHARATMYST</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Founder & CEO — <span className="font-semibold text-foreground">Rohit Raj Jain</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
