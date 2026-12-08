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
  allauth: {
    input: {
      target: "../allauth-schema.json",
      filters: {
        tags: [
          "Authentication: Account",
          "Authentication: Current Session",
          "Authentication: Password Reset",
          "Configuration",
        ],
      },
    },
    output: {
      mode: "tags-split",
      target: "src/api/allauth",
      schemas: "src/api/allauth/model",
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
