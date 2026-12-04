import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // o 3D roda sem placa de vídeo nesta máquina (SwiftShader): muitas abas ao mesmo tempo deixam tudo lento
  workers: 4,
  reporter: "line",
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx serve out -l 3000 --no-request-logging",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
