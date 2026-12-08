import { defineConfig, loadEnv, type Connect, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { handle, type Env } from "./server/openai";

// Serves POST /api/trip and /api/clothes during `npm run dev` and `npm run preview`,
// reading OPENAI_API_KEY from .env.local so the key stays on this machine.
function api(env: Env): Plugin {
  const middleware: Connect.NextHandleFunction = async (req, res, next) => {
    const route = req.url?.match(/^\/api\/(trip|clothes)(\?|$)/)?.[1];
    if (!route) return next();
    if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 4_000_000) { res.statusCode = 413; return res.end(); }
      chunks.push(chunk);
    }
    let body: unknown = null;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { /* handled as bad input */ }
    const r = await handle(route, body, env);
    res.statusCode = r.status;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(r.json));
  };
  return {
    name: "closetiq-api",
    configureServer: (server) => { server.middlewares.use(middleware); },
    configurePreviewServer: (server) => { server.middlewares.use(middleware); },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return { base: "./", plugins: [vue(), api({ OPENAI_API_KEY: env.OPENAI_API_KEY, OPENAI_MODEL: env.OPENAI_MODEL })] };
});
