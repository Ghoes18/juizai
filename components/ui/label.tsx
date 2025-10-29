import { LabelHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, ...props }: Props) {
  return <label className={cn("text-sm font-medium", className)} {...props} />;
}


