# `@monarch/react`

Accessible, composable React components powered by `@monarch/core`.

## Initial Release Components

- `Button` (`default`, `secondary`, `destructive`, `outline`, `ghost`, `link`, `monarch`, `loading`, `sm | md | lg | icon`)
- `Popover` (`Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose` — Top-Layer Popover API with collision positioning)
- `Select` (`Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator` — keyboard navigation & native `<form>` support)
- `Dialog` (`Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose` — native `<dialog>.showModal()` with focus trap & restoration)
- `MonarchProvider` & `useMonarch`

## Quick Usage

```tsx
import '@monarch/core/styles.css';
import '@monarch/react/styles.css';
import { Button, MonarchProvider } from '@monarch/react';

export function App() {
  return (
    <MonarchProvider defaultTheme="dark">
      <Button variant="monarch">Execute</Button>
    </MonarchProvider>
  );
}
```
