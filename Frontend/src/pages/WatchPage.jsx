import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ThumbsUp,
  ListPlus,
  Send,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import {
  commentApi,
  likeApi,
  subscriptionApi,
  videoApi,
} from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import VideoCard from "../components/VideoCard";
import PlaylistModal from "../components/PlaylistModal";
import {
  extractList,
  formatTimeAgo,
  formatViews,
  getErrorMessage,
} from "../utils/formatters";

export default function WatchPage() {
  const { videoId } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [video, setVideo] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [descExpanded, setDescExpanded] = useState(false);

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribersCount, setSubscribersCount] = useState(0);

  const [newComment, setNewComment] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState("");
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      videoApi.getVideoById(videoId),
      commentApi.getVideoComments(videoId).catch(() => ({ data: { data: [] } })),
      videoApi.getAllVideos({ limit: 10 }).catch(() => ({ data: { data: [] } })),
    ])
      .then(([vidRes, comRes, relRes]) => {
        if (!active) return;
        const vid = vidRes.data?.data;
        setVideo(vid);
        setIsLiked(Boolean(vid?.isLiked));
        setLikesCount(Number(vid?.likesCount ?? 0));
        setIsSubscribed(Boolean(vid?.owner?.isSubscribed ?? vid?.isSubscribed));
        setSubscribersCount(Number(vid?.owner?.subscribersCount ?? 0));
        setComments(extractList(comRes.data?.data));
        setRelated(
          extractList(relRes.data?.data).filter((item) => item._id !== videoId)
        );
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Failed to load video."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [videoId]);

  const handleToggleLike = async () => {
    if (!isAuthenticated) return;
    try {
      await likeApi.toggleVideoLike(videoId);
      setIsLiked((prev) => {
        const next = !prev;
        setLikesCount((c) => Math.max(0, c + (next ? 1 : -1)));
        return next;
      });
    } catch {
      // ignore transient error
    }
  };

  const handleToggleSubscribe = async () => {
    const channelId = video?.owner?._id;
    if (!isAuthenticated || !channelId) return;
    try {
      await subscriptionApi.toggleSubscription(channelId);
      setIsSubscribed((prev) => {
        const next = !prev;
        setSubscribersCount((c) => Math.max(0, c + (next ? 1 : -1)));
        return next;
      });
    } catch {
      // ignore transient error
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      setCommentSubmitting(true);
      const res = await commentApi.addComment(videoId, newComment.trim());
      const created = res.data?.data;
      if (created) {
        const hydrated = {
          ...created,
          owner: created.owner?.username ? created.owner : user,
          likesCount: 0,
          isLiked: false,
        };
        setComments((prev) => [hydrated, ...prev]);
        setNewComment("");
      }
    } catch {
      // ignore
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSaveCommentEdit = async (commentId) => {
    if (!editingContent.trim()) return;
    try {
      await commentApi.updateComment(commentId, editingContent.trim());
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId ? { ...c, content: editingContent.trim() } : c
        )
      );
      setEditingCommentId(null);
      setEditingContent("");
    } catch {
      // ignore
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      // ignore
    }
  };

  const handleToggleCommentLike = async (commentId) => {
    if (!isAuthenticated) return;
    try {
      await likeApi.toggleCommentLike(commentId);
      setComments((prev) =>
        prev.map((c) => {
          if (c._id !== commentId) return c;
          const nextLiked = !c.isLiked;
          return {
            ...c,
            isLiked: nextLiked,
            likesCount: Math.max(0, (c.likesCount || 0) + (nextLiked ? 1 : -1)),
          };
        })
      );
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="aspect-video w-full animate-pulse rounded-2xl bg-white/10" />
          <div className="h-6 w-2/3 animate-pulse rounded bg-white/10" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
        <p className="font-semibold">{error || "Video not found."}</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const owner = video.owner || {};
  const isOwner = user?._id && owner?._id === user._id;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Video + Comments */}
      <div className="space-y-4 lg:col-span-2">
        <div className="overflow-hidden rounded-2xl bg-black shadow-2xl">
          <video
            src={video.videoFile}
            poster={video.thumbnail}
            controls
            autoPlay
            className="aspect-video w-full bg-black"
          />
        </div>

        <h1 className="text-xl font-bold text-white">{video.title}</h1>

        {/* Channel & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to={owner.username ? `/c/${owner.username}` : "#"}>
              <img
                src={owner.avatar || "https://placehold.co/44x44/27272a/fff?text=C"}
                alt={owner.username}
                className="h-11 w-11 rounded-full object-cover"
              />
            </Link>
            <div>
              <Link
                to={owner.username ? `/c/${owner.username}` : "#"}
                className="font-semibold text-white hover:text-zinc-200"
              >
                {owner.fullName || owner.username || "Creator"}
              </Link>
              <p className="text-xs text-zinc-400">
                {formatViews(subscribersCount)} subscribers
              </p>
            </div>

            {!isOwner && isAuthenticated && (
              <button
                type="button"
                onClick={handleToggleSubscribe}
                className={`ml-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isSubscribed
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-white text-black hover:bg-zinc-200"
                }`}
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={!isAuthenticated}
              title={!isAuthenticated ? "Sign in to like" : "Like video"}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                isLiked
                  ? "bg-blue-600 text-white"
                  : "bg-white/10 text-zinc-200 hover:bg-white/20"
              } disabled:opacity-60`}
            >
              <ThumbsUp className="h-4 w-4" />
              <span>{formatViews(likesCount)}</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setPlaylistModalOpen(true)}
                className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/20"
              >
                <ListPlus className="h-4 w-4" />
                Save
              </button>
            )}
          </div>
        </div>

        {/* Description box */}
        <div className="rounded-xl bg-white/[0.07] p-4 text-sm">
          <p className="font-medium text-white">
            {formatViews(video.views)} views • {formatTimeAgo(video.createdAt)}
          </p>
          <p
            className={`mt-2 whitespace-pre-line text-zinc-300 ${
              descExpanded ? "" : "line-clamp-3"
            }`}
          >
            {video.description}
          </p>
          {video.description?.length > 140 && (
            <button
              type="button"
              onClick={() => setDescExpanded((prev) => !prev)}
              className="mt-1.5 text-xs font-semibold text-white hover:underline"
            >
              {descExpanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* Comments Section */}
        <section className="space-y-4 pt-2">
          <h2 className="text-base font-semibold text-white">
            {comments.length} Comments
          </h2>

          {isAuthenticated ? (
            <form onSubmit={handleAddComment} className="flex items-start gap-3">
              <img
                src={user?.avatar || "https://placehold.co/36x36/27272a/fff?text=U"}
                alt={user?.username}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
              />
              <div className="flex flex-1 gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 border-b border-white/20 bg-transparent pb-2 text-sm text-white placeholder-zinc-400 focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting || !newComment.trim()}
                  className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Comment
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              <Link to="/login" className="text-blue-400 hover:underline">
                Sign in
              </Link>{" "}
              to join the discussion.
            </p>
          )}

          <div className="space-y-4 pt-2">
            {comments.map((comment) => {
              const commentOwner = comment.owner || {};
              const canEdit = user?._id && commentOwner._id === user._id;
              const isEditing = editingCommentId === comment._id;

              return (
                <div key={comment._id} className="flex gap-3">
                  <img
                    src={
                      commentOwner.avatar ||
                      "https://placehold.co/36x36/27272a/fff?text=U"
                    }
                    alt={commentOwner.username}
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-white">
                        @{commentOwner.username || "user"}
                      </span>
                      <span className="text-zinc-500">
                        {formatTimeAgo(comment.createdAt)}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          type="text"
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          className="flex-1 rounded-lg border border-white/20 bg-[#121212] px-3 py-1.5 text-sm text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCommentEdit(comment._id)}
                          className="rounded-full bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCommentId(null)}
                          className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-zinc-200">{comment.content}</p>
                    )}

                    <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-400">
                      <button
                        type="button"
                        onClick={() => handleToggleCommentLike(comment._id)}
                        className={`flex items-center gap-1 hover:text-white ${
                          comment.isLiked ? "text-blue-400" : ""
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>{comment.likesCount || 0}</span>
                      </button>

                      {canEdit && !isEditing && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCommentId(comment._id);
                              setEditingContent(comment.content);
                            }}
                            className="flex items-center gap-1 hover:text-white"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment._id)}
                            className="flex items-center gap-1 text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Up Next Sidebar */}
      <aside className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Up Next
        </h3>
        {related.length === 0 ? (
          <p className="text-sm text-zinc-500">No more videos yet.</p>
        ) : (
          related.map((item) => (
            <VideoCard key={item._id} video={item} horizontal />
          ))
        )}
      </aside>

      <PlaylistModal
        videoId={videoId}
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
      />
    </div>
  );
}
