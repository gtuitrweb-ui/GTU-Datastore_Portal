import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Paperclip } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { INDEXING_OPTIONS, PUB_TYPES, QUARTILES, TYPE_LABEL, type PubType } from "@/lib/constants";
import { fetchYears } from "@/lib/data";
import type { Database } from "@/integrations/supabase/types";

type Pub = Database["public"]["Tables"]["publications"]["Row"];

const VENUE_LABEL: Record<PubType, string> = {
  research_article: "Journal name",
  book: "Series (optional)",
  book_chapter: "Book title",
  conference_proceeding: "Conference name",
};

export function PublicationForm({ initial }: { initial?: Pub }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const years = useQuery({ queryKey: ["years"], queryFn: fetchYears });
  const [f, setF] = useState({
    pub_type: (initial?.pub_type ?? "research_article") as PubType,
    title: initial?.title ?? "",
    authors: initial?.authors ?? "",
    venue: initial?.venue ?? "",
    publisher: initial?.publisher ?? "",
    volume_issue: initial?.volume_issue ?? "",
    pages: initial?.pages ?? "",
    isbn_issn: initial?.isbn_issn ?? "",
    doi: initial?.doi ?? "",
    url: initial?.url ?? "",
    pub_date: initial?.pub_date ?? "",
    academic_year_id: initial?.academic_year_id ?? "",
    indexing: initial?.indexing ?? [],
    quartile: initial?.quartile ?? "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState<"" | "draft" | "submit">("");
  const set = (k: keyof typeof f, v: unknown) => setF((s) => ({ ...s, [k]: v }));

  async function save(submit: boolean) {
    if (!f.title.trim()) { toast.error("Title is required."); return; }
    if (submit && !f.authors.trim()) { toast.error("Add the authors before submitting."); return; }
    setBusy(submit ? "submit" : "draft");
    try {
      const payload = {
        pub_type: f.pub_type,
        title: f.title.trim().slice(0, 500),
        authors: f.authors.trim(),
        venue: f.venue || null,
        publisher: f.publisher || null,
        volume_issue: f.volume_issue || null,
        pages: f.pages || null,
        isbn_issn: f.isbn_issn || null,
        doi: f.doi || null,
        url: f.url || null,
        pub_date: f.pub_date || null,
        academic_year_id: f.academic_year_id || null,
        indexing: f.indexing,
        quartile: f.pub_type === "research_article" && f.quartile ? f.quartile : null,
      };
      let id = initial?.id;
      if (id) {
        const { error } = await supabase.from("publications").update(payload).eq("id", id);
        if (error) throw error;
      } else {
        const { data: u } = await supabase.auth.getUser();
        if (!u.user) throw new Error("Please sign in again.");
        const { data, error } = await supabase.from("publications").insert({ ...payload, faculty_id: u.user.id }).select("id").single();
        if (error) throw error;
        id = data.id;
      }
      if (!id) throw new Error("Could not save the publication.");
      for (const file of files) {
        const path = `${id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
        const up = await supabase.storage.from("publication-proofs").upload(path, file);
        if (up.error) throw up.error;
        const doc = await supabase.from("publication_documents").insert({ publication_id: id, file_path: path, file_name: file.name });
        if (doc.error) throw doc.error;
      }
      if (submit) {
        const { error } = await supabase.rpc("transition_publication", { _pub: id, _action: "submit" });
        if (error) throw error;
      }
      await qc.invalidateQueries({ queryKey: ["publications"] });
      await qc.invalidateQueries({ queryKey: ["publication", id] });
      toast.success(submit ? "Submitted for verification." : initial ? "Changes saved." : "Saved as draft.");
      navigate({ to: "/app/publications/$id", params: { id: id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy("");
    }
  }

  const field = (k: keyof typeof f, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={f[k] as string} onChange={(e) => set(k, e.target.value)} {...props} />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <section className="rounded-lg border bg-card p-5">
        <Label>Publication type</Label>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PUB_TYPES.map((t) => (
            <Button variant={f.pub_type === t ? "default" : "outline"} key={t} type="button" onClick={() => set("pub_type", t)}
              className={`rounded-md border px-3 py-2 text-sm ${f.pub_type === t ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}>
              {TYPE_LABEL[t]}
            </Button>
          ))}
        </div>
      </section>
      <section className="grid gap-4 rounded-lg border bg-card p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">{field("title", "Title *")}</div>
        <div className="sm:col-span-2">{field("authors", "Authors (in order, comma separated) *")}</div>
        {field("venue", VENUE_LABEL[f.pub_type])}
        {field("publisher", "Publisher")}
        {f.pub_type === "research_article" && field("volume_issue", "Volume / Issue")}
        {field("pages", "Pages")}
        {field("isbn_issn", f.pub_type === "research_article" ? "ISSN" : "ISBN")}
        {field("doi", "DOI")}
        {field("url", "Link (URL)", { type: "url" })}
        {field("pub_date", "Publication date", { type: "date" })}
        <div className="space-y-1.5">
          <Label>Academic year</Label>
          <Select value={f.academic_year_id} onValueChange={(v) => set("academic_year_id", v)}>
            <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
            <SelectContent>{years.data?.map((y) => <SelectItem key={y.id} value={y.id}>{y.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {f.pub_type === "research_article" && (
          <div className="space-y-1.5">
            <Label>Journal quartile</Label>
            <Select value={f.quartile} onValueChange={(v) => set("quartile", v)}>
              <SelectTrigger><SelectValue placeholder="Not applicable" /></SelectTrigger>
              <SelectContent>{QUARTILES.map((q) => <SelectItem key={q} value={q}>{q}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}
        <div className="sm:col-span-2">
          <Label>Indexing</Label>
          <div className="mt-2 flex flex-wrap gap-4">
            {INDEXING_OPTIONS.map((o) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <Checkbox checked={f.indexing.includes(o)} onCheckedChange={(v) => set("indexing", v ? [...f.indexing, o] : f.indexing.filter((x) => x !== o))} />
                {o}
              </label>
            ))}
          </div>
        </div>
      </section>
      <section className="rounded-lg border bg-card p-5">
        <Label htmlFor="proofs" className="flex items-center gap-2"><Paperclip className="h-4 w-4" /> Supporting documents (PDF or images, up to 20 MB each)</Label>
        <Input id="proofs" type="file" multiple accept=".pdf,image/*" className="mt-2" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
      </section>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={!!busy} onClick={() => save(false)}>{busy === "draft" && <Loader2 className="animate-spin" />} {initial ? "Save changes" : "Save as Draft"}</Button>
        <Button disabled={!!busy} onClick={() => save(true)}>{busy === "submit" && <Loader2 className="animate-spin" />} Submit for verification</Button>
      </div>
    </div>
  );
}
