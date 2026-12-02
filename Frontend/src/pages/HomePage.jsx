import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Flame, RefreshCw } from "lucide-react";
import { videoApi } from "../api/endpoints";
import VideoCard from "../components/VideoCard";
import { extractList, getErrorMessage } from "../utils/formatters";

const SORT_OPTIONS = [
  { label: "Latest", sortBy: "createdAt", sortType: "desc" },
  { label: "Most Viewed", sortBy: "views", sortType: "desc" },
  { label: "Oldest", sortBy: "createdAt", sortType: "asc" },
  { label: "Title A-Z", sortBy: "title", sortType: "asc" },
];

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";
  const [sortIdx, setSortIdx] = useState(0);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  const loadVideos = async (pageNum = 1, append = false) => {
    setLoading(true);
    setError("");
    const activeSort = SORT_OPTIONS[sortIdx];
    try {
      const res = await videoApi.getAllVideos({
        page: pageNum,
        limit: 12,
        query: searchQuery || undefined,
        sortBy: activeSort.sortBy,
        sortType: activeSort.sortType,
      });
      const payload = res.data?.data;
      const items = extractList(payload);
      setVideos((prev) => (append ? [...prev, ...items] : items));
      setHasNextPage(Boolean(payload?.hasNextPage));
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Could not load videos. Ensure your backend server & /api/v1/videos route are running."
        )
      );
      if (!append) setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    loadVideos(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, sortIdx]);

  return (
    <div className="space-y-6">
      {/* Filter chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SORT_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSortIdx(idx)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                sortIdx === idx
                  ? "bg-white text-black"
                  : "bg-white/10 text-zinc-200 hover:bg-white/15"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {searchQuery && (
          <p className="text-sm text-zinc-400">
            Results for <span className="font-semibold text-white">"{searchQuery}"</span>
          </p>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="font-medium">Unable to fetch videos from API</p>
              <p className="mt-0.5 text-xs text-amber-200/80">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadVideos(1, false)}
            className="flex items-center gap-1.5 self-start rounded-full bg-amber-500/20 px-4 py-1.5 text-xs font-medium text-amber-100 hover:bg-amber-500/30"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && videos.length === 0 ? (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-video w-full rounded-xl bg-white/10" />
              <div className="flex gap-3">
                <div className="h-9 w-9 shrink-0 rounded-full bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-5/6 rounded bg-white/10" />
                  <div className="h-3 w-1/2 rounded bg-white/10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 && !error ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
          <Flame className="mb-3 h-10 w-10 text-red-500" />
          <h2 className="text-lg font-semibold text-white">No videos found</h2>
          <p className="mt-1 max-w-md text-sm text-zinc-400">
            {searchQuery
              ? "Try a different search keyword or clear your search filter."
              : "Be the first to publish a video using the Create button in the top bar."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>

          {hasNextPage && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  loadVideos(next, true);
                }}
                className="rounded-full bg-white/10 px-6 py-2 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
