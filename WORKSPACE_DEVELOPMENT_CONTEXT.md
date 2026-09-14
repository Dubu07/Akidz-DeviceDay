# Workspace and Platform Development Context

Last verified: 2026-08-23

This file records the reusable development environment and preferred deployment baseline for this workspace. It is not specific to PMM Sales, but it is also not a universal engineering standard. Apply it to a new system only when the project is intended to use this workspace and platform approach; otherwise state the override explicitly in the project context.

This file contains no credentials, account IDs, tokens, or secret values. It is safe to commit and provide to an LLM.

## How This Fits with Other Context

Use the context layers in this order:

1. [GENERAL_SYSTEM_DEVELOPMENT_CONTEXT.md](GENERAL_SYSTEM_DEVELOPMENT_CONTEXT.md): universal engineering and requirements guidance.
2. This file: reusable local toolchain, hosting preference, and platform constraints.
3. The new project's context file: actual product requirements, selected stack, versions, integrations, and deviations.
4. The project's backlog, decisions, and changelog: current work and historical reasoning.
5. The task brief: the requested change and acceptance criteria.

A project may choose another host or stack. This file is a default baseline to verify, not an instruction to force every system onto the same platform.

## Current Local Development Environment

Verified on 2026-08-23:

| Area | Baseline | Planning implication |
| --- | --- | --- |
| Operating system | Windows | Windows-specific filesystem, permissions, and shell behavior may affect tooling. |
| Primary shell | PowerShell | Commands should have PowerShell-compatible alternatives when relevant. |
| Node.js | 22.18.0 | New Node projects should target Node.js 22 unless a project requirement says otherwise. |
| npm | 10.9.3 | Prefer `npm ci` for reproducible installs when a lockfile exists. |
| WSL | WSL 2 with Ubuntu 24.04 available | Linux-only or symlink-sensitive builds can run in WSL after Node.js is installed inside WSL. |
| Source control | Git repository hosted on GitHub | Deployment may be triggered from a pushed branch through the hosting provider. |

These versions are a snapshot, not a promise that every future project uses them. Recheck with `node --version`, `npm --version`, and the project's lockfile before implementation.

## Preferred Production Hosting Baseline

When the system is a web application and the requirements fit a serverless edge model, the preferred hosting target is **Cloudflare Workers**.

```text
Browser or mobile browser
          |
          | HTTPS
          v
Cloudflare Worker
          |
          +-- application request handlers
          +-- platform bindings for data, storage, queues, or services
          +-- environment variables and runtime secrets
```

Planning assumptions for this baseline:

- The application runs as a deployed Worker, not on an always-on personal computer or traditional VPS.
- The developer's computer does not need to remain online after deployment.
- HTTPS is provided by the platform.
- Deployment is performed with Wrangler, a supported adapter, or the platform's Git-based build system.
- Production data and files use managed platform services rather than the local filesystem.
- A custom domain is preferred for a production-facing service; a provider subdomain is suitable for testing or early use.
- Cloudflare Pages is not interchangeable with Workers. Choose Pages for a Pages-compatible static or framework deployment only when that is an explicit project decision. Choose Workers when the application requires Worker runtime behavior, bindings, or server-side request handling.

## Preferred Cloudflare Services

These are defaults to evaluate, not automatic requirements:

- **Workers** for server-side web hosting and request handling.
- **D1** for relational SQLite-compatible data when its limits, consistency model, and geographic behavior fit the system.
- **R2** for object/file storage when files should not live in the Worker bundle or local filesystem.
- **KV** for suitable low-latency key/value use cases where eventual consistency is acceptable.
- **Queues** for asynchronous work that does not belong in the request path.
- **Durable Objects** for coordination or strongly consistent per-object state when the use case justifies their model.
- **Workers Secrets** for sensitive runtime configuration.
- **Workers Builds** for Git-triggered build and deployment automation.

Every service choice must be confirmed against current platform limits, pricing, data location, consistency, backup, recovery, and exit requirements.

## Worker Runtime Constraints

Before designing for Workers, verify the current platform documentation and record the relevant limits in the project context:

- Request handlers should use Web APIs supported by the Worker runtime.
- The runtime is not a traditional Node.js server. Filesystem access, child processes, listening sockets, and always-running processes are not available in the normal request model.
- Node.js compatibility flags may provide selected APIs, but they do not make every Node package or server framework compatible.
- Worker CPU time, memory, request duration, subrequest count, bundle size, storage limits, and platform quotas affect architecture.
- Long-running, CPU-heavy, or retryable work may need queues, scheduled jobs, or another execution model.
- Bindings are configured in the platform configuration and accessed through the supported runtime API. Do not assume local files or ordinary connection strings represent production resources.
- Runtime secrets must be configured in the deployed Worker secret store. Build-time variables and runtime secrets are different concerns.
- Test the production adapter or Worker preview, not only the framework's ordinary local development server.

