import { ArrowUp, Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ComposerProps {
  onSubmit: (text: string) => void;
  placeholder: string;
  label: string;
  disabled?: boolean;
  variant?: "conversation" | "search";
  autoFocus?: boolean;
}

export function Composer({
  onSubmit,
  placeholder,
  label,
  disabled = false,
  variant = "conversation",
  autoFocus = false,
}: ComposerProps) {
  const id = useId();
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const search = variant === "search";

  const send = () => {
    const text = value.trim();
    if (!text || disabled) return;
    onSubmit(text);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className={cn(
        "flex items-end gap-2 rounded-lg border border-input bg-card p-2 transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25",
        search && "p-3 shadow-sm",
      )}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      {search ? (
        <Search aria-hidden="true" className="mb-2.5 ml-1 size-5 shrink-0 text-muted-foreground" />
      ) : null}
      <textarea
        id={id}
        ref={ref}
        rows={1}
        value={value}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(event) => {
          setValue(event.target.value);
          const element = event.target;
          element.style.height = "auto";
          element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
          }
        }}
        className={cn(
          "min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] leading-6 placeholder:text-muted-foreground focus-visible:outline-hidden",
          search && "text-base",
        )}
      />
      <button
        type="submit"
        disabled={disabled || value.trim() === ""}
        aria-label={search ? "Ask" : "Send"}
        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        <ArrowUp aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}
