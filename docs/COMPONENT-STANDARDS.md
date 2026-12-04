# Monarch Theme — Component Standards

Every component in `@monarch/react` and `@monarch` registry adheres to the following engineering contract:

1. **Strict TypeScript:** Zero `any`, zero unsafe type assertions, exported prop & variant types, and full native HTML attribute forwarding.
2. **Data Hooks:** Expose `data-slot`, `data-variant`, `data-size`, and `data-state` for predictable CSS styling without brittle class collisions.
3. **Controlled & Uncontrolled Modes:** Interactive stateful components (`Select`, `Popover`, `Dialog`) support both controlled (`value`/`open`) and uncontrolled (`defaultValue`/`defaultOpen`) APIs.
4. **Native Primitives First:** `Dialog` leverages native `<dialog>.showModal()` with explicit focus trapping, restoration, Escape handling, and scroll locking; `Popover` and `Select` leverage Top-Layer `popover="manual"` with viewport collision positioning and safe fallbacks.
5. **Form Compatibility:** Input/selection controls participate cleanly in native HTML `<form>` (`FormData`), React Hook Form, and TanStack Form without requiring those libraries as runtime dependencies.
6. **Next.js App Router Ready:** Interactive modules begin with `'use client';` and never touch browser APIs during SSR.
7. **Progressive VFX & Opt-In SFX:** Components work identically with VFX/SFX disabled or outside `<MonarchProvider>`.
