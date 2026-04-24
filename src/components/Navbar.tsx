import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-accent" />
          <span className="font-display font-bold text-lg tracking-tight">ROJGAR LOOP</span>
        </div>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#explore" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Explore</a>
          <a href="#how" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
          <a href="#analyzer" className="text-sm text-muted-foreground hover:text-foreground transition-colors">AI Analyzer</a>
          <a href="#growth" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Growth Ladder</a>
          <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</a>
          <button onClick={() => navigate(user ? "/dashboard" : "/auth")} className="gradient-button text-primary-foreground font-semibold px-5 py-2 rounded-lg text-sm">
            {user ? "Dashboard" : "Get Started"}
          </button>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-card border-t border-border/50"
          >
            <div className="container mx-auto px-6 py-4 flex flex-col gap-4">
              <a href="#explore" className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>Explore</a>
              <a href="#how" className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>How It Works</a>
              <a href="#analyzer" className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>AI Analyzer</a>
              <a href="#growth" className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>Growth Ladder</a>
              <a href="#about" className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>About</a>
              <button onClick={() => { setOpen(false); navigate(user ? "/dashboard" : "/auth"); }} className="gradient-button text-primary-foreground font-semibold px-5 py-2 rounded-lg text-sm w-full">
                {user ? "Dashboard" : "Get Started"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
