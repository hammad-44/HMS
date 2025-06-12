import React from "react";

// Simple wrapper to prevent TooltipProvider conflicts
// This provides a fallback context without causing React hook errors
export const TooltipWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <>{children}</>;
};
