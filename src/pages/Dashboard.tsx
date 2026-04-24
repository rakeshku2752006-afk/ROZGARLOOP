import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import PostSkillDashboard from "@/components/dashboard/PostSkillDashboard";
import NeedSkillDashboard from "@/components/dashboard/NeedSkillDashboard";

const Dashboard = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
        <div className="animate-pulse text-foreground font-display text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
        <div className="text-foreground font-display text-xl">Setting up your profile...</div>
      </div>
    );
  }

  return profile.user_type === "post_skill" ? <PostSkillDashboard /> : <NeedSkillDashboard />;
};

export default Dashboard;
