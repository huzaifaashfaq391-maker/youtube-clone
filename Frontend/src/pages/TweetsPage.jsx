import { useEffect, useState } from "react";
import { MessageSquare, Pencil, Send, ThumbsUp, Trash2, Check, X } from "lucide-react";
import { likeApi, tweetApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { extractList, formatTimeAgo, getErrorMessage } from "../utils/formatters";

export default function TweetsPage() {
  const { user } = useAuth();
  const [tweets, setTweets] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    if (!user?._id) return;
    tweetApi
      .getUserTweets(user._id)
      .then((res) => setTweets(extractList(res.data?.data)))
      .catch((err) => setError(getErrorMessage(err, "Failed to load community posts.")))
      .finally(() => setLoading(false));
  }, [user?._id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError("");
    try {
      setSubmitting(true);
      const res = await tweetApi.createTweet(content.trim());
      if (res.data?.data) {
        setTweets((prev) => [
          { ...res.data.data, likesCount: 0, isLiked: false },
          ...prev,
        ]);
        setContent("");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not publish post."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (tweetId) => {
    if (!editingText.trim()) return;
    try {
      await tweetApi.updateTweet(tweetId, editingText.trim());
      setTweets((prev) =>
        prev.map((t) =>
          t._id === tweetId ? { ...t, content: editingText.trim() } : t
        )
      );
      setEditingId(null);
      setEditingText("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update post."));
    }
  };

  const handleDelete = async (tweetId) => {
    try {
      await tweetApi.deleteTweet(tweetId);
      setTweets((prev) => prev.filter((t) => t._id !== tweetId));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete post."));
    }
  };

  const handleLike = async (tweetId) => {
    try {
      await likeApi.toggleTweetLike(tweetId);
      setTweets((prev) =>
        prev.map((t) => {
          if (t._id !== tweetId) return t;
          const nextLiked = !t.isLiked;
          return {
            ...t,
            isLiked: nextLiked,
            likesCount: Math.max(0, (t.likesCount || 0) + (nextLiked ? 1 : -1)),
          };
        })
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <MessageSquare className="h-6 w-6 text-red-500" />
        <h1 className="text-2xl font-bold text-white">Community Posts</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4"
      >
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update with your subscribers..."
          className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] p-3 text-sm text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Posting..." : "Post"}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/10" />
          ))}
        </div>
      ) : tweets.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-zinc-400">
          No community posts yet.
        </p>
      ) : (
        <div className="space-y-3">
          {tweets.map((tweet) => (
            <div
              key={tweet._id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={user?.avatar || "https://placehold.co/32x32/27272a/fff?text=U"}
                    alt={user?.username}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {formatTimeAgo(tweet.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {editingId === tweet._id ? (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="flex-1 rounded-lg border border-white/20 bg-[#0f0f0f] px-3 py-1.5 text-sm text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(tweet._id)}
                    className="rounded-full bg-emerald-600 p-1.5 text-white"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-full bg-white/10 p-1.5 text-zinc-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <p className="mt-3 whitespace-pre-line text-sm text-zinc-100">
                  {tweet.content}
                </p>
              )}

              <div className="mt-3 flex items-center gap-4 border-t border-white/10 pt-2.5 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => handleLike(tweet._id)}
                  className={`flex items-center gap-1 hover:text-white ${
                    tweet.isLiked ? "text-blue-400" : ""
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{tweet.likesCount || 0}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(tweet._id);
                    setEditingText(tweet.content);
                  }}
                  className="flex items-center gap-1 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(tweet._id)}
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
