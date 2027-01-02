import { defineConfig, triggers } from "cf/config";

export default defineConfig((ctx) => ({
  accountId: "94480614a6df7731f1e4491bdac5c440",
  worker: {
    name: "dalestudy",
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // PR 미리보기가 workers.dev 주소를 받으려면 필요하다. 설정은 운영 배포 때 반영된다
    previewUrls: true,
    // canonical·sitemap·내부 링크와 같은 슬래시 없는 경로를 정규로 삼는다
    assets: { htmlHandling: "drop-trailing-slash" },
    // 미리보기 업로드는 triggers를 받지 않으므로 route는 운영 배포에만 둔다
    ...(ctx.isPreview
      ? {}
      : {
          triggers: [
            // apex는 GitHub Pages 시절 DNS 레코드를 그대로 둔 채 route로 가로챈다.
            // www는 Cloudflare 리다이렉트 규칙이 apex로 301 처리하므로 여기에 없다.
            triggers.fetch({ pattern: "dalestudy.com/*", zone: "dalestudy.com" }),
          ],
        }),
  },
}));
