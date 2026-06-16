"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, PlayCircle, Loader2, Save, Send } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import type { Course, Module } from "@/types";

export default function Page({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  return (
    <RoleGuard allow={["INSTRUCTOR", "ADMIN"]}>
      <Inner courseId={courseId} />
    </RoleGuard>
  );
}

function Inner({ courseId }: { courseId: string }) {
  const { data, loading, error, refetch } = useApi<{ course: Course; modules: Module[] }>(`/courses/${courseId}`);
  const [saving, setSaving] = useState(false);
  const [meta, setMeta] = useState<{ title: string; description: string; category: string } | null>(null);
  const [newModule, setNewModule] = useState("");

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Not found"} />;

  const course = data.course;
  const m = meta ?? { title: course.title, description: course.description, category: course.category ?? "" };

  const saveMeta = async () => {
    setSaving(true);
    try {
      await api(`/courses/${courseId}`, { method: "PATCH", body: m });
      await refetch();
    } finally {
      setSaving(false);
    }
  };
  const publish = async () => {
    await api(`/courses/${courseId}/publish`, { method: "POST" });
    refetch();
  };
  const addModule = async () => {
    if (!newModule.trim()) return;
    await api(`/courses/${courseId}/modules`, { method: "POST", body: { title: newModule } });
    setNewModule("");
    refetch();
  };
  const delModule = async (id: string) => {
    if (!confirm("Delete module and its lessons?")) return;
    await api(`/modules/${id}`, { method: "DELETE" });
    refetch();
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <Link href="/instructor/courses" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" /> All courses
        </Link>
        <div className="flex items-center gap-2">
          <Badge tone={course.status === "published" ? "green" : "amber"}>{course.status}</Badge>
          {course.status !== "published" && (
            <Button size="sm" onClick={publish}><Send className="h-4 w-4" /> Publish</Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="space-y-4">
            <h2 className="font-semibold">Course details</h2>
            <div>
              <Label>Title</Label>
              <Input value={m.title} onChange={(e) => setMeta({ ...m, title: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={m.description} onChange={(e) => setMeta({ ...m, description: e.target.value })} />
            </div>
            <div>
              <Label>Category</Label>
              <Input value={m.category} onChange={(e) => setMeta({ ...m, category: e.target.value })} />
            </div>
            <Button onClick={saveMeta} disabled={saving} className="w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save details</>}
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Curriculum</h2>
          </div>

          <div className="space-y-4">
            {data.modules.map((mod, i) => (
              <ModuleBlock key={mod._id} index={i} module={mod} onChanged={refetch} onDelete={() => delModule(mod._id)} />
            ))}
          </div>

          <Card className="mt-4">
            <CardContent className="flex gap-2">
              <Input value={newModule} onChange={(e) => setNewModule(e.target.value)} placeholder="New module title…" onKeyDown={(e) => e.key === "Enter" && addModule()} />
              <Button onClick={addModule}><Plus className="h-4 w-4" /> Add module</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function ModuleBlock({
  index,
  module,
  onChanged,
  onDelete,
}: {
  index: number;
  module: Module;
  onChanged: () => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const addLesson = async () => {
    if (!title.trim() || !url.trim()) return;
    setBusy(true);
    setErr("");
    try {
      await api(`/modules/${module._id}/lessons`, { method: "POST", body: { title, youtubeUrl: url } });
      setTitle("");
      setUrl("");
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };
  const delLesson = async (id: string) => {
    await api(`/lessons/${id}`, { method: "DELETE" });
    onChanged();
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b bg-bg/50 px-4 py-3">
        <p className="font-medium"><span className="text-muted">Module {index + 1}:</span> {module.title}</p>
        <Button size="icon" variant="ghost" onClick={onDelete} className="text-danger hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
      </div>
      <ul className="divide-y">
        {module.lessons.map((l) => (
          <li key={l._id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <PlayCircle className="h-4 w-4 text-brand-500" />
            <span className="flex-1">{l.title}</span>
            <code className="text-xs text-muted">{l.youtubeVideoId}</code>
            <Button size="icon" variant="ghost" onClick={() => delLesson(l._id)} className="text-danger hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
          </li>
        ))}
        {module.lessons.length === 0 && <li className="px-4 py-3 text-sm text-muted">No lessons yet.</li>}
      </ul>
      <div className="border-t bg-bg/30 p-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lesson title" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="YouTube URL" />
          <Button onClick={addLesson} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Lesson</>}</Button>
        </div>
        {err && <p className="mt-2 text-sm text-danger">{err}</p>}
      </div>
    </Card>
  );
}
