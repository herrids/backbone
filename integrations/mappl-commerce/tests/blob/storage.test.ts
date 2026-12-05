import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { put } from "@vercel/blob";
import {
  blobUploadErrorMessage,
  hasBlobCredentials,
} from "../../src/lib/server/blob";

test("Blob credential checks agree with SDK uploads in Vercel request context", async (t) => {
  const keys = [
    "BLOB_STORE_ID",
    "BLOB_READ_WRITE_TOKEN",
    "BLOB_WEBHOOK_PUBLIC_KEY",
    "VERCEL_OIDC_TOKEN",
    "VERCEL_BLOB_API_URL",
  ];
  const previousEnv = keys.map((key) => [key, process.env[key]] as const);
  for (const key of keys) delete process.env[key];

  const symbol = Symbol.for("@vercel/request-context");
  const globals = globalThis as typeof globalThis & Record<symbol, unknown>;
  const previousContext = globals[symbol];
  const context = new AsyncLocalStorage<{ headers: Record<string, string> }>();
  globals[symbol] = { get: () => context.getStore() };

  // Synthetic, unexpired JWT. No real credentials or external uploads.
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString("base64url");
  const oidc = `e30.${payload}.test-signature`;
  const url = "https://teststore.public.blob.vercel-storage.com/club/test.png";
  const requests: { authorization?: string; store?: string; body: Buffer }[] =
    [];
  let failure: { code: string; message: string } | undefined;
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    requests.push({
      authorization: req.headers.authorization,
      store: req.headers["x-vercel-blob-store-id"] as string | undefined,
      body: Buffer.concat(chunks),
    });
    if (failure) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: failure }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        url,
        downloadUrl: url,
        pathname: "club/test.png",
        contentType: "image/png",
        contentDisposition: "inline",
      }),
    );
  });
  t.after(async () => {
    if (previousContext === undefined) delete globals[symbol];
    else globals[symbol] = previousContext;
    for (const [key, value] of previousEnv) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    server.closeAllConnections();
    if (server.listening)
      await new Promise<void>((resolve) => server.close(() => resolve()));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${address.port}`;

  const image = Buffer.from([137, 80, 78, 71]);
  async function upload(expectedToken: string) {
    assert.equal(await hasBlobCredentials(), true);
    const result = await put("club/test.png", image, {
      access: "public",
      contentType: "image/png",
      addRandomSuffix: false,
    });
    assert.equal(result.url, url);
    assert.deepEqual(requests.at(-1), {
      authorization: `Bearer ${expectedToken}`,
      store: "teststore",
      body: image,
    });
  }

  await t.test(
    "accepts request-context OIDC without an environment token",
    async () => {
      process.env.BLOB_STORE_ID = "store_teststore";
      assert.equal(process.env.VERCEL_OIDC_TOKEN, undefined);
      await context.run({ headers: { "x-vercel-oidc-token": oidc } }, () =>
        upload(oidc),
      );
    },
  );

  await t.test("accepts environment OIDC for local development", async () => {
    process.env.VERCEL_OIDC_TOKEN = oidc;
    await upload(oidc);
  });

  await t.test("retains the read-write token fallback", async () => {
    delete process.env.BLOB_STORE_ID;
    const token = "vercel_blob_rw_teststore_synthetic";
    process.env.BLOB_READ_WRITE_TOKEN = token;
    await upload(token);
  });

  await t.test(
    "public webhook key cannot replace store configuration",
    async () => {
      delete process.env.BLOB_READ_WRITE_TOKEN;
      process.env.BLOB_WEBHOOK_PUBLIC_KEY = "test-public-key";
      assert.equal(await hasBlobCredentials(), false);
      assert.equal(requests.length, 3);
    },
  );

  await t.test("reports a store access mismatch returned by Blob", async () => {
    process.env.BLOB_STORE_ID = "store_teststore";
    failure = {
      code: "bad_request",
      message: 'Cannot use access "public" on a private store.',
    };
    await assert.rejects(upload(oidc), (error) => {
      assert.match(blobUploadErrorMessage(error) || "", /private store/);
      return true;
    });
  });

  await t.test("does not expose credentials in provider errors", async () => {
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_synthetic";
    failure = {
      code: "bad_request",
      message: `Invalid token ${process.env.BLOB_READ_WRITE_TOKEN}, ${oidc}`,
    };
    await assert.rejects(upload(oidc), (error) => {
      const message = blobUploadErrorMessage(error)!;
      assert.ok(message);
      assert.equal(message.includes(process.env.BLOB_READ_WRITE_TOKEN!), false);
      assert.equal(message.includes(oidc), false);
      return true;
    });
    assert.equal(
      blobUploadErrorMessage(new Error("private database detail")),
      null,
    );
  });
});
