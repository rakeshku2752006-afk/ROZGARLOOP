import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Wallet, ArrowDownToLine, IndianRupee } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const WalletCard = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchBalance = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("skill_credits")
      .select("balance")
      .eq("user_id", user.id)
      .maybeSingle();
    setBalance(Number(data?.balance ?? 0));
    setLoading(false);
  };

  useEffect(() => { fetchBalance(); }, [user]);

  const handleWithdraw = () => {
    if (balance <= 0) {
      toast.error("No credits to withdraw");
      return;
    }
    const commission = balance * 0.02;
    const payout = balance - commission;
    toast.info(`Withdrawal: ₹${(payout * 100).toFixed(0)} (2% commission: ₹${(commission * 100).toFixed(0)})`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl p-6 glow-emerald"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-primary" />
        </div>
        <h3 className="font-display font-bold text-foreground">Skill Credit Wallet</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-muted-foreground">Total Credits</p>
          <p className="text-3xl font-display font-bold text-foreground">
            {loading ? "..." : balance.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">INR Value</p>
          <div className="flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-accent" />
            <p className="text-3xl font-display font-bold text-accent">
              {loading ? "..." : (balance * 100).toFixed(0)}
            </p>
          </div>
        </div>
      </div>

      <Button onClick={handleWithdraw} className="w-full gradient-button text-primary-foreground font-semibold" size="sm">
        <ArrowDownToLine className="w-4 h-4 mr-2" /> Withdraw to Bank (2% fee)
      </Button>
    </motion.div>
  );
};

export default WalletCard;
