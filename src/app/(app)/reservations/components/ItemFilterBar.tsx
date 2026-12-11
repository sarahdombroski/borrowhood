"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import SearchBar from "./SearchBar";

export function ItemFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = useCallback((key: string, value: string) => {
    const currentQuery = params.toString();
    const next = new URLSearchParams(currentQuery);
    if (value) next.set(key, value);
    else next.delete(key);
    const nextQuery = next.toString();
    if (nextQuery === currentQuery) return;
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  }, [params, pathname, router]);

  // debounce text -> URL
  useEffect(() => {
    const t = setTimeout(() => update("q", q), 250);
    return () => clearTimeout(t);
  }, [q, update]);

  return (
    <div>
      <SearchBar value={q} onChange={setQ} />
    </div>
  );
}
