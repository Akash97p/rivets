import * as React from "react"
export const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }>(
  ({ children, ...props }, ref) => {
    if (!React.isValidElement(children)) return null as any
    return React.cloneElement(children as any, { ...props, ref })
  }
)
Slot.displayName = "Slot"
