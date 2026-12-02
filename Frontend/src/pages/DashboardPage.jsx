import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Eye,
  Heart,
  LayoutDashboard,
  Pencil,
  Plus,
  Trash2,
  Users,
  Video,
  X,
} from "lucide-react";
import { dashboardApi, videoApi } from "../api/endpoints";
import {
  extractList,
  formatTimeAgo,
  formatViews,
  getErrorMessage,
} from "../utils/formatters";

export default function DashboardPage() {
  const { openUploadModal } = useOutletContext() || {};
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingVideo, setEditingVideo] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editThumbnail, setEditThumbnail] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, vidRes] = await Promise.all([
        dashboardApi.getChannelStats(),
        dashboardApi.getChannelVideos(),
      ]);
      setStats(statsRes.data?.data || {});
      setVideos(extractList(vidRes.data?.data));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load Creator Studio."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleTogglePublish = async (videoId) => {
    try {
      await videoApi.togglePublishStatus(videoId);
      setVideos((prev) =>
        prev.map((v) =>
          v._id === videoId ? { ...v, isPublished: !v.isPublished } : v
        )
      );
    } catch (err) {
      setError(getErrorMessage(err, "Could not toggle publish status."));
    }
  };

  const handleDelete = async (videoId) => {
    try {
      await videoApi.deleteVideo(videoId);
      setVideos((prev) => prev.filter((v) => v._id !== videoId));
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete video."));
    }
  };

  const openEdit = (video) => {
    setEditingVideo(video);
    setEditTitle(video.title || "");
    setEditDesc(video.description || "");
    setEditThumbnail(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingVideo) return;
    const formData = new FormData();
    formData.append("title", editTitle.trim());
    formData.append("description", editDesc.trim());
    if (editThumbnail) {
      formData.append("thumbnail", editThumbnail);
    }

    try {
      setSavingEdit(true);
      const res = await videoApi.updateVideo(editingVideo._id, formData);
      const updated = res.data?.data;
      setVideos((prev) =>
        prev.map((v) =>
          v._id === editingVideo._id
            ? {
                ...v,
                title: updated?.title || editTitle.trim(),
                description: updated?.description || editDesc.trim(),
                thumbnail: updated?.thumbnail || v.thumbnail,
              }
            : v
        )
      );
      setEditingVideo(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update video."));
    } finally {
      setSavingEdit(false);
    }
  };

  const statCards = [
    {
      label: "Total Views",
      value: formatViews(stats?.totalViews ?? 0),
      icon: Eye,
      color: "text-blue-400",
    },
    {
      label: "Subscribers",
      value: formatViews(stats?.totalSubscribers ?? 0),
      icon: Users,
      color: "text-emerald-400",
    },
    {
      label: "Total Videos",
      value: stats?.totalVideos ?? videos.length,
      icon: Video,
      color: "text-amber-400",
    },
    {
      label: "Total Likes",
      value: formatViews(stats?.totalLikes ?? 0),
      icon: Heart,
      color: "text-red-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-6 w-6 text-red-500" />
          <div>
            <h1 className="text-2xl font-bold text-white">Creator Studio</h1>
            <p className="text-xs text-zinc-400">
              Channel analytics & video management
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openUploadModal}
          className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
        >
          <Plus className="h-4 w-4" />
          Upload Video
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Videos Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold text-white">Your Videos</h2>
        </div>

        {loading ? (
          <div className="p-6 text-center text-sm text-zinc-400">
            Loading channel videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            You haven&apos;t uploaded any videos yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Video</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Uploaded</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {videos.map((v) => (
                  <tr key={v._id} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-3">
                      <Link
                        to={`/watch/${v._id}`}
                        className="flex items-center gap-3"
                      >
                        <img
                          src={v.thumbnail || "https://placehold.co/120x68/18181b/71717a?text=V"}
                          alt={v.title}
                          className="h-12 w-20 shrink-0 rounded-lg object-cover"
                        />
                        <span className="line-clamp-1 font-medium text-white hover:underline">
                          {v.title}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(v._id)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          v.isPublished
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-zinc-700 text-zinc-300"
                        }`}
                      >
                        {v.isPublished ? "Published" : "Unpublished"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {formatViews(v.views)}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {formatTimeAgo(v.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg bg-white/10 p-2 text-zinc-200 hover:bg-white/20"
                          title="Edit video"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(v._id)}
                          className="rounded-lg bg-red-500/15 p-2 text-red-400 hover:bg-red-500/25"
                          title="Delete video"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#181818] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Edit Video</h3>
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-zinc-300">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0f0f0f] px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  New Thumbnail (optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditThumbnail(e.target.files?.[0] || null)}
                  className="text-xs text-zinc-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="rounded-full px-4 py-2 text-sm text-zinc-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
