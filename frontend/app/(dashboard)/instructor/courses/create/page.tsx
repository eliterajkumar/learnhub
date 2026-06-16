"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Course } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["INSTRUCTOR", "ADMIN"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body: Record<string, string> = { title, description };
      if (category) body.category = category;
      if (thumbnailUrl) body.thumbnailUrl = thumbnailUrl;
      const d = await api<{ course: Course }>("/courses", { method: "POST", body });
      router.push(`/instructor/courses/${d.course._id}/edit`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create");
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Create Course" subtitle="Start with the basics — add content next" />
      <Card className="max-w-2xl">
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>Course title</Label>
              <Input required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Modern Web Development" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will students learn?" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Category</Label>
                <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Web Development" />
              </div>
              <div>
                <Label>Thumbnail URL (optional)</Label>
                <Input type="url" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://…" />
              </div>
            </div>
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create & add content"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
