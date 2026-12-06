/** Tracks immutable editor snapshots. Consecutive changes to the same field undo together. */
export function createEditHistory<T>(limit: number) {
  const past: T[] = [];
  const future: T[] = [];
  let lastKey = "";
  let lastTime = 0;

  return {
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    reset() {
      past.length = 0;
      future.length = 0;
      lastKey = "";
    },
    record(previous: T, key = "") {
      const time = Date.now();
      if (!key || key !== lastKey || time - lastTime >= 900) {
        past.push(previous);
        if (past.length > limit) past.shift();
      }
      future.length = 0;
      lastKey = key;
      lastTime = time;
    },
    undo(current: T): T | undefined {
      if (!past.length) return undefined;
      future.push(current);
      lastKey = "";
      return past.pop();
    },
    redo(current: T): T | undefined {
      if (!future.length) return undefined;
      past.push(current);
      lastKey = "";
      return future.pop();
    },
  };
}

/** Runs writes in order and leaves the queue available after a failed write. */
export function createWriteQueue() {
  let tail = Promise.resolve();

  return function enqueue<T>(write: () => Promise<T>): Promise<T> {
    const pending = tail.then(write);
    tail = pending.then(() => {}, () => {});
    return pending;
  };
}
