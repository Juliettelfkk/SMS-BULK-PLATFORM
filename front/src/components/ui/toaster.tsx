"use client";

import { useToast } from "@/hooks/use-toast";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";

// Define the type for a single toast item.
interface ToastItem {
  id: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  [key: string]: any; // For other dynamic properties that may exist in the toast
}

export function Toaster() {
  const { toasts } = useToast(); // Assuming useToast returns { toasts: ToastItem[] }

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }: ToastItem) => {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
