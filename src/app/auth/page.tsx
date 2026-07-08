"use client";

import { Chrome, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";

export default function AuthPage() {
  const router = useRouter();
  const { login, register, loginWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function friendlyError(err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication failed.";
    if (message.includes("auth/operation-not-allowed")) {
      return "This sign-in method is not enabled in Firebase. Enable Email/Password and Google in Firebase Authentication.";
    }
    if (message.includes("auth/unauthorized-domain")) {
      return "This domain is not authorized in Firebase Authentication. Add localhost and your Vercel domain in Firebase authorized domains.";
    }
    if (message.includes("auth/invalid-credential") || message.includes("auth/wrong-password")) {
      return "The email or password is incorrect.";
    }
    if (message.includes("auth/user-not-found")) {
      return "No account exists for this email yet. Try Register first.";
    }
    if (message.includes("permission-denied")) {
      return "Login worked, but Firestore blocked profile access. Check Firestore rules or use the setup page after signing in.";
    }
    return message;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "register") {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      router.push("/dashboard");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function forgotPassword() {
    if (!email) {
      setError("Enter your email first.");
      return;
    }
    try {
      await resetPassword(email);
      setMessage("Password reset email sent.");
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  return (
    <section className="section narrow">
      <p className="eyebrow">Account</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="lead">
        Sign in to book events, upload payment proof, and access released QR codes.
      </p>

      <div className="panel">
        <div className="actions">
          <button
            className={mode === "login" ? "button" : "button-secondary"}
            type="button"
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            className={mode === "register" ? "button" : "button-secondary"}
            type="button"
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <form className="form-grid" onSubmit={submit}>
          {mode === "register" && (
            <label className="field-full">
              Full name
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
          )}
          <label className="field-full">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="field-full">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />
          </label>
          {error && <p className="error field-full">{error}</p>}
          {message && <p className="notice field-full">{message}</p>}
          <div className="field-full actions">
            <button className="button" disabled={busy} type="submit">
              <Mail size={18} /> {busy ? "Please wait" : mode === "login" ? "Sign in" : "Create account"}
            </button>
            <button className="button-secondary" type="button" onClick={async () => {
              setError("");
              try {
                await loginWithGoogle();
                router.push("/dashboard");
              } catch (err) {
                if (err instanceof Error && err.message.includes("popup-closed")) return;
                setError(friendlyError(err));
              }
            }}>
              <Chrome size={18} /> Continue with Google
            </button>
            {mode === "login" && (
              <button className="button-secondary" type="button" onClick={forgotPassword}>
                Reset password
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
