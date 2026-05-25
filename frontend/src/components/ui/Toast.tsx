import { useEffect } from "react";

type ToastProps = {
  message: string;
  tone?: "success" | "error";
  onClose: () => void;
  duration?: number;
};

export function Toast({ message, tone = "success", onClose, duration = 2600 }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={`toast ${tone}`} role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" onClick={onClose}>关闭</button>
    </div>
  );
}
