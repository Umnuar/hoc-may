import { listenApi } from "./dictation.ts";
import {
  defineConfig,
  loadEnv,
  type ViteDevServer,
  type PreviewServer,
} from "vite";
import { createApi } from "./server.ts";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "WRITING_");
  function setup(server: ViteDevServer | PreviewServer) {
    const api = createApi(env);
    server.middlewares.use("/api/dictation", listenApi());
    server.middlewares.use("/api", (req, res) => {
      void api(req, res);
    });
  }
  return {
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/dictation-data.json",
        ],
      },
    },
    plugins: [
      {
        name: "writing",
        configureServer: setup,
        configurePreviewServer: setup,
      },
    ],
  };
});
