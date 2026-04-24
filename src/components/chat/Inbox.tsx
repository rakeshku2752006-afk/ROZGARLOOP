import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { MessageCircle } from "lucide-react";
import MessageDialog from "./MessageDialog";

interface Thread {
  otherUserId: string;
  otherName: string;
  lastContent: string;
  lastAt: string;
  unread: number;
}

const Inbox = () => {
  const { user } = useAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<{ id: string; name: string } | null>(null);

  const load = async () => {
    if (!user) return;
    const { data: msgs } = await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(200);

    const map = new Map<string, Thread>();
    (msgs ?? []).forEach((m: any) => {
      const otherId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
      if (!map.has(otherId)) {
        map.set(otherId, {
          otherUserId: otherId,
          otherName: "",
          lastContent: m.content,
          lastAt: m.created_at,
          unread: 0,
        });
      }
      if (m.receiver_id === user.id && !m.read) {
        const t = map.get(otherId)!;
        t.unread += 1;
      }
    });

    const ids = Array.from(map.keys());
    if (ids.length > 0) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", ids);
      profs?.forEach((p: any) => {
        const t = map.get(p.user_id);
        if (t) t.otherName = p.display_name;
      });
    }
    setThreads(Array.from(map.values()));
  };

  useEffect(() => {
    load();
    if (!user) return;
    const ch = supabase
      .channel("inbox-" + user.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-5 h-5 text-primary" />
        <h3 className="font-display font-bold text-foreground">Messages</h3>
      </div>
      {threads.length === 0 ? (
        <p className="text-muted-foreground text-sm">No conversations yet.</p>
      ) : (
        <div className="space-y-2">
          {threads.map(t => (
            <button
              key={t.otherUserId}
              onClick={() => setActive({ id: t.otherUserId, name: t.otherName || "User" })}
              className="w-full text-left bg-secondary/30 hover:bg-secondary/50 transition-colors rounded-lg p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full gradient-button flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                  {(t.otherName || "?")[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{t.otherName || "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.lastContent}</p>
                </div>
              </div>
              {t.unread > 0 && (
                <span className="bg-accent text-accent-foreground text-xs font-bold rounded-full px-2 py-0.5">{t.unread}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {active && (
        <MessageDialog
          open={!!active}
          onOpenChange={(v) => !v && setActive(null)}
          otherUserId={active.id}
          otherUserName={active.name}
        />
      )}
    </div>
  );
};

export default Inbox;
