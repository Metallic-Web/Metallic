import { createContext } from "svelte";

export interface AlertDialogContext {
  dialogElement: HTMLDialogElement | null;
  open(): void;
  close(): void;
}

export interface ContextMenuContext {
  readonly isOpen: boolean;
  readonly x: number;
  readonly y: number;
  open(e: MouseEvent): void;
  close(): void;
  updatePosition(x: number, y: number): void;
}

export const [getAlertDialog, setAlertDialog] =
  createContext<AlertDialogContext>();

export const [getContextMenu, setContextMenu] =
  createContext<ContextMenuContext>();
