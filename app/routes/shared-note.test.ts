import assert from "node:assert/strict";
import test from "node:test";
import { toPublicNote } from "./shared-note";

test("public note projection includes only its title and content", () => {
  const note = {
    title: "Shared",
    content: "**Visible**",
    favorite: true,
    archived: true,
    public: true,
    id: "private-id",
  };
  const result = toPublicNote(note);

  assert.deepEqual(result, { title: "Shared", content: "**Visible**" });
});
