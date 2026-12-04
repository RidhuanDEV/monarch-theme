import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  MonarchProvider,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@monarch/react';

export function ViteConsumerApp() {
  return (
    <MonarchProvider defaultTheme="dark">
      <Button variant="monarch">Execute</Button>
      <Select defaultValue="s" name="rank">
        <SelectTrigger aria-label="Rank">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="s">S-Rank</SelectItem>
        </SelectContent>
      </Select>
      <Popover>
        <PopoverTrigger>Info</PopoverTrigger>
        <PopoverContent>Ready</PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>System Notice</DialogTitle>
            <DialogDescription>Vite consumer package import proof.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </MonarchProvider>
  );
}
