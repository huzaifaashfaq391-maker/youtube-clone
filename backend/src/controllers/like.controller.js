import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleTargetLike = async (userId, field, targetId, Model, label) => {
    if (!isValidObjectId(targetId)) {
        throw new ApiError(400, `Invalid ${field}Id`);
    }

    const target = await Model.findById(targetId);
    if (!target) {
        throw new ApiError(404, `${label} not found`);
    }

    const filter = { [field]: targetId, likedBy: userId };
    const existingLike = await Like.findOne(filter);

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id);
        return { isLiked: false };
    }

    await Like.create(filter);
    return { isLiked: true };
};

const toggleVideoLike = asyncHandler(async (req, res) => {
    const result = await toggleTargetLike(
        req.user._id,
        "video",
        req.params.videoId,
        Video,
        "Video"
    );
    return res
        .status(200)
        .json(new ApiResponse(200, result, "Video like toggled successfully"));
});

const toggleCommentLike = asyncHandler(async (req, res) => {
    const result = await toggleTargetLike(
        req.user._id,
        "comment",
        req.params.commentId,
        Comment,
        "Comment"
    );
    return res
        .status(200)
        .json(new ApiResponse(200, result, "Comment like toggled successfully"));
});

const toggleTweetLike = asyncHandler(async (req, res) => {
    const result = await toggleTargetLike(
        req.user._id,
        "tweet",
        req.params.tweetId,
        Tweet,
        "Tweet"
    );
    return res
        .status(200)
        .json(new ApiResponse(200, result, "Tweet like toggled successfully"));
});

const getLikedVideos = asyncHandler(async (req, res) => {
    const likedVideos = await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(req.user._id),
                video: { $exists: true, $ne: null },
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [
                                {
                                    $project: {
                                        fullName: 1,
                                        username: 1,
                                        avatar: 1,
                                    },
                                },
                            ],
                        },
                    },
                    {
                        $addFields: {
                            owner: { $first: "$owner" },
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                video: { $first: "$video" },
            },
        },
        {
            $match: {
                video: { $ne: null },
            },
        },
        {
            $sort: { createdAt: -1 },
        },
    ]);

    return res
        .status(200)
        .json(
            new ApiResponse(200, likedVideos, "Liked videos fetched successfully")
        );
});

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos,
};
