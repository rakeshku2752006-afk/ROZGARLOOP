import { motion } from "framer-motion";
import { Star, Shield, Award, Crown, Trophy } from "lucide-react";

const levels = [
  { icon: Star, title: "Skill Beginner", desc: "0–5 jobs completed", color: "text-muted-foreground", progress: 20, badge: "🌱" },
  { icon: Shield, title: "Trusted Worker", desc: "5+ jobs + 4★ rating", color: "text-primary", progress: 40, badge: "🛡️" },
  { icon: Award, title: "Verified Pro", desc: "20+ jobs + 4.5★ rating", color: "text-emerald-light", progress: 65, badge: "✅" },
  { icon: Crown, title: "Skill Champion", desc: "50+ jobs + High reviews", color: "text-accent", progress: 85, badge: "👑" },
  { icon: Trophy, title: "Skill Leader", desc: "100+ jobs + Community leader", color: "text-accent", progress: 100, badge: "🏆" },
];

const GrowthLadder = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-primary tracking-widest uppercase">Level Up</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">
            Growth <span className="gradient-text-gold">Ladder</span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">Climb the ranks, earn badges, and unlock premium opportunities as you grow.</p>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-4">
          {levels.map((level, i) => (
            <motion.div
              key={level.title}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card rounded-2xl p-6 flex items-center gap-5 group hover:border-primary/30 transition-all duration-500"
            >
              <span className="text-3xl">{level.badge}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`font-display font-bold ${level.color}`}>{level.title}</h3>
                  <span className="text-xs text-muted-foreground hidden sm:block">Level {i + 1}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">{level.desc}</p>
                <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${level.progress}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: i * 0.15 }}
                    className="h-full rounded-full gradient-button"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GrowthLadder;
