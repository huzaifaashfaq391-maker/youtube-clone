import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { playlistApi } from "../api/endpoints";
import VideoCard from "../components/VideoCard";
import { getErrorMessage } from "../utils/formatters";

export default function PlaylistDetailPage() {
  const { playlistId } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    playlistApi
      .getPlaylistById(playlistId)
      .then((res) => setPlaylist(res.data?.data))
      .catch((err) => setError(getErrorMessage(err, "Failed to load playlist.")))
      .finally(() => setLoading(false));
  }, [playlistId]);

  const handleRemoveVideo = async (videoId) => {
    try {
      await playlistApi.removeVideoFromPlaylist(videoId, playlistId);
      setPlaylist((prev) =>
        prev
          ? {
              ...prev,
              videos: (prev.videos || []).filter((v) => v._id !== videoId),
            }
          : prev
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove video."));
    }
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-white/10" />;
  }

  if (error || !playlist) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
        {error || "Playlist not found."}
      </div>
    );
  }

  const videos = Array.isArray(playlist.videos) ? playlist.videos : [];

  return (
    <div className="space-y-6">
      <Link
        to="/playlists"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Playlists
      </Link>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h1 className="text-2xl font-bold text-white">{playlist.name}</h1>
        <p className="mt-1 text-sm text-zinc-400">{playlist.description}</p>
        <p className="mt-3 text-xs text-zinc-500">{videos.length} videos</p>
      </div>

      {videos.length === 0 ? (
        <p className="text-sm text-zinc-400">No videos in this playlist yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => (
            <div key={v._id} className="space-y-2">
              <VideoCard video={v} />
              <button
                type="button"
                onClick={() => handleRemoveVideo(v._id)}
                className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove from playlist
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
