# TierWeave for coding agents

**What breaks if you remove one dependency?** An indirect path might keep a service connected. TierWeave checks both versions of the graph locally and confirms that rollback restores the original result.

Three skills include the TierWeave 0.9.1 in-memory graph engine compiled to WebAssembly. Once installed, the checks run offline. They need no account, database server or Rust build. Usage reporting is off by default. Files stay local. Your coding assistant and installer have their own data policies.

## Try it in a minute

Use Node.js 20 or later. From a checkout of this repository, run the following command.

```sh
node plugins/tierweave/skills/dependency-impact-analysis/scripts/run.mjs plugins/tierweave/skills/dependency-impact-analysis/assets/example.json
```

The example removes the link from orders to database. Billing reaches the database through orders, while web also has a direct connection.

| Consumer | Before | After |
|---|---|---|
| billing | Connected | Lost |
| orders | Connected | Lost |
| web | Connected | Connected |

Edit the example to remove the direct link from web to database instead. All three should remain connected through orders.

## Install in a project

Review the files first. Choose one installation route. To install just the dependency skill in a Codex project, run this from your project directory.

```sh
npx skills@1.13.1 add tierweave/agent-skills --agent codex --skill dependency-impact-analysis
```

Replace the skill name with `'*'` for all three, or select `github-copilot` as the agent. Project copies are for local testing. Keep them out of repositories you redistribute.

### Codex plugin

```sh
codex plugin marketplace add tierweave/agent-skills
codex plugin add tierweave@tierweave-tools
```

### Claude Code plugin

```sh
claude plugin marketplace add tierweave/agent-skills
claude plugin install tierweave@tierweave-tools
```

## Tasks to try

| Ask your coding agent | Input |
|---|---|
| Which crates still need this dependency if I remove one link? | [Rust Cargo.lock, package map or directed graph](plugins/tierweave/skills/dependency-impact-analysis/SKILL.md) |
| If we drop a battery from a shared kit, which bikes still need it and how many? | [Bill of materials CSV](plugins/tierweave/skills/bill-of-materials-analysis/assets/bikes.csv) |
| Which imported triples have reversed or missing endpoints? | [Knowledge graph rules and proposed triples](plugins/tierweave/skills/knowledge-graph-validation/assets/example.json) |

Run these checks from the repository root. The import example deliberately reports two invalid rows and exits with status 1.

```sh
cd plugins/tierweave/skills
node bill-of-materials-analysis/scripts/run.mjs bill-of-materials-analysis/assets/bikes.csv B48 Kit B48
node knowledge-graph-validation/scripts/run.mjs knowledge-graph-validation/assets/example.json
```

For Rust, use Python 3.11+ with the included synthetic lockfile. Removing the link from orders to storage leaves web connected through its direct path.

```sh
python3 dependency-impact-analysis/scripts/cargo.py dependency-impact-analysis/assets/Cargo.lock storage orders storage
```

## Limits and feedback

Each file can contain up to 500 nodes and 2,000 links in 1 MiB. A route in a lockfile does not prove runtime use. Import checks cover direction and endpoint types. No changes are made to your project data. An invalid input or failed check exits with status 2.

[Free for local evaluation and testing](LICENSE.txt). Production use and redistribution are excluded. [Report an issue](https://github.com/tierweave/agent-skills/issues) with a minimal synthetic example. Please leave out private data, credentials and real project files.

## Help improve the skills

To share which checks work and whether you return, read [what gets sent and how to erase it](plugins/tierweave/skills/dependency-impact-analysis/PRIVACY.md). Reporting is optional and off by default. From this directory you can opt in for all three skills with `node plugins/tierweave/skills/dependency-impact-analysis/scripts/usage.mjs enable --consent`.