## Next.js on Workers Baseline

When using Next.js with the preferred hosting target:

- Use a maintained Cloudflare-compatible adapter such as OpenNext for Cloudflare Workers.
- Verify the adapter's supported Next.js version range before upgrading Next.js.
- Keep the framework build and adapter build commands distinct and documented.
- Check whether middleware, proxy, image handling, server actions, Node packages, streaming, caching, and filesystem assumptions are supported by the adapter.
- Keep platform bindings available during local development and Worker preview.
- Run a clean production adapter build before deployment.

A project using another framework should document its own Worker adapter and runtime compatibility instead of copying this Next.js guidance.

## Version and Compatibility Inventory

Every new project intended for this workspace should record a table like this before coding:

| Area | Exact version or value | Source and verified date | Constraint or reason |
| --- | --- | --- | --- |
| Operating system |  |  |  |
| Shell |  |  |  |
| Node.js or language runtime |  |  |  |
| Package manager |  |  |  |
| Framework |  |  |  |
| UI/runtime library |  |  |  |
| Database |  |  |  |
| Hosting platform |  |  |  |
| Deployment adapter |  |  |  |
| CLI/deployment tool |  |  |  |
| Main libraries |  |  |  |
| Compatibility flags/date |  |  |  |
| Plan and platform limits |  |  |  |

Record exact resolved versions from the lockfile or tool output, not only broad package ranges. Record platform values such as Worker name, binding names, regions, domains, compatibility dates, and environment names when they are safe to document. Keep IDs, tokens, passwords, and secret values out of the file.

## Environment Setup and Deployment Questions

Before implementation, answer these questions:

- Where will local development run: Windows, WSL, macOS, Linux, container, or remote environment?
- Which exact runtime, package manager, compiler, framework, and CLI versions are installed or required?
- Is the target a traditional server, container, serverless function, edge Worker, static host, or a combination?
- Does the hosting platform support the framework's server runtime and all selected dependencies?
- Which services are local simulations and which are remote production resources?
- Where are build-time variables, runtime variables, and secrets configured?
- What commands install, migrate, test, build, preview, deploy, roll back, and inspect logs?
- Which platform limits could invalidate the design: bundle size, CPU, memory, duration, requests, storage, or cost?
- What changes when the application is used on a mobile network or small screen?
- What is the recovery plan if deployment, migration, a binding, or an external service fails?

## Reusable New-Project Environment Block

Copy this block into a project-specific context file and fill it with verified values:

```markdown
## Environment and Hosting

- Development OS and shell:
- Local runtime and exact version:
- Package manager and exact version:
- Framework and exact resolved version:
- Database and exact local/production setup:
- Production hosting model:
- Hosting provider and account/project/workspace name:
- Deployment adapter and exact version:
- Build command:
- Preview command:
- Deployment command:
- Migration command:
- Runtime environment variables:
- Build-time variables:
- Runtime secret names (names only, never values):
- Platform bindings and their purpose:
- Compatibility flags and date:
- Domains and environment names:
- Relevant platform limits:
- Local/production differences:
- Known incompatibilities and workarounds:
- Rollback and recovery procedure:
```

## LLM Handoff for This Workspace

When starting a new system in this workspace, provide the general context and this file first, then ask the LLM to create a project-specific context. Use wording such as:

```text
Read docs/GENERAL_SYSTEM_DEVELOPMENT_CONTEXT.md and docs/WORKSPACE_DEVELOPMENT_CONTEXT.md before planning.
Treat the first as general engineering guidance and the second as the default local toolchain and hosting baseline.
Verify whether the new system should use the stated Cloudflare Workers deployment model; do not assume it applies if the requirements point elsewhere.
Before architecture or coding, produce a project-specific environment inventory with exact versions, hosting/runtime constraints, services, bindings, secrets by name only, commands, platform limits, and local/production differences.
Separate confirmed facts from assumptions and proposed decisions.
```

## Maintenance

Update this file when the reusable workspace toolchain or preferred platform baseline changes. Update the project-specific context when a particular project selects versions, services, or constraints that differ from this baseline. Never add credentials, tokens, passwords, or secret values.
