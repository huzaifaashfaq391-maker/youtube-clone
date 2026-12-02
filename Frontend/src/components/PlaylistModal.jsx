import { useEffect, useState } from "react";
import { Plus, X, Check } from "lucide-react";
import { playlistApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { extractList, getErrorMessage } from "../utils/formatters";

export default function PlaylistModal({ videoId, isOpen, onClose }) {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !user?._id) return;
    let active = true;
    setLoading(true);
    setError("");

    playlistApi
      .getUserPlaylists(user._id)
      .then((res) => {
        if (active) setPlaylists(extractList(res.data?.data));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Could not load playlists."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, user?._id]);

  if (!isOpen) return null;

  const isVideoInPlaylist = (playlist) =>
    Array.isArray(playlist.videos) &&
    playlist.videos.some((v) => (typeof v === "string" ? v : v?._id) === videoId);

  const togglePlaylist = async (playlist) => {
    setError("");
    const exists = isVideoInPlaylist(playlist);
    try {
      if (exists) {
        await playlistApi.removeVideoFromPlaylist(videoId, playlist._id);
        setPlaylists((prev) =>
          prev.map((p) =>
            p._id === playlist._id
              ? {
                  ...p,
                  videos: (p.videos || []).filter(
                    (v) => (typeof v === "string" ? v : v?._id) !== videoId
                  ),
                }
              : p
          )
        );
      } else {
        await playlistApi.addVideoToPlaylist(videoId, playlist._id);
        setPlaylists((prev) =>
          prev.map((p) =>
            p._id === playlist._id
              ? { ...p, videos: [...(p.videos || []), videoId] }
              : p
          )
        );
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update playlist."));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newDesc.trim()) return;
    setError("");
    try {
      setCreating(true);
      const res = await playlistApi.createPlaylist({
        name: newName.trim(),
        description: newDesc.trim(),
      });
      const created = res.data?.data;
      if (created?._id) {
        await playlistApi.addVideoToPlaylist(videoId, created._id);
        setPlaylists((prev) => [{ ...created, videos: [videoId] }, ...prev]);
        setNewName("");
        setNewDesc("");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not create playlist."));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#181818] p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base font-semibold text-white">Save to playlist</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <p className="py-4 text-center text-sm text-zinc-400">Loading...</p>
          ) : playlists.length === 0 ? (
            <p className="py-4 text-center text-sm text-zinc-400">
              No playlists yet. Create one below.
            </p>
          ) : (
            playlists.map((pl) => {
              const checked = isVideoInPlaylist(pl);
              return (
                <button
                  key={pl._id}
                  type="button"
                  onClick={() => togglePlaylist(pl)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-zinc-200 transition hover:bg-white/10"
                >
                  <span className="truncate">{pl.name}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded border ${
                      checked
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-zinc-500"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-4 space-y-2.5 border-t border-white/10 pt-4"
        >
          <p className="text-xs font-medium text-zinc-400">Create new playlist</p>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Playlist name"
            className="w-full rounded-lg border border-white/15 bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-lg border border-white/15 bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim() || !newDesc.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {creating ? "Creating..." : "Create & Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
