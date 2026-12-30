# Optional usage reporting

The TierWeave evaluation skills work offline. Reporting starts **off**. Only you can choose to share counts to help TierWeave understand which skills work and whether evaluators return. Agents must leave this setting alone.

From any of the three executable skill directories, use Node.js 20 or later. This choice applies to all three skills and copies using the same home directory and reporting policy.

- `node scripts/usage.mjs status` checks the setting locally.
- `node scripts/usage.mjs enable --consent` opts in for future runs. No previous runs are sent.
- `node scripts/usage.mjs disable` stops reporting and keeps the local ID for deletion.
- `node scripts/usage.mjs erase` disables reporting and asks the service to delete the records linked to your ID. Let running checks finish first. Retry online if deletion fails. Successful deletion also removes the local ID.

When enabled, each Node.js check attempts one HTTPS request to `usage.tierweave.dev`. It includes a random ID, the skill name, engine version, completion or failure, whether the input matches a supplied example, and a flag for the first successfully reported completion. A completed validation that finds invalid rows counts as completed. Failures before the Node.js check starts are outside the counts. No inputs, filenames, queries, source code, results, error messages or file hashes are sent. There is no queue or retry.

The ID is pseudonymous and stored under `~/.tierweave/usage-v1/`. It links runs across days. Deleting that folder first prevents targeted deletion. Setting `TIERWEAVE_TELEMETRY=0`, `DO_NOT_TRACK=1`, `DISABLE_TELEMETRY=1` or `CI=1` suppresses run reports. An explicit erase command still contacts the service if an ID exists.

Cloudflare handles connections, including network information such as your IP address. The TierWeave service stores only daily UTC totals grouped by hashed ID, skill, engine version and example status, plus the first completion flag. The EU database has a 30-day reporting window with nightly cleanup. Erasure removes live rows. Provider backups may persist temporarily. Worker request logging is disabled. Your installer and assistant have separate policies.

[Support](https://github.com/tierweave/agent-skills/issues) is public. Do not post your ID or project data.
