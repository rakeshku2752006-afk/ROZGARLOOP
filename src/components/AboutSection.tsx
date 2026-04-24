import { motion } from "framer-motion";
import { Target, Eye } from "lucide-react";

const AboutSection = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-sm font-semibold text-primary tracking-widest uppercase">About</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">
            About <span className="gradient-text">ROJGAR LOOP</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-8"
          >
            <Target className="w-10 h-10 text-accent mb-4" />
            <h3 className="font-display text-xl font-bold mb-3">Our Mission</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              To empower every skilled individual in India by creating a decentralized skill economy 
              where talent meets opportunity — bridging the gap between informal skills and formal income.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-8"
          >
            <Eye className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-display text-xl font-bold mb-3">Our Vision</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              To build India's largest parallel economy powered by skills, trust, and technology — 
              where every worker has a digital identity, verifiable reputation, and fair income.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
