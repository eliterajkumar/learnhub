"use client";

import { useState } from "react";
import { Sparkles, Send, Loader2, AlertCircle } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Mode = "tutor" | "summary" | "notes" | "learning-path";
const MODES: { id: Mode; label: string }[] = [
  { id: "tutor", label: "Ask Tutor" },
  { id: "summary", label: "Summarize" },
  { id: "notes", label: "Make Notes" },
  { id: "learning-path", label: "Learning Path" },
];

export default function Page() {
  return (
    <RoleGuard allow={["STUDENT", "INSTRUCTOR", "ADMIN", "MANAGER"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const status = useApi<{ enabled: boolean }>("/ai/status");
  const [mode, setMode] = useState<Mode>("tutor");
  const [input, setInput] = useState("");
  const [level, setLevel] = useState("beginner");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const enabled = status.data?.enabled;

  const run = async () => {
    if (!input.trim()) return;
    setBusy(true);
    setErr("");
    setOutput("");
    try {
      let path = "";
      let body: Record<string, string> = {};
      if (mode === "tutor") { path = "/ai/tutor"; body = { question: input }; }
      else if (mode === "summary") { path = "/ai/summary"; body = { text: input }; }
      else if (mode === "notes") { path = "/ai/notes"; body = { text: input }; }
      else { path = "/ai/learning-path"; body = { goal: input, level }; }
      const data = await api<Record<string, string>>(path, { method: "POST", body });
      setOutput(data.answer ?? data.summary ?? data.notes ?? data.path ?? "");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="AI Tutor"
        subtitle="Powered by Claude — ask questions, summarize, take notes, or plan your learning"
      />

      {status.loading ? null : !enabled ? (
        <Card className="mb-5 flex items-start gap-3 border-amber-200 bg-amber-50 p-4 text-amber-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium">AI features are disabled</p>
            <p>Set <code className="rounded bg-amber-100 px-1">ANTHROPIC_API_KEY</code> in the backend <code className="rounded bg-amber-100 px-1">.env</code> and restart to enable.</p>
          </div>
        </Card>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id); setOutput(""); setErr(""); }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              mode === m.id ? "border-brand-300 bg-brand-50 text-brand-700" : "bg-surface text-muted hover:text-fg"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          {mode === "tutor" && <Label>Your question</Label>}
          {mode === "summary" && <Label>Paste lesson transcript / text to summarize</Label>}
          {mode === "notes" && <Label>Paste content to turn into study notes</Label>}
          {mode === "learning-path" && <Label>What do you want to learn?</Label>}

          {mode === "tutor" || mode === "learning-path" ? (
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "tutor" ? "e.g. What is a closure in JavaScript?" : "e.g. Become a full-stack developer"} />
          ) : (
            <Textarea value={input} onChange={(e) => setInput(e.target.value)} className="min-h-40" placeholder="Paste text here…" />
          )}

          {mode === "learning-path" && (
            <div className="mt-3">
              <Label>Your level</Label>
              <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
          )}

          <Button className="mt-4" onClick={run} disabled={busy || !enabled}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Generate</>}
          </Button>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-brand-600">
            <Sparkles className="h-4 w-4" /> Response
          </div>
          {err && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{err}</p>}
          {busy ? (
            <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Thinking…</div>
          ) : output ? (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{output}</div>
          ) : (
            <p className="text-sm text-muted">The AI response will appear here.</p>
          )}
        </Card>
      </div>
    </>
  );
}
