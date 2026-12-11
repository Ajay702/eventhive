"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button, cn } from "./ui";

export function LogoutButton({ redirectTo = "/login", className }: { redirectTo?: string; className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      loading={loading}
      className={cn("text-zinc-600", className)}
      onClick={async () => {
        setLoading(true);
        await fetch("/api/auth/logout", { method: "POST" });
        router.replace(redirectTo);
        router.refresh();
      }}
    >
      {!loading && <LogOut aria-hidden />}
      Log out
    </Button>
  );
}
