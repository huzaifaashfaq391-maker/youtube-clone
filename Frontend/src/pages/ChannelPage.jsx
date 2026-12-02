import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  authApi,
  playlistApi,
  subscriptionApi,
  tweetApi,
  videoApi,
} from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import VideoCard from "../components/VideoCard";
import {
  extractList,
  formatTimeAgo,
  formatViews,
  getErrorMessage,
} from "../utils/formatters";

export default function ChannelPage() {
  const { username } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [tweets, setTweets] = useState([]);
  const [tab, setTab] = useState("videos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribersCount, setSubscribersCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    authApi
      .getChannelProfile(username)
      .then(async (res) => {
        if (!active) return;
        const profile = res.data?.data;
        setChannel(profile);
        setIsSubscribed(Boolean(profile?.isSubscribed));
        setSubscribersCount(Number(profile?.subscribersCount ?? 0));

        if (profile?._id) {
          const [vidRes, plRes, twRes] = await Promise.all([
            videoApi
              .getAllVideos({ userId: profile._id })
              .catch(() => ({ data: { data: [] } })),
            playlistApi
              .getUserPlaylists(profile._id)
              .catch(() => ({ data: { data: [] } })),
            tweetApi
              .getUserTweets(profile._id)
              .catch(() => ({ data: { data: [] } })),
          ]);
          if (!active) return;
          setVideos(extractList(vidRes.data?.data));
          setPlaylists(extractList(plRes.data?.data));
          setTweets(extractList(twRes.data?.data));
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            getErrorMessage(
              err,
              "Unable to load channel profile (sign in may be required by /users/c/:username)."
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username]);

  const handleToggleSubscribe = async () => {
    if (!channel?._id || !isAuthenticated) return;
    try {
      await subscriptionApi.toggleSubscription(channel._id);
      setIsSubscribed((prev) => {
        const next = !prev;
        setSubscribersCount((c) => Math.max(0, c + (next ? 1 : -1)));
        return next;
      });
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 w-full animate-pulse rounded-2xl bg-white/10" />
        <div className="h-20 w-1/2 animate-pulse rounded-xl bg-white/10" />
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <p className="text-base font-medium text-white">
          {error || "Channel not found."}
        </p>
        {!isAuthenticated && (
          <Link
            to="/login"
            className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white"
          >
            Sign in to view channel
          </Link>
        )}
      </div>
    );
  }

  const isOwnChannel = user?.username === channel.username;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="h-36 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-800 via-zinc-900 to-red-950 sm:h-52">
        {channel.coverImage && (
          <img
            src={channel.coverImage}
            alt="Channel cover"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {/* Profile header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-4">
          <img
            src={channel.avatar || "https://placehold.co/96x96/27272a/fff?text=C"}
            alt={channel.fullName}
            className="h-20 w-20 rounded-full object-cover ring-2 ring-white/15 sm:h-24 sm:w-24"
          />
          <div>
            <h1 className="text-2xl font-bold text-white">{channel.fullName}</h1>
            <p className="text-sm text-zinc-400">
              @{channel.username} • {formatViews(subscribersCount)} subscribers •{" "}
              {channel.channelsSubscribedToCount ?? 0} subscribed
            </p>
          </div>
        </div>

        {isOwnChannel ? (
          <div className="flex gap-2">
            <Link
              to="/dashboard"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
            >
              Manage Videos
            </Link>
            <Link
              to="/settings"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
            >
              Customize Channel
            </Link>
          </div>
        ) : (
          isAuthenticated && (
            <button
              type="button"
              onClick={handleToggleSubscribe}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                isSubscribed
                  ? "bg-white/15 text-white hover:bg-white/25"
                  : "bg-white text-black hover:bg-zinc-200"
              }`}
            >
              {isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          )
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-white/10 text-sm font-medium">
        {["videos", "playlists", "tweets"].map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`border-b-2 pb-3 capitalize transition ${
              tab === key
                ? "border-white text-white"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            {key === "tweets" ? "Community" : key}
          </button>
        ))}
      </div>

      {tab === "videos" &&
        (videos.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-400">
            No videos uploaded on this channel yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((v) => (
              <VideoCard key={v._id} video={v} />
            ))}
          </div>
        ))}

      {tab === "playlists" &&
        (playlists.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-400">
            No playlists yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {playlists.map((pl) => (
              <Link
                key={pl._id}
                to={`/playlists/${pl._id}`}
                className="rounded-xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
              >
                <h3 className="font-semibold text-white">{pl.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                  {pl.description}
                </p>
                <p className="mt-3 text-xs font-medium text-blue-400">
                  {pl.videos?.length || 0} videos
                </p>
              </Link>
            ))}
          </div>
        ))}

      {tab === "tweets" &&
        (tweets.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-400">
            No community posts yet.
          </p>
        ) : (
          <div className="max-w-2xl space-y-3">
            {tweets.map((tw) => (
              <div
                key={tw._id}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <p className="text-xs text-zinc-400">
                  {formatTimeAgo(tw.createdAt)}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm text-zinc-100">
                  {tw.content}
                </p>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
