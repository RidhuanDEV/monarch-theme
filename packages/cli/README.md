# `monarch-ui`

CLI for initializing **Monarch Theme** and installing open-source components from the `@monarch` shadcn-compatible registry.

## Commands

```bash
monarch-ui init
monarch-ui add button select dialog
monarch-ui list
monarch-ui search dialog
monarch-ui info button
monarch-ui diff button
monarch-ui doctor
```

## Security Guarantees

- Validates every remote/local registry JSON payload against strict schema rules.
- Blocks `..` path traversal, null bytes, absolute paths, and symlink escapes outside target root.
- Never overwrites modified local files unless `--overwrite` is explicitly passed.
- `--dry-run` performs zero filesystem mutations.
- Rolls back partial writes if an installation error occurs midway.
