import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, LogOut, Search, Star, MapPin, IndianRupee, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import WalletCard from "./WalletCard";
import Inbox from "@/components/chat/Inbox";
import MessageDialog from "@/components/chat/MessageDialog";

const GROWTH_LABELS = ["Beginner", "Trusted", "Verified Pro", "Champion", "Leader"];

const NeedSkillDashboard = () => {
  const { profile, signOut, user } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [chat, setChat] = useState<{ id: string; name: string; skillId: string; skillName: string } | null>(null);

  const fetchSkills = async () => {
    let query = supabase.from("skills").select("*").eq("availability", true);
    if (searchQuery.trim()) query = query.ilike("skill_name", `%${searchQuery.trim()}%`);
    if (locationFilter.trim()) query = query.ilike("location", `%${locationFilter.trim()}%`);
    const { data: skillsData } = await query.order("created_at", { ascending: false }).limit(20);
    const userIds = Array.from(new Set((skillsData ?? []).map((s: any) => s.user_id)));
    let profMap: Record<string, any> = {};
    if (userIds.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id, display_name, skill_id, growth_level, average_rating, avatar_url")
        .in("user_id", userIds);
      profMap = Object.fromEntries((profs ?? []).map((p: any) => [p.user_id, p]));
    }
    setSkills((skillsData ?? []).map((s: any) => ({ ...s, profiles: profMap[s.user_id] ?? null })));
  };

  useEffect(() => {
    fetchSkills();
    const ch = supabase
      .channel("need-skill-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "skills" }, () => fetchSkills())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, locationFilter]);

  const handleLogout = async () => { await signOut(); navigate("/"); };

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-hero)" }}>
      <nav className="glass-card border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <Zap className="w-6 h-6 text-accent" />
            <span className="font-display font-bold text-lg">ROJGAR LOOP</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">{profile?.display_name}</p>
              <p className="text-xs text-muted-foreground">Skill Seeker</p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <WalletCard />
          <Inbox />
        </div>

        {/* Search */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="font-display font-bold text-foreground mb-4">Find Skilled Workers</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search skills..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10 bg-secondary/50" maxLength={100} />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Filter by location..." value={locationFilter} onChange={e => setLocationFilter(e.target.value)} className="pl-10 bg-secondary/50" maxLength={100} />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.length === 0 ? (
            <p className="text-muted-foreground text-sm col-span-full text-center py-12">No skills found. Try a different search.</p>
          ) : (
            skills.map(s => {
              const p = s.profiles as any;
              return (
                <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5 hover:border-primary/50 transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {p?.display_name?.[0] ?? "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{p?.display_name ?? "Unknown"}</p>
                      <p className="text-xs text-accent">{p?.skill_id}</p>
                    </div>
                  </div>
                  <h4 className="font-display font-bold text-foreground mb-1">{s.skill_name}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{s.description}</p>
                  <div className="flex flex-wrap gap-2 text-xs mb-3">
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded capitalize">{s.experience_level}</span>
                    <span className="bg-secondary px-2 py-1 rounded text-muted-foreground">Lvl {GROWTH_LABELS[(p?.growth_level ?? 1) - 1]}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Star className="w-3 h-3 text-accent" /> {Number(p?.average_rating ?? 0).toFixed(1)}
                      {s.location && <><MapPin className="w-3 h-3" /> {s.location}</>}
                    </div>
                    <div className="flex items-center text-accent font-bold">
                      <IndianRupee className="w-3 h-3" />{(Number(s.price_per_job) * 100).toFixed(0)}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={() => setChat({ id: s.user_id, name: p?.display_name ?? "Provider", skillId: s.id, skillName: s.skill_name })}>
                      <MessageCircle className="w-3 h-3 mr-1" /> Contact
                    </Button>
                    <Button size="sm" className="flex-1 gradient-button text-primary-foreground text-xs" onClick={() => setChat({ id: s.user_id, name: p?.display_name ?? "Provider", skillId: s.id, skillName: s.skill_name })}>
                      Hire Now
                    </Button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {chat && (
        <MessageDialog
          open={!!chat}
          onOpenChange={(v) => !v && setChat(null)}
          otherUserId={chat.id}
          otherUserName={chat.name}
          skillId={chat.skillId}
          skillName={chat.skillName}
        />
      )}
    </div>
  );
};

export default NeedSkillDashboard;
