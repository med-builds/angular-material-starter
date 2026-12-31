// Linux headless fallback used only by the explicitly enabled demo build.
import chromium from '@sparticuz/chromium';
import { spawnSync } from 'node:child_process';

const result = spawnSync('npm', ['run', 'test:e2e', '--', '--workers=1'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    PLAYWRIGHT_CHROMIUM_EXECUTABLE: await chromium.executablePath(),
  },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
