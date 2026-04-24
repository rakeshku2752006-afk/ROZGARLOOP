import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, LogOut, Plus, Star, TrendingUp, Briefcase, Award } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import WalletCard from "./WalletCard";
import Inbox from "@/components/chat/Inbox";

const GROWTH_LABELS = ["Beginner", "Trusted", "Verified Pro", "Skill Champion", "Skill Leader"];

const PostSkillDashboard = () => {
  const { profile, signOut, user } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ skill_name: "", description: "", experience_level: "beginner", price_per_job: "", location: "" });

  const fetchData = async () => {
    if (!user) return;
    const [skillsRes, txRes] = await Promise.all([
      supabase.from("skills").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("transactions").select("*").or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`).order("created_at", { ascending: false }).limit(5),
    ]);
    setSkills(skillsRes.data ?? []);
    setTransactions(txRes.data ?? []);
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("skills").insert({
      user_id: user.id,
      skill_name: form.skill_name.trim(),
      description: form.description.trim(),
      experience_level: form.experience_level,
      price_per_job: Number(form.price_per_job) || 0,
      location: form.location.trim(),
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Skill posted!");
    setShowForm(false);
    setForm({ skill_name: "", description: "", experience_level: "beginner", price_per_job: "", location: "" });
    fetchData();
  };

  const handleLogout = async () => { await signOut(); navigate("/"); };

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      {/* Header */}
      <nav className="glass-card border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <Zap className="w-6 h-6 text-accent" />
            <span className="font-display font-bold text-lg">ROJGAR LOOP</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{profile?.display_name}</p>
              <p className="text-xs text-accent">{profile?.skill_id}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 space-y-6">
        {/* Wallet + Stats */}
        <div className="grid md:grid-cols-2 gap-6">
          <WalletCard />
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-5 h-5 text-accent" />
              <h3 className="font-display font-bold text-foreground">Growth Level</h3>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl font-display font-bold text-accent">Level {profile?.growth_level ?? 1}</span>
              <span className="text-muted-foreground">— {GROWTH_LABELS[(profile?.growth_level ?? 1) - 1]}</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2 mt-2">
              <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${((profile?.growth_level ?? 1) / 5) * 100}%` }} />
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center">
                <Briefcase className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
                <p className="text-lg font-bold text-foreground">{profile?.total_jobs_completed ?? 0}</p>
                <p className="text-xs text-muted-foreground">Jobs Done</p>
              </div>
              <div className="text-center">
                <Star className="w-4 h-4 mx-auto text-accent mb-1" />
                <p className="text-lg font-bold text-foreground">{Number(profile?.average_rating ?? 0).toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Rating</p>
              </div>
              <div className="text-center">
                <TrendingUp className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-lg font-bold text-foreground">{skills.length}</p>
                <p className="text-xs text-muted-foreground">Skills</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* My Skills */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-foreground">My Skills</h3>
            <Button size="sm" className="gradient-button text-primary-foreground" onClick={() => setShowForm(!showForm)}>
              <Plus className="w-4 h-4 mr-1" /> Post Skill
            </Button>
          </div>

          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} onSubmit={handleAddSkill} className="grid sm:grid-cols-2 gap-3 mb-6 p-4 rounded-lg bg-secondary/30">
              <Input placeholder="Skill Name" value={form.skill_name} onChange={e => setForm(f => ({ ...f, skill_name: e.target.value }))} required maxLength={100} className="bg-secondary/50" />
              <Input placeholder="Location" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} maxLength={100} className="bg-secondary/50" />
              <Input placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} maxLength={500} className="bg-secondary/50" />
              <Input placeholder="Price per job (credits)" type="number" value={form.price_per_job} onChange={e => setForm(f => ({ ...f, price_per_job: e.target.value }))} className="bg-secondary/50" />
              <select value={form.experience_level} onChange={e => setForm(f => ({ ...f, experience_level: e.target.value }))} className="rounded-md bg-secondary/50 border border-border px-3 py-2 text-sm text-foreground">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
              <Button type="submit" className="gradient-button text-primary-foreground">Submit</Button>
            </motion.form>
          )}

          {skills.length === 0 ? (
            <p className="text-muted-foreground text-sm">No skills posted yet. Click "Post Skill" to add one.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {skills.map(s => (
                <div key={s.id} className="bg-secondary/30 rounded-lg p-4">
                  <h4 className="font-semibold text-foreground">{s.skill_name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="capitalize">{s.experience_level}</span>
                    <span>₹{(Number(s.price_per_job) * 100).toFixed(0)}/job</span>
                    {s.location && <span>{s.location}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inbox + Recent Activity */}
        <div className="grid md:grid-cols-2 gap-6">
          <Inbox />
          <div className="glass-card rounded-xl p-6">
            <h3 className="font-display font-bold text-foreground mb-4">Recent Activity</h3>
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm">No transactions yet.</p>
            ) : (
              <div className="space-y-3">
                {transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between bg-secondary/30 rounded-lg p-3">
                    <div>
                      <p className="text-sm text-foreground">{tx.description ?? tx.type}</p>
                      <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className={`font-mono font-bold ${tx.to_user_id === user?.id ? "text-primary" : "text-destructive"}`}>
                      {tx.to_user_id === user?.id ? "+" : "-"}{Number(tx.amount).toFixed(1)} SC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostSkillDashboard;
