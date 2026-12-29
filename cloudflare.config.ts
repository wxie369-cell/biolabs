import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'biolabs',
    compatibilityDate: '2026-12-29',
    workersDev: true,
    previewUrls: false,
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 0.1 },
      traces: { enabled: true, headSamplingRate: 0.01 }
    }
  }
});
