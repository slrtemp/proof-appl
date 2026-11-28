"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AuthSessionSync({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const lastState = useRef(signedIn);
  useEffect(() => { lastState.current = signedIn; }, [signedIn]);
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event !== "INITIAL_SESSION" && event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      const nextState = Boolean(session);
      if (nextState !== lastState.current) {
        lastState.current = nextState;
        router.refresh();
      }
    });
    return () => subscription.unsubscribe();
  }, [router]);
  return null;
}
