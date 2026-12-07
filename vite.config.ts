import { defineConfig, loadEnv } from "vite";
import process from "node:process";
import { Readable } from "node:stream";
import contact from "./api/contact";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["RESEND_API_KEY", "RESEND_FROM_EMAIL", "CONTACT_TO_EMAIL"]) {
    if (process.env[key] === undefined && env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [
      react(), tailwindcss(), tsconfigPaths(),
      {
        name: "contact-api",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url?.split("?")[0] !== "/api/contact") return next();
            try {
              const headers = new Headers();
              for (const [key, value] of Object.entries(req.headers)) {
                if (value) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
              }
              const init: RequestInit & { duplex: "half" } = {
                method: req.method,
                headers,
                duplex: "half",
              };
              if (req.method !== "GET" && req.method !== "HEAD") {
                init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
              }
              const response = await contact.fetch(
                new Request(`http://${req.headers.host}${req.url}`, init)
              );
              res.statusCode = response.status;
              response.headers.forEach((value, key) => res.setHeader(key, value));
              res.end(await response.text());
            } catch {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Contact request failed" }));
            }
          });
        },
      },
    ],
  };
});
