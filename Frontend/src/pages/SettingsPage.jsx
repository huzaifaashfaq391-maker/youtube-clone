import { useState } from "react";
import { Settings } from "lucide-react";
import { authApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/formatters";

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [busy, setBusy] = useState(false);

  const notify = (type, message) => setStatus({ type, message });

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      const res = await authApi.updateAccount({ fullName, email });
      updateUserState(res.data?.data || { fullName, email });
      notify("success", "Account details updated.");
    } catch (err) {
      notify("error", getErrorMessage(err, "Failed to update account."));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;
    try {
      setBusy(true);
      await authApi.changePassword({ oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      notify("success", "Password changed successfully.");
    } catch (err) {
      notify("error", getErrorMessage(err, "Failed to change password."));
    } finally {
      setBusy(false);
    }
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append(field, file);
    try {
      setBusy(true);
      const res =
        field === "avatar"
          ? await authApi.updateAvatar(formData)
          : await authApi.updateCoverImage(formData);
      if (res.data?.data) {
        updateUserState(res.data.data);
      }
      notify("success", `${field === "avatar" ? "Avatar" : "Cover image"} updated.`);
    } catch (err) {
      notify("error", getErrorMessage(err, "Image upload failed."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-red-500" />
        <h1 className="text-2xl font-bold text-white">Channel Settings</h1>
      </div>

      {status.message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {status.message}
        </div>
      )}

      {/* Images */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="font-semibold text-white">Channel Branding</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || "https://placehold.co/64x64/27272a/fff?text=A"}
              alt="Avatar"
              className="h-16 w-16 rounded-full object-cover"
            />
            <label className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20">
              Change Avatar
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload("avatar", e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-16 w-24 overflow-hidden rounded-lg bg-zinc-800">
              {user?.coverImage && (
                <img
                  src={user.coverImage}
                  alt="Cover"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <label className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20">
              Change Cover
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  handleImageUpload("coverImage", e.target.files?.[0])
                }
              />
            </label>
          </div>
        </div>
      </section>

      {/* Account details */}
      <form
        onSubmit={handleAccountSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5"
      >
        <h2 className="font-semibold text-white">Profile Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          Save Profile
        </button>
      </form>

      {/* Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5"
      >
        <h2 className="font-semibold text-white">Change Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">
              Current Password
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-300">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy || !oldPassword || !newPassword}
          className="rounded-full bg-white/15 px-5 py-2 text-sm font-semibold text-white hover:bg-white/25 disabled:opacity-50"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
