import mongoose from "mongoose";
import jwt from "jsonwebtoken";

/**
 * Extracts the authenticated user's ObjectId when a valid token is present,
 * returning null for anonymous visitors without throwing.
 */
export function getOptionalUserId(req) {
    if (req.user?._id) return req.user._id;
    const token =
        req.cookies?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return null;

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        return decoded?._id ? new mongoose.Types.ObjectId(decoded._id) : null;
    } catch {
        return null;
    }
}
