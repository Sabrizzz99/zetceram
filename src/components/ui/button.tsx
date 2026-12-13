import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, cloneElement, isValidElement, type ReactElement, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";


export const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 rounded-sm px-5 text-xs font-semibold uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        sun: "bg-sun text-ink hover:bg-sun/85",
        light: "bg-background text-foreground hover:bg-background/90",
        outline: "border border-current bg-transparent text-current hover:bg-foreground/5",
        ghost: "bg-transparent text-current hover:bg-foreground/5",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3",
        lg: "h-12 px-7",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size }), className);
    if (asChild && isValidElement(children)) {
      const child = children as ReactElement<any>;
      return cloneElement(child, {
        ...props,
        ref,
        className: cn(classes, child.props.className),
      });
    }
    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";