export function formatDuration(seconds) {
  if (seconds === undefined || seconds === null || Number.isNaN(Number(seconds))) {
    return "0:00";
  }
  const total = Math.max(0, Math.floor(Number(seconds)));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatViews(count) {
  const num = Number(count) || 0;
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${num}`;
}

export function formatTimeAgo(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";

  const intervals = [
    { label: "year", seconds: 31536000 },
    { label: "month", seconds: 2592000 },
    { label: "week", seconds: 604800 },
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 },
  ];

  for (const interval of intervals) {
    const value = Math.floor(seconds / interval.seconds);
    if (value >= 1) {
      return `${value} ${interval.label}${value > 1 ? "s" : ""} ago`;
    }
  }
  return "Just now";
}

/**
 * Normalizes backend responses whether the controller returns a plain array
 * or a mongoose-aggregate-paginate-v2 object (`{ docs: [...] }`).
 */
export function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.docs)) return data.docs;
  if (Array.isArray(data.videos)) return data.videos;
  if (Array.isArray(data.comments)) return data.comments;
  if (Array.isArray(data.tweets)) return data.tweets;
  if (Array.isArray(data.playlists)) return data.playlists;
  return [];
}

export function getErrorMessage(error, fallback = "Something went wrong") {
  if (!error) return fallback;
  if (error.response?.data?.message) return error.response.data.message;
  if (typeof error.response?.data === "string") {
    // Express default HTML error pages when no JSON error middleware is configured
    const match = error.response.data.match(/Error:\s*([^<\n]+)/);
    if (match?.[1]) return match[1].trim();
  }
  if (error.message) return error.message;
  return fallback;
}
