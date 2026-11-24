import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: { target: "../schema.json" },
    output: {
      mode: "tags-split",
      target: "src/api/gen",
      schemas: "src/api/gen/model",
      client: "react-query",
      httpClient: "fetch",
      clean: true,
      override: {
        header: false,
        mutator: { path: "src/api/fetcher.ts", name: "apiFetch" },
      },
    },
  },
});
