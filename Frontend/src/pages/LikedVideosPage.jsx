import { useEffect, useState } from "react";
import { ThumbsUp } from "lucide-react";
import { likeApi } from "../api/endpoints";
import VideoCard from "../components/VideoCard";
import { extractList, getErrorMessage } from "../utils/formatters";

export default function LikedVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    likeApi
      .getLikedVideos()
      .then((res) => {
        const items = extractList(res.data?.data).map((item) =>
          item.video ? item.video : item
        );
        setVideos(items.filter(Boolean));
      })
      .catch((err) => setError(getErrorMessage(err, "Failed to load liked videos.")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ThumbsUp className="h-6 w-6 text-blue-500" />
        <h1 className="text-2xl font-bold text-white">Liked Videos</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-video animate-pulse rounded-xl bg-white/10" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-zinc-400">
          No liked videos yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => (
            <VideoCard key={v._id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
}
