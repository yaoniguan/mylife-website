import { FormEvent, ReactNode, useEffect } from "react";

type FormDialogProps = {
  open: boolean;
  title: string;
  submitText?: string;
  submitting?: boolean;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
};

export function FormDialog({
  open,
  title,
  submitText = "保存",
  submitting = false,
  onCancel,
  onSubmit,
  children,
}: FormDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  return (
    <div className="dialog-overlay" onClick={!submitting ? onCancel : undefined} role="presentation">
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <form onSubmit={onSubmit}>
          <div className="form-grid">{children}</div>
          <div className="dialog-actions">
            <button className="btn secondary" type="button" onClick={onCancel} disabled={submitting}>取消</button>
            <button className="btn" type="submit" disabled={submitting}>{submitting ? "保存中..." : submitText}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
