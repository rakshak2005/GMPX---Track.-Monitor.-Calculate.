import { connectDb, isNeonConnected } from '../config/db.js';
import { sendWelcomeToAllRegistered } from '../services/notificationService.js';

async function main(): Promise<void> {
  const force = process.argv.includes('--force');

  await connectDb();
  if (!isNeonConnected()) {
    throw new Error('Could not connect to the database.');
  }

  const summary = await sendWelcomeToAllRegistered({ force });
  console.log(
    `[welcome] mode=${force ? 'force-resend' : 'new-only'} total=${summary.total} sent=${summary.sent} skipped=${summary.skipped} failed=${summary.failed}`,
  );
  for (const item of summary.results) {
    console.log(`  ${item.status.toUpperCase().padEnd(7)} ${item.email} — ${item.message}`);
  }

  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error('[welcome] Failed:', (error as Error).message);
  process.exit(1);
});
