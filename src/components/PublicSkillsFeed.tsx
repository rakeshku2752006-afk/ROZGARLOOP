import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Star, IndianRupee, MessageCircle, Briefcase, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import MessageDialog from "@/components/chat/MessageDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ProfileLite {
  user_id: string;
  display_name: string;
  skill_id: string | null;
  growth_level: number;
  average_rating: number;
  total_jobs_completed: number;
  location: string | null;
}

interface SkillRow {
  id: string;
  user_id: string;
  skill_name: string;
  description: string | null;
  experience_level: string;
  price_per_job: number;
  location: string | null;
  availability: boolean;
  created_at: string;
  profile?: ProfileLite | null;
}

const GROWTH_LABELS = ["Beginner", "Trusted", "Verified Pro", "Champion", "Leader"];

interface Props {
  limit?: number;
  showViewAll?: boolean;
  title?: string;
  subtitle?: string;
}

const PublicSkillsFeed = ({ limit = 24, showViewAll = true, title, subtitle }: Props) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SkillRow | null>(null);
  const [chatTarget, setChatTarget] = useState<{ id: string; name: string; skillId: string; skillName: string } | null>(null);

  const fetchSkills = async () => {
    setLoading(true);
    let q = supabase
      .from("skills")
      .select("*")
      .eq("availability", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (search.trim()) q = q.ilike("skill_name", `%${search.trim()}%`);
    if (location.trim()) q = q.ilike("location", `%${location.trim()}%`);
    const { data: skillsData, error } = await q;
    if (error) {
      console.error("skills fetch error:", error);
      setSkills([]);
      setLoading(false);
      return;
    }

    const userIds = Array.from(new Set((skillsData ?? []).map((s) => s.user_id)));
    let profilesById: Record<string, ProfileLite> = {};
    if (userIds.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id, display_name, skill_id, growth_level, average_rating, total_jobs_completed, location")
        .in("user_id", userIds);
      profilesById = Object.fromEntries((profs ?? []).map((p: any) => [p.user_id, p]));
    }
    const merged = (skillsData ?? []).map((s: any) => ({ ...s, profile: profilesById[s.user_id] ?? null }));
    setSkills(merged as SkillRow[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchSkills();
    const ch = supabase
      .channel("public-skills-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "skills" }, () => fetchSkills())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchSkills, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, location]);

  const handleContact = (s: SkillRow) => {
    if (!user) { navigate("/auth"); return; }
    if (user.id === s.user_id) return;
    setChatTarget({
      id: s.user_id,
      name: s.profile?.display_name ?? "Provider",
      skillId: s.id,
      skillName: s.skill_name,
    });
  };

  return (
    <section id="explore" className="py-20 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 glass-card rounded-full px-4 py-1.5 mb-4">
            <Briefcase className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">Live Marketplace</span>
          </div>
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-3">
            <span className="gradient-text">{title ?? "Explore Skills"}</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subtitle ?? "Real services posted by real people across India. Search, connect, hire."}
          </p>
        </motion.div>

        {/* Search */}
        <div className="glass-card rounded-2xl p-4 md:p-5 mb-8 max-w-3xl mx-auto">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search posted job (e.g. Plumber, Tutor)…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-secondary/40 border-border/60"
                maxLength={100}
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="City or area…"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 bg-secondary/40 border-border/60"
                maxLength={100}
              />
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <p className="text-center text-muted-foreground">Loading…</p>
        ) : skills.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No posted jobs found. Try a different search or be the first to post one!</p>
            <Button onClick={() => navigate(user ? "/dashboard" : "/auth")} className="mt-4 gradient-button text-primary-foreground">
              Post Your Skill
            </Button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
              {skills.map((s) => (
                <motion.button
                  key={s.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelected(s)}
                  className="glass-card rounded-xl p-5 text-left hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full gradient-button flex items-center justify-center text-primary-foreground font-bold">
                      {s.profile?.display_name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{s.profile?.display_name ?? "Provider"}</p>
                      <p className="text-xs text-accent truncate">{s.profile?.skill_id}</p>
                    </div>
                  </div>
                  <h4 className="font-display font-bold text-foreground mb-1 capitalize">{s.skill_name}</h4>
                  {s.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{s.description}</p>}
                  <div className="flex flex-wrap gap-2 text-xs mb-3">
                    <span className="bg-primary/15 text-primary px-2 py-1 rounded capitalize">{s.experience_level}</span>
                    <span className="bg-secondary px-2 py-1 rounded text-muted-foreground">{GROWTH_LABELS[(s.profile?.growth_level ?? 1) - 1]}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Star className="w-3 h-3 text-accent" /> {Number(s.profile?.average_rating ?? 0).toFixed(1)}
                      {s.location && <><MapPin className="w-3 h-3 ml-1" /> <span className="truncate max-w-[80px]">{s.location}</span></>}
                    </div>
                    <div className="flex items-center text-accent font-bold">
                      <IndianRupee className="w-3 h-3" />{(Number(s.price_per_job) * 100).toFixed(0)}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            {showViewAll && (
              <div className="text-center mt-10">
                <Button
                  onClick={() => navigate("/jobs")}
                  className="gradient-button text-primary-foreground font-semibold px-8 py-3 rounded-xl glow-saffron"
                >
                  View All Posted Jobs
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="bg-card border-border max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl capitalize">{selected.skill_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full gradient-button flex items-center justify-center text-primary-foreground font-bold text-lg">
                    {selected.profile?.display_name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{selected.profile?.display_name ?? "Provider"}</p>
                    <p className="text-xs text-accent">{selected.profile?.skill_id}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Star className="w-3 h-3 text-accent" />
                      {Number(selected.profile?.average_rating ?? 0).toFixed(1)} · {selected.profile?.total_jobs_completed ?? 0} jobs
                    </div>
                  </div>
                </div>
                {selected.description && (
                  <p className="text-sm text-muted-foreground">{selected.description}</p>
                )}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-secondary/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Experience</p>
                    <p className="font-semibold capitalize text-foreground">{selected.experience_level}</p>
                  </div>
                  <div className="bg-secondary/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">Price / job</p>
                    <p className="font-semibold text-accent flex items-center"><IndianRupee className="w-3 h-3" />{(Number(selected.price_per_job) * 100).toFixed(0)}</p>
                  </div>
                  {selected.location && (
                    <div className="bg-secondary/40 rounded-lg p-3 col-span-2">
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="font-semibold text-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{selected.location}</p>
                    </div>
                  )}
                </div>
                {user?.id === selected.user_id ? (
                  <p className="text-xs text-muted-foreground text-center">This is your own listing.</p>
                ) : (
                  <Button
                    onClick={() => { handleContact(selected); setSelected(null); }}
                    className="w-full gradient-button text-primary-foreground font-semibold"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {user ? "Message Provider" : "Sign in to Message"}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {chatTarget && (
        <MessageDialog
          open={!!chatTarget}
          onOpenChange={(v) => !v && setChatTarget(null)}
          otherUserId={chatTarget.id}
          otherUserName={chatTarget.name}
          skillId={chatTarget.skillId}
          skillName={chatTarget.skillName}
        />
      )}
    </section>
  );
};

export default PublicSkillsFeed;
