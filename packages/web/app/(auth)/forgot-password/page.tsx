"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authClient.requestPasswordReset({
        email,
        redirectTo: `${process.env["NEXT_PUBLIC_API_URL"] ?? ""}/reset-password`,
      });
      setSent(true);
    } catch {
      setError("Failed to send reset email");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center space-y-4">
        <p className="text-2xl">📬</p>
        <h2 className="font-semibold text-gray-900">Check your email</h2>
        <p className="text-sm text-gray-500">
          We sent a reset link to <strong>{email}</strong>.
        </p>
        <Link href="/login" className="text-sm text-blue-600 hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-4"
    >
      <h2 className="text-xl font-semibold text-gray-900">Reset password</h2>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email address
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <Button type="submit" className="w-full" loading={loading}>
        Send reset link
      </Button>

      <Link
        href="/login"
        className="block text-center text-sm text-gray-500 hover:text-gray-700"
      >
        Back to sign in
      </Link>
    </form>
  );
}
