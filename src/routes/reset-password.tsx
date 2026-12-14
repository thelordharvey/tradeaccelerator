import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Trade Accelerator" },
      {
        name: "description",
        content:
          "Use your secure recovery link to choose a new Trade Accelerator account password.",
      },
      { property: "og:title", content: "Reset password — Trade Accelerator" },
      {
        property: "og:description",
        content:
          "Use your secure recovery link to choose a new Trade Accelerator account password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

type RecoveryStatus = "checking" | "ready" | "invalid" | "success";

function ResetPasswordPage() {
  const [status, setStatus] = useState<RecoveryStatus>("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.slice(1));

    if (hashParams.get("type") !== "recovery") {
      setStatus("invalid");
      return () => {
        active = false;
      };
    }

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        setStatus(!error && data.session ? "ready" : "invalid");
      })
      .catch(() => {
        if (active) setStatus("invalid");
      });

    return () => {
      active = false;
    };
  }, []);

  const submit = async () => {
    if (password.length < 6) {
      toast.error("Your new password must contain at least 6 characters");
      return;
    }
    if (password !== confirmation) {
      toast.error("The two passwords don't match");
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirmation("");
      setStatus("success");
      toast.success("Your password has been updated");
    } catch {
      toast.error("Couldn't update your password. Request a new reset link.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <Toaster position="top-center" />
      <div className="surface-card w-full max-w-sm p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">
          Edge Log
        </p>

        {status === "checking" && (
          <div role="status" className="mt-6">
            <h1 className="text-3xl font-semibold">Checking your link</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Please wait while we verify your password reset link.
            </p>
          </div>
        )}

        {status === "invalid" && (
          <div role="alert" className="mt-6">
            <h1 className="text-3xl font-semibold">Link not valid</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This password reset link is invalid, expired, or has already been
              used. Request a new link to continue.
            </p>
            <Button asChild className="mt-6 w-full">
              <Link to="/auth">Request a new reset link</Link>
            </Button>
          </div>
        )}

        {status === "ready" && (
          <>
            <h1 className="mt-2 text-3xl font-semibold">Choose a new password</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter a new password for your account. It must contain at least 6
              characters.
            </p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}
            >
              <div className="space-y-2">
                <label htmlFor="new-password" className="text-sm font-medium">
                  New password
                </label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="confirm-new-password"
                  className="text-sm font-medium"
                >
                  Confirm new password
                </label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  placeholder="Enter it again"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
              </div>
              <Button className="w-full" type="submit" disabled={busy}>
                {busy ? "Updating…" : "Update password"}
              </Button>
            </form>
          </>
        )}

        {status === "success" && (
          <div role="status" className="mt-6">
            <h1 className="text-3xl font-semibold">Password updated</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your new password is ready. You can now return to your trading
              notes.
            </p>
            <Button asChild className="mt-6 w-full">
              <Link to="/">Go to your notes</Link>
            </Button>
          </div>
        )}

        {status !== "success" && (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link to="/" className="hover:underline">
              ← Back to notes
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
