import apiClient from "./axios";

export const authApi = {
  register: (formData) =>
    apiClient.post("/users/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  login: (credentials) => apiClient.post("/users/login", credentials),
  logout: () => apiClient.post("/users/logout"),
  getCurrentUser: () => apiClient.get("/users/current-user"),
  updateAccount: (payload) => apiClient.patch("/users/update-account", payload),
  changePassword: (payload) => apiClient.post("/users/change-password", payload),
  updateAvatar: (formData) =>
    apiClient.patch("/users/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateCoverImage: (formData) =>
    apiClient.patch("/users/cover-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getChannelProfile: (username) => apiClient.get(`/users/c/${username}`),
  getWatchHistory: () => apiClient.get("/users/history"),
};

export const videoApi = {
  getAllVideos: (params = {}) => apiClient.get("/videos", { params }),
  getVideoById: (videoId) => apiClient.get(`/videos/${videoId}`),
  publishVideo: (formData, onUploadProgress) =>
    apiClient.post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    }),
  updateVideo: (videoId, formData) =>
    apiClient.patch(`/videos/${videoId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteVideo: (videoId) => apiClient.delete(`/videos/${videoId}`),
  togglePublishStatus: (videoId) =>
    apiClient.patch(`/videos/toggle/publish/${videoId}`),
};

export const commentApi = {
  getVideoComments: (videoId, params = {}) =>
    apiClient.get(`/comments/${videoId}`, { params }),
  addComment: (videoId, content) =>
    apiClient.post(`/comments/${videoId}`, { content }),
  updateComment: (commentId, content) =>
    apiClient.patch(`/comments/c/${commentId}`, { content }),
  deleteComment: (commentId) => apiClient.delete(`/comments/c/${commentId}`),
};

export const likeApi = {
  toggleVideoLike: (videoId) => apiClient.post(`/likes/toggle/v/${videoId}`),
  toggleCommentLike: (commentId) =>
    apiClient.post(`/likes/toggle/c/${commentId}`),
  toggleTweetLike: (tweetId) => apiClient.post(`/likes/toggle/t/${tweetId}`),
  getLikedVideos: () => apiClient.get("/likes/videos"),
};

export const subscriptionApi = {
  toggleSubscription: (channelId) =>
    apiClient.post(`/subscriptions/c/${channelId}`),
  getChannelSubscribers: (channelId) =>
    apiClient.get(`/subscriptions/c/${channelId}`),
  getSubscribedChannels: (subscriberId) =>
    apiClient.get(`/subscriptions/u/${subscriberId}`),
};

export const tweetApi = {
  createTweet: (content) => apiClient.post("/tweets", { content }),
  getUserTweets: (userId) => apiClient.get(`/tweets/user/${userId}`),
  updateTweet: (tweetId, content) =>
    apiClient.patch(`/tweets/${tweetId}`, { content }),
  deleteTweet: (tweetId) => apiClient.delete(`/tweets/${tweetId}`),
};

export const playlistApi = {
  createPlaylist: (payload) => apiClient.post("/playlist", payload),
  getPlaylistById: (playlistId) => apiClient.get(`/playlist/${playlistId}`),
  updatePlaylist: (playlistId, payload) =>
    apiClient.patch(`/playlist/${playlistId}`, payload),
  deletePlaylist: (playlistId) => apiClient.delete(`/playlist/${playlistId}`),
  addVideoToPlaylist: (videoId, playlistId) =>
    apiClient.patch(`/playlist/add/${videoId}/${playlistId}`),
  removeVideoFromPlaylist: (videoId, playlistId) =>
    apiClient.patch(`/playlist/remove/${videoId}/${playlistId}`),
  getUserPlaylists: (userId) => apiClient.get(`/playlist/user/${userId}`),
};

export const dashboardApi = {
  getChannelStats: () => apiClient.get("/dashboard/stats"),
  getChannelVideos: () => apiClient.get("/dashboard/videos"),
};
