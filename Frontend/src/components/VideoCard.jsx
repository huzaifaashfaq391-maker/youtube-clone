import { Link } from "react-router-dom";
import { formatDuration, formatTimeAgo, formatViews } from "../utils/formatters";

export default function VideoCard({ video, horizontal = false }) {
  const owner = video?.owner || {};
  const channelUsername = owner.username;

  if (horizontal) {
    return (
      <div className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-white/5">
        <Link
          to={`/watch/${video._id}`}
          className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-zinc-900"
        >
          <img
            src={video.thumbnail || "https://placehold.co/320x180/18181b/71717a?text=Video"}
            alt={video.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {video.duration !== undefined && (
            <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
              {formatDuration(video.duration)}
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={`/watch/${video._id}`}
            className="line-clamp-2 text-sm font-medium leading-snug text-white group-hover:text-zinc-200"
          >
            {video.title}
          </Link>
          {channelUsername ? (
            <Link
              to={`/c/${channelUsername}`}
              className="mt-1 block truncate text-xs text-zinc-400 hover:text-white"
            >
              {owner.fullName || owner.username}
            </Link>
          ) : (
            <p className="mt-1 truncate text-xs text-zinc-400">
              {owner.fullName || owner.username || "Creator"}
            </p>
          )}
          <p className="mt-0.5 text-xs text-zinc-400">
            {formatViews(video.views)} views • {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col">
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-900"
      >
        <img
          src={video.thumbnail || "https://placehold.co/640x360/18181b/71717a?text=Video"}
          alt={video.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {video.duration !== undefined && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      <div className="mt-3 flex gap-3">
        {channelUsername ? (
          <Link to={`/c/${channelUsername}`} className="shrink-0">
            <img
              src={owner.avatar || "https://placehold.co/36x36/27272a/fff?text=C"}
              alt={owner.username}
              className="h-9 w-9 rounded-full object-cover"
            />
          </Link>
        ) : (
          <img
            src={owner.avatar || "https://placehold.co/36x36/27272a/fff?text=C"}
            alt="Channel"
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        )}

        <div className="min-w-0 flex-1">
          <Link
            to={`/watch/${video._id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-white group-hover:text-zinc-200"
          >
            {video.title}
          </Link>

          {channelUsername ? (
            <Link
              to={`/c/${channelUsername}`}
              className="mt-1 block truncate text-xs text-zinc-400 hover:text-white"
            >
              {owner.fullName || owner.username}
            </Link>
          ) : (
            <p className="mt-1 truncate text-xs text-zinc-400">
              {owner.fullName || "Creator"}
            </p>
          )}

          <p className="text-xs text-zinc-400">
            {formatViews(video.views)} views • {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}
