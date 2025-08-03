import React, { createContext, useContext, useState } from "react";
import { cn } from "../../lib/utils";
import { X } from "lucide-react";

const DialogContext = createContext();

const Dialog = ({ children, ...props }) => {
  const [open, setOpen] = useState(false);
  return (
    <DialogContext.Provider value={{ open, setOpen }}>
      {children}
    </DialogContext.Provider>
  );
};

const DialogTrigger = React.forwardRef(
  ({ asChild = false, children, ...props }, ref) => {
    const { setOpen } = useContext(DialogContext);

    if (asChild) {
      return React.cloneElement(children, {
        ...props,
        ref,
        onClick: () => setOpen(true),
      });
    }
    return (
      <div ref={ref} {...props} onClick={() => setOpen(true)}>
        {children}
      </div>
    );
  }
);

DialogTrigger.displayName = "DialogTrigger";

const DialogContent = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen } = useContext(DialogContext);

    if (!open) return null;

    return (
      <div
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      >
        <div
          ref={ref}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg",
            className
          )}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {children}
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>
      </div>
    );
  }
);

DialogContent.displayName = "DialogContent";

const DialogHeader = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
));

DialogHeader.displayName = "DialogHeader";

const DialogTitle = React.forwardRef(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
));

DialogTitle.displayName = "DialogTitle";

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger };
