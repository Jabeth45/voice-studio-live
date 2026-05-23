import { createFileRoute } from "@tanstack/react-router";
import { AuthShell } from "@/components/AuthShell";

export const Route = createFileRoute("/auth/signin")({
  component: () => <AuthShell mode="signin" />,
  head: () => ({ meta: [{ title: "Sign in — LiveSync" }] }),
});
