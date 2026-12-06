import assert from "node:assert/strict";
import { test } from "node:test";
import { createEditHistory, createWriteQueue } from "@site-backbone/editor";

test("successive edits to a field undo together and a new edit discards redo", () => {
  const history = createEditHistory(3);
  history.record("Original", "title");
  history.record("First edit", "title");
  assert.equal(history.undo("Second edit"), "Original");
  assert.equal(history.canUndo, false);
  assert.equal(history.redo("Original"), "Second edit");
  assert.equal(history.undo("Second edit"), "Original");

  history.record("Original", "photo");
  assert.equal(history.canRedo, false);
  assert.equal(history.undo("New photo"), "Original");
  history.reset();
  assert.equal(history.canRedo, false);
});

test("a write waits for the previous revision and can retry after a failed write", async () => {
  const enqueue = createWriteQueue();
  const firstWrite = Promise.withResolvers();
  let revision = 0;

  const first = enqueue(async () => {
    assert.equal(revision, 0);
    await firstWrite.promise;
    return ++revision;
  });
  const failed = enqueue(async () => {
    assert.equal(revision, 1);
    throw new Error("offline");
  });
  const retried = enqueue(async () => {
    assert.equal(revision, 1);
    return ++revision;
  });

  await Promise.resolve();
  assert.equal(revision, 0);
  firstWrite.resolve();
  assert.equal(await first, 1);
  await assert.rejects(failed, /offline/);
  assert.equal(await retried, 2);
});
