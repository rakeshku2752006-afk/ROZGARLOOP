import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read: boolean;
}

interface MessageDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  otherUserId: string;
  otherUserName: string;
  skillId?: string | null;
  skillName?: string;
}

const MessageDialog = ({ open, onOpenChange, otherUserId, otherUserName, skillId, skillName }: MessageDialogProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadMessages = async () => {
    if (!user || !otherUserId) return;
    const { data } = await supabase
      .from("messages")
      .select("*")
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
      .order("created_at", { ascending: true })
      .limit(200);
    setMessages((data ?? []) as Message[]);
    // mark received as read
    await supabase.from("messages").update({ read: true }).eq("receiver_id", user.id).eq("sender_id", otherUserId).eq("read", false);
  };

  useEffect(() => {
    if (!open || !user) return;
    loadMessages();

    const channel = supabase
      .channel(`chat-${user.id}-${otherUserId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const m = payload.new as Message;
          const involves =
            (m.sender_id === user.id && m.receiver_id === otherUserId) ||
            (m.sender_id === otherUserId && m.receiver_id === user.id);
          if (involves) setMessages((prev) => [...prev, m]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, user?.id, otherUserId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!user) {
      toast.error("Please sign in to send messages");
      onOpenChange(false);
      navigate("/auth");
      return;
    }
    setSending(true);
    const content = draft.trim();
    setDraft("");
    const { error } = await supabase.from("messages").insert({
      sender_id: user.id,
      receiver_id: otherUserId,
      skill_id: skillId ?? null,
      content,
    });
    if (error) {
      toast.error(error.message);
      setDraft(content);
    }
    setSending(false);
  };

  if (!user) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display">Sign in to chat</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">You need an account to message {otherUserName}.</p>
          <Button onClick={() => { onOpenChange(false); navigate("/auth"); }} className="gradient-button text-primary-foreground">
            Sign in / Sign up
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-lg p-0 overflow-hidden">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border/50">
          <DialogTitle className="flex items-center gap-2 font-display">
            <MessageCircle className="w-5 h-5 text-primary" />
            <div>
              <div>{otherUserName}</div>
              {skillName && <div className="text-xs font-normal text-muted-foreground">about: {skillName}</div>}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div ref={scrollRef} className="h-80 overflow-y-auto px-5 py-4 space-y-2 bg-background/40">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12">No messages yet. Say hello! 👋</p>
          ) : (
            messages.map((m) => {
              const mine = m.sender_id === user.id;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? "gradient-button text-primary-foreground rounded-br-sm" : "bg-secondary text-secondary-foreground rounded-bl-sm"}`}>
                    {m.content}
                    <div className={`text-[10px] mt-1 opacity-70 ${mine ? "text-primary-foreground" : "text-muted-foreground"}`}>
                      {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={sendMessage} className="flex gap-2 p-3 border-t border-border/50 bg-card">
          <Input
            placeholder="Type a message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={1000}
            className="bg-secondary/50"
          />
          <Button type="submit" size="icon" disabled={sending || !draft.trim()} className="gradient-button text-primary-foreground">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MessageDialog;
