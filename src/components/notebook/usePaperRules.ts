"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import { alignPaperRules } from "@/lib/notebook/paperRules";

export function usePaperRules(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (ref.current) alignPaperRules(ref.current);
  });

  useEffect(() => {
    const paper = ref.current;
    if (!paper) return;

    const update = () => alignPaperRules(paper);
    const observer = new ResizeObserver(update);
    observer.observe(paper);
    const print = window.matchMedia("print");
    print.addEventListener("change", update);
    window.addEventListener("resize", update);
    window.addEventListener("beforeprint", update);
    window.addEventListener("afterprint", update);
    document.fonts.addEventListener("loadingdone", update);
    document.fonts.addEventListener("loadingerror", update);

    return () => {
      observer.disconnect();
      print.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("beforeprint", update);
      window.removeEventListener("afterprint", update);
      document.fonts.removeEventListener("loadingdone", update);
      document.fonts.removeEventListener("loadingerror", update);
    };
  }, [ref]);
}
