import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Connexion — Memory Frame Admin" },
    { name: "description", content: "Connexion à l’espace d’administration de la boutique Memory Frame." },
    { property: "og:title", content: "Connexion — Memory Frame Admin" },
    { property: "og:description", content: "Espace réservé à l’administration de la boutique Memory Frame." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/admin", replace: true }); });
  }, [navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin", replace: true });
      } else {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
        if (error) throw error;
        toast.success("Compte créé. Confirmez votre adresse via l’e-mail reçu, puis connectez-vous.");
        setMode("signin");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connexion impossible");
    } finally { setBusy(false); }
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) { toast.error("Connexion Google impossible"); return; }
    if (result.redirected) return;
    navigate({ to: "/admin", replace: true });
  };

  return <main className="flex min-h-screen items-center justify-center bg-background px-4">
    <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-sm">
      <h1 className="font-serif text-2xl">Administration</h1>
      <p className="mt-1 text-sm text-muted-foreground">{mode === "signin" ? "Connectez-vous pour gérer la boutique." : "Créez votre compte administrateur."}</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="grid gap-1.5"><Label htmlFor="password">Mot de passe</Label><Input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></div>
        <Button type="submit" disabled={busy}>{mode === "signin" ? "Se connecter" : "Créer le compte"}</Button>
      </form>
      <Button variant="outline" className="mt-3 w-full" onClick={google}>Continuer avec Google</Button>
      <button type="button" className="mt-4 text-xs text-muted-foreground underline" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Pas encore de compte ? Créer un compte" : "Déjà un compte ? Se connecter"}</button>
    </div>
  </main>;
}
