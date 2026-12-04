# Monarch Theme — Registry Specification

Monarch Theme distributes installable source code using the official shadcn/ui registry JSON schemas:

- Index schema: `https://ui.shadcn.com/schema/registry.json`
- Item schema: `https://ui.shadcn.com/schema/registry-item.json`

## Single Source of Truth Pipeline

1. Canonical source lives strictly in `packages/core/src/*` and `packages/react/src/*`.
2. `registry/metadata/items.json` defines registry metadata, dependency lists, and target installation paths.
3. `pnpm build:registry` runs `scripts/build-registry.ts`, rewriting `@monarch/core` and package-relative imports into project alias imports (`@/lib/monarch/core`, `@/hooks/use-monarch`, etc.) so installed files have **zero workspace dependencies**.
4. `pnpm validate:registry` runs `scripts/validate-registry.ts`, enforcing schema compliance, unique names, safe relative target paths, acyclic `registryDependencies` (using `@monarch/<name>` namespace), zero developer machine paths, zero workspace leaks, and byte-for-byte drift checks.

## Compatibility with Official shadcn CLI & Monarch CLI

- Configure `@monarch` in `components.json` (`"registries": { "@monarch": "https://<registry-host>/r/{name}.json" }`) or pass a direct item URL to `npx shadcn@latest add`.
- Or use `monarch-ui init` and `monarch-ui add <component>` directly against local or remote registry endpoints.
