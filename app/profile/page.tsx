"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, updateProfile, updatePassword, logout } = useAuth();
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && !initialized.current) {
      setName(user.name);
      initialized.current = true;
    }
  }, [user]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
        <p className="relative text-sm text-slate-500">Loading profile...</p>
      </main>
    );
  }

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setSubmittingProfile(true);

    try {
      await updateProfile(name.trim());
      setProfileSuccess("Profile updated successfully.");
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Unable to update profile.");
    } finally {
      setSubmittingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    setSubmittingPassword(true);

    if (!currentPassword) {
      setPasswordError("Current password is required.");
      setSubmittingPassword(false);
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      setSubmittingPassword(false);
      return;
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)) {
      setPasswordError("New password must include uppercase, lowercase, number, and symbol.");
      setSubmittingPassword(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      setSubmittingPassword(false);
      return;
    }

    try {
      await updatePassword(currentPassword, newPassword);
      setPasswordSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Unable to update password.");
    } finally {
      setSubmittingPassword(false);
    }
  }

  const initials = user.name
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
      <section className="relative mx-auto w-full max-w-3xl rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="border-b border-slate-800 p-6 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-lg font-bold text-slate-950 shadow-lg shadow-amber-500/20">
                {initials}
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight text-white">ShopEase</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">Profile</h1>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-950 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-amber-500 hover:text-amber-400"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-2">
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Account Information</p>
                <div className="mt-4 space-y-4">
                  <label className="block text-sm font-medium text-slate-300">
                    Full Name
                    <input
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </label>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
                    <span className="text-sm font-medium text-slate-300">Email</span>
                    <p className="mt-1 text-sm text-slate-400">{user.email}</p>
                    <p className="mt-1 text-xs text-slate-500">Email cannot be changed</p>
                  </div>
                </div>
              </div>

              {profileError && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{profileError}</p>}
              {profileSuccess && <p className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400">{profileSuccess}</p>}

              <button disabled={submittingProfile} className="rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400" type="submit">
                {submittingProfile ? "Saving..." : "Save Changes"}
              </button>
            </form>

            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Change Password</p>
                <p className="mt-2 text-sm text-slate-500">Update your password to keep your account secure.</p>
                <div className="mt-4 space-y-4">
                  <label className="block text-sm font-medium text-slate-300">
                    Current Password
                    <input
                      required
                      type="password"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-300">
                    New Password
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                    <p className="mt-2 text-xs text-slate-500">Min 8 characters with uppercase, lowercase, number, and symbol.</p>
                  </label>
                  <label className="block text-sm font-medium text-slate-300">
                    Confirm New Password
                    <input
                      required
                      type="password"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </label>
                </div>
              </div>

              {passwordError && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{passwordError}</p>}
              {passwordSuccess && <p className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400">{passwordSuccess}</p>}

              <button disabled={submittingPassword} className="rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400" type="submit">
                {submittingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
