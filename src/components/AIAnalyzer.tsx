import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, MapPin, TrendingUp, Clock, Lightbulb, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

interface AnalysisResult {
  demand_level: string;
  demand_percentage: number;
  estimated_monthly_income: number;
  alternative_skill: string;
  alternative_skill_demand: string;
  learning_time_days: number;
  tips: string;
}

const AIAnalyzer = () => {
  const [skill, setSkill] = useState("");
  const [location, setLocation] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!skill.trim() || !location.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("ai-analyzer", {
        body: { skill: skill.trim(), location: location.trim() },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data as AnalysisResult);
    } catch (e: any) {
      toast.error(e.message || "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const demandColor = result?.demand_level === "high" ? "text-primary" : result?.demand_level === "low" ? "text-destructive" : "text-accent";

  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <span className="text-sm font-semibold text-accent tracking-widest uppercase">AI Powered</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">
            <span className="gradient-text">Income Analyzer</span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">Check your area's skill demand and discover your earning potential with our AI engine.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl mx-auto glass-card rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <Brain className="w-6 h-6 text-accent" />
            <h3 className="font-display font-bold text-lg">Check Your Area Skill Demand</h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Enter Skill</label>
              <Input value={skill} onChange={e => setSkill(e.target.value)} placeholder="e.g. Plumbing, Electrician" maxLength={100} className="bg-secondary border-border" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Your Location</label>
              <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Delhi, Mumbai" maxLength={100} className="bg-secondary border-border" />
            </div>
          </div>

          <button onClick={analyze} disabled={!skill.trim() || !location.trim() || loading} className="w-full gradient-button text-primary-foreground font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 transition-all">
            {loading ? <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <>Analyze Demand <ChevronRight className="w-4 h-4" /></>}
          </button>

          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-6 space-y-4">
                <div className="glass-card rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground flex items-center gap-2"><MapPin className="w-4 h-4" /> Demand Level</span>
                    <span className={`font-bold text-sm capitalize ${demandColor}`}>{result.demand_level}</span>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${result.demand_percentage}%` }} transition={{ duration: 1, ease: "easeOut" }} className="h-full rounded-full gradient-button" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-card rounded-xl p-4">
                    <TrendingUp className="w-5 h-5 text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">Est. Monthly Income</p>
                    <p className="font-display font-bold text-lg text-accent">₹{result.estimated_monthly_income?.toLocaleString("en-IN")}/mo</p>
                  </div>
                  <div className="glass-card rounded-xl p-4">
                    <Clock className="w-5 h-5 text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">Learning Time</p>
                    <p className="font-display font-bold text-lg">{result.learning_time_days} days</p>
                  </div>
                </div>

                <div className="glass-card rounded-xl p-4 flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Alternative Suggestion</p>
                    <p className="font-semibold text-sm">{result.alternative_skill} ({result.alternative_skill_demand} demand)</p>
                    {result.tips && <p className="text-xs text-muted-foreground mt-1">{result.tips}</p>}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default AIAnalyzer;
