import { defineConfig } from '@playwright/test';

const executablePath = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE'];
const baseURL = 'http://127.0.0.1:4200';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    ...(executablePath
      ? { launchOptions: { executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] } }
      : {}),
  },
  webServer: [
    {
      command: 'npm start -- --host 127.0.0.1 --port 4200 --prebundle=false',
      url: baseURL,
      reuseExistingServer: !process.env.CI,
    },
    {
      command:
        'npm start -- --configuration material-smoke --host 127.0.0.1 --port 4201 --prebundle=false',
      url: 'http://127.0.0.1:4201',
      reuseExistingServer: !process.env.CI,
    },
    {
      command:
        'npm start -- --configuration auth-smoke --host 127.0.0.1 --port 4202 --prebundle=false',
      url: 'http://127.0.0.1:4202',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
