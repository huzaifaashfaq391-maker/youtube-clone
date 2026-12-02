import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";
import { subscriptionApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { extractList, getErrorMessage } from "../utils/formatters";

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) return;
    subscriptionApi
      .getSubscribedChannels(user._id)
      .then((res) => {
        const list = extractList(res.data?.data).map((item) =>
          item.channel ? item.channel : item
        );
        setChannels(list.filter(Boolean));
      })
      .catch((err) =>
        setError(getErrorMessage(err, "Failed to load subscriptions."))
      )
      .finally(() => setLoading(false));
  }, [user?._id]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-red-500" />
        <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/10" />
          ))}
        </div>
      ) : channels.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-zinc-400">
          You haven&apos;t subscribed to any channels yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((ch) => (
            <Link
              key={ch._id}
              to={ch.username ? `/c/${ch.username}` : "#"}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
            >
              <img
                src={ch.avatar || "https://placehold.co/56x56/27272a/fff?text=C"}
                alt={ch.username}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {ch.fullName || ch.username}
                </p>
                <p className="truncate text-xs text-zinc-400">@{ch.username}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
