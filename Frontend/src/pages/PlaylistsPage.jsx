import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListVideo, Plus, Trash2 } from "lucide-react";
import { playlistApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { extractList, getErrorMessage } from "../utils/formatters";

export default function PlaylistsPage() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user?._id) return;
    playlistApi
      .getUserPlaylists(user._id)
      .then((res) => setPlaylists(extractList(res.data?.data)))
      .catch((err) => setError(getErrorMessage(err, "Failed to load playlists.")))
      .finally(() => setLoading(false));
  }, [user?._id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    try {
      setCreating(true);
      const res = await playlistApi.createPlaylist({
        name: name.trim(),
        description: description.trim(),
      });
      if (res.data?.data) {
        setPlaylists((prev) => [res.data.data, ...prev]);
        setName("");
        setDescription("");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not create playlist."));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (playlistId) => {
    try {
      await playlistApi.deletePlaylist(playlistId);
      setPlaylists((prev) => prev.filter((p) => p._id !== playlistId));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete playlist."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ListVideo className="h-6 w-6 text-red-500" />
        <h1 className="text-2xl font-bold text-white">Your Playlists</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New playlist name"
          className="rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={creating || !name.trim() || !description.trim()}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {creating ? "Creating..." : "Create Playlist"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-white/10" />
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-zinc-400">
          No playlists yet. Create one above!
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((pl) => (
            <div
              key={pl._id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div>
                <Link
                  to={`/playlists/${pl._id}`}
                  className="text-lg font-semibold text-white hover:text-blue-400"
                >
                  {pl.name}
                </Link>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-400">
                  {pl.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-zinc-400">
                <span>{pl.videos?.length || 0} videos</span>
                <button
                  type="button"
                  onClick={() => handleDelete(pl._id)}
                  className="flex items-center gap-1 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
