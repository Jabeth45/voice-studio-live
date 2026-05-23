import { createFileRoute } from "@tanstack/react-router";
import { AuthShell } from "@/components/AuthShell";

export const Route = createFileRoute("/auth/signup")({
  component: () => <AuthShell mode="signup" />,
  head: () => ({ meta: [{ title: "Sign up — LiveSync" }] }),
});
