import { motion } from "framer-motion";
import { Search, Briefcase, Wallet } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Post or Find Skill",
    description: "List your skills or search for workers near you. Our platform connects talent with demand instantly.",
    step: "01",
  },
  {
    icon: Briefcase,
    title: "Work & Earn Credits",
    description: "Complete jobs and earn Skill Credits. Build your reputation and climb the Growth Ladder.",
    step: "02",
  },
  {
    icon: Wallet,
    title: "Convert & Withdraw",
    description: "Convert credits to INR or use them to hire other skilled workers. ₹100 = 1 Skill Credit.",
    step: "03",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-primary tracking-widest uppercase">How It Works</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">
            Three Simple <span className="gradient-text-gold">Steps</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="glass-card rounded-2xl p-8 text-center relative group hover:border-primary/30 transition-all duration-500"
            >
              <span className="absolute -top-4 -right-2 font-display text-6xl font-bold text-primary/10 group-hover:text-primary/20 transition-colors">
                {step.step}
              </span>
              <div className="w-14 h-14 rounded-xl gradient-button flex items-center justify-center mx-auto mb-6">
                <step.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
