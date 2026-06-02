import { cloneElement, isValidElement, useLayoutEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

export function ResponsiveChart({ children }: { children: ReactElement }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const update = () => {
      const rect = element.getBoundingClientRect();
      setSize({
        width: Math.max(320, Math.floor(rect.width)),
        height: Math.max(240, Math.floor(rect.height)),
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-full w-full min-w-0 overflow-hidden">
      {size.width > 0 && isValidElement(children)
        ? cloneElement(children as ReactElement<{ width?: number; height?: number }>, { width: size.width, height: size.height })
        : null}
    </div>
  );
}
