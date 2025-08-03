import React, { useState, useRef, useContext, createContext } from "react";
import { cn } from "../../lib/utils";
import { ChevronDown } from "lucide-react";

const SelectContext = createContext();

const Select = ({ children, value, onValueChange, ...props }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  // Add displayName to context for value display
  const [displayName, setDisplayName] = useState("");
  return (
    <SelectContext.Provider
      value={{
        value,
        onValueChange,
        open,
        setOpen,
        triggerRef,
        displayName,
        setDisplayName,
      }}
    >
      <div className="relative" {...props}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

const SelectTrigger = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen, triggerRef } = useContext(SelectContext);
    return (
      <button
        ref={(node) => {
          if (ref) typeof ref === "function" ? ref(node) : (ref.current = node);
          triggerRef.current = node;
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded border px-3 py-2 bg-white text-black",
          open ? "ring-2 ring-black/30" : "",
          className
        )}
        onClick={(e) => {
          e.preventDefault();
          setOpen((o) => !o);
        }}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        {...props}
      >
        <span className="flex-1 text-left">{children}</span>
        <ChevronDown className={cn("h-5 w-5 ml-2", open ? "rotate-180" : "")} />
      </button>
    );
  }
);
SelectTrigger.displayName = "SelectTrigger";

// SelectValue now shows displayName, not value
const SelectValue = React.forwardRef(
  ({ placeholder, className, ...props }, ref) => {
    const { value, displayName } = useContext(SelectContext);
    return (
      <span
        ref={ref}
        className={cn("block truncate text-black", className)}
        {...props}
      >
        {value && value !== "all" && displayName ? (
          displayName
        ) : (
          <span className="opacity-60">{placeholder}</span>
        )}
      </span>
    );
  }
);
SelectValue.displayName = "SelectValue";

const SelectContent = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open, triggerRef } = useContext(SelectContext);
    if (!open) return null;
    return (
      <div
        ref={ref}
        className={cn(
          "absolute left-0 mt-2 z-50 min-w-[10rem] w-full rounded border bg-white text-black shadow-lg",
          className
        )}
        style={{
          top: triggerRef.current?.offsetHeight
            ? triggerRef.current.offsetHeight + 4
            : undefined,
        }}
        role="listbox"
        {...props}
      >
        <div>{children}</div>
      </div>
    );
  }
);
SelectContent.displayName = "SelectContent";

// SelectItem passes value to onValueChange, but sets displayName in context
const SelectItem = React.forwardRef(
  ({ className, children, value, ...props }, ref) => {
    const {
      onValueChange,
      setOpen,
      value: selectedValue,
      setDisplayName,
    } = useContext(SelectContext);
    const isSelected = selectedValue === value;
    const handleSelect = (e) => {
      e.preventDefault();
      onValueChange && onValueChange(value);
      // children is the display name
      setDisplayName(
        typeof children === "string"
          ? children
          : children?.props?.children || ""
      );
      setOpen(false);
    };
    return (
      <div
        ref={ref}
        className={cn(
          "flex w-full cursor-pointer select-none items-center rounded px-3 py-2",
          isSelected ? "bg-gray-200 font-semibold" : "hover:bg-gray-100",
          className
        )}
        onClick={handleSelect}
        tabIndex={0}
        role="option"
        aria-selected={isSelected}
        {...props}
      >
        {children}
      </div>
    );
  }
);
SelectItem.displayName = "SelectItem";

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
