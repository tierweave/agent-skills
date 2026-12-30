# TierWeave

Check which packages or assemblies lose their last path to a dependency, or validate graph imports against a type hierarchy. The bundled engine runs locally in memory. The checks do not modify the input or send it to a server.

In Claude Code, install from the TierWeave marketplace.

```text
/plugin install tierweave --marketplace tierweave/agent-skills
```

From this plugin directory, with Node.js 20 or later, try the shared part example.

```sh
node skills/bill-of-materials-analysis/scripts/run.mjs skills/bill-of-materials-analysis/assets/bikes.csv B48 Kit B48
```

The kit loses its batteries and City loses both. Cargo retains one independent battery. The check confirms the original result after rollback.

- [Dependency impact](skills/dependency-impact-analysis/SKILL.md) supports graph JSON and package tables. The optional Cargo.lock reader requires Python 3.11+.
- [Shared parts](skills/bill-of-materials-analysis/SKILL.md) supports BOM CSV and JSON.
- [Graph imports](skills/knowledge-graph-validation/SKILL.md) checks proposed triples against your own rules.

Use up to 500 nodes and 2,000 links per file, with a 1 MiB input limit. [Free local evaluation and testing only](LICENSE.txt). [Support and examples](https://github.com/tierweave/agent-skills).

## Help improve the skills

To share which checks work and whether you return, read [what gets sent and how to erase it](skills/dependency-impact-analysis/PRIVACY.md). Reporting is optional and off by default. From this directory you can opt in for all three skills with `node skills/dependency-impact-analysis/scripts/usage.mjs enable --consent`.
