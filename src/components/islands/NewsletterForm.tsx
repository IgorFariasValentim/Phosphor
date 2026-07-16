import { useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

interface Props {
  compact?: boolean;
}

export default function NewsletterForm({ compact = false }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    const form = e.currentTarget;
    const honeypot = (form.elements.namedItem("website") as HTMLInputElement | null)?.value;
    if (honeypot) return; // bot caught by the honeypot, fail silently

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.message ?? "Não deu pra assinar agora. Tenta de novo em instantes.");
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Quase lá — confirma no seu email 🌱");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Falha de rede. Tenta de novo em instantes.");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-surface-2 rounded-xl px-5 py-4 text-center" role="status">
        <p className="text-foreground font-display text-lg">{message}</p>
        <p className="text-muted-foreground text-sm mt-1 font-mono">
          confirma o double opt-in pra começar a receber.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`flex ${compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row"} gap-3 w-full ${compact ? "max-w-md" : "max-w-md"} mx-auto`}
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <label htmlFor="newsletter-email" className="sr-only">
        Email
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="seu@email.com"
        className="flex-1 bg-surface border border-border rounded-full px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-accent transition-shadow"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="liquid-glass cta-glow rounded-full px-6 py-3 text-sm text-foreground hover:scale-[1.03] transition-transform disabled:opacity-60 disabled:hover:scale-100 shrink-0 cursor-pointer disabled:cursor-default"
      >
        {status === "loading" ? "enviando…" : "Assinar"}
      </button>

      {status === "error" && (
        <p className="sm:col-span-2 w-full text-amber-400 text-sm font-mono" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
