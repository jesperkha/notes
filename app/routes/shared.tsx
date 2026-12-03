import { and, eq } from "drizzle-orm";
import { data, useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { MarkdownContent } from "../components/markdown-content";
import { db } from "../db.server";
import { notes } from "../db/schema";
import { toPublicNote } from "./shared-note";

export async function loader({ params }: LoaderFunctionArgs) {
  const [note] = await db
    .select({ title: notes.title, content: notes.content })
    .from(notes)
    .where(and(eq(notes.id, params.noteId ?? ""), eq(notes.public, true), eq(notes.type, 0)))
    .limit(1);

  if (!note) throw data("Note not found.", { status: 404 });
  return toPublicNote(note);
}

export default function SharedNote() {
  const { title, content } = useLoaderData<typeof loader>();
  return (
    <main className="shared-note-shell">
      <article className="shared-note-document">
        <h1 className="document-title">{title}</h1>
        <MarkdownContent source={content} />
      </article>
    </main>
  );
}

export function ErrorBoundary() {
  return (
    <main className="shared-note-shell">
      <p className="shared-note-unavailable">This note is unavailable.</p>
    </main>
  );
}
