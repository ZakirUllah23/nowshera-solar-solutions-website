"use client";

import React from "react";
import { useFormStatus } from "react-dom";
import { Trash2, Loader2 } from "lucide-react";

interface DeleteButtonProps {
  title?: string;
  confirmMessage?: string;
  className?: string;
}

/**
 * Reusable submit button for admin delete forms.
 * Prevents duplicate submissions via useFormStatus and displays a loading spinner.
 */
export default function DeleteButton({
  title = "Delete",
  confirmMessage,
  className = "p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 shadow-2xs cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed",
}: DeleteButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      title={title}
      aria-label={title}
      disabled={pending}
      onClick={(e) => {
        if (confirmMessage && !window.confirm(confirmMessage)) {
          e.preventDefault();
        }
      }}
      className={className}
    >
      {pending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
