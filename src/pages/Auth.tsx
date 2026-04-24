import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, UserCheck, Briefcase, Mail, Lock, User, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Auth = () => {
  const [mode, setMode] = useState<"select" | "login" | "signup">("select");
  const [userType, setUserType] = useState<"post_skill" | "need_skill">("need_skill");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { signUp, signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (mode === "signup") {
      if (!displayName.trim()) {
        toast.error("Please enter your name");
        setIsLoading(false);
        return;
      }
      const { error } = await signUp(email, password, displayName, userType);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Account created! Welcome to Rojgar Loop");
        navigate("/dashboard");
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(error.message);
      } else {
        navigate("/dashboard");
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--gradient-hero)" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4 cursor-pointer" onClick={() => navigate("/")}>
            <Zap className="w-8 h-8 text-accent" />
            <span className="font-display font-bold text-2xl">ROJGAR LOOP</span>
          </div>
        </div>

        {mode === "select" ? (
          <div className="space-y-4">
            <h2 className="text-xl font-display font-bold text-center text-foreground mb-6">How do you want to join?</h2>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setUserType("need_skill"); setMode("signup"); }}
              className="w-full glass-card rounded-xl p-6 text-left hover:border-primary/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-foreground">Need Skill</h3>
                  <p className="text-sm text-muted-foreground">Hire skilled workers near you</p>
                </div>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setUserType("post_skill"); setMode("signup"); }}
              className="w-full glass-card rounded-xl p-6 text-left hover:border-accent/50 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-foreground">Post Skill</h3>
                  <p className="text-sm text-muted-foreground">Offer your services & earn credits</p>
                </div>
              </div>
            </motion.button>

            <div className="text-center pt-4">
              <p className="text-muted-foreground text-sm">
                Already have an account?{" "}
                <button onClick={() => setMode("login")} className="text-primary hover:underline font-medium">
                  Sign In
                </button>
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-xl p-8">
            <button
              onClick={() => setMode("select")}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <h2 className="text-xl font-display font-bold text-foreground mb-1">
              {mode === "signup" ? "Create Account" : "Welcome Back"}
            </h2>
            {mode === "signup" && (
              <p className="text-sm text-muted-foreground mb-6">
                Joining as <span className="text-accent font-medium">{userType === "post_skill" ? "Skill Provider" : "Skill Seeker"}</span>
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {mode === "signup" && (
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Full Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="pl-10 bg-secondary/50 border-border/50"
                    required
                    maxLength={100}
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border/50"
                  required
                  maxLength={255}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border/50"
                  required
                  minLength={6}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full gradient-button text-primary-foreground font-semibold">
                {isLoading ? "Loading..." : mode === "signup" ? "Create Account" : "Sign In"}
              </Button>
            </form>

            <div className="text-center mt-6">
              <p className="text-muted-foreground text-sm">
                {mode === "signup" ? "Already have an account? " : "Don't have an account? "}
                <button
                  onClick={() => setMode(mode === "signup" ? "login" : "select")}
                  className="text-primary hover:underline font-medium"
                >
                  {mode === "signup" ? "Sign In" : "Sign Up"}
                </button>
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Auth;
