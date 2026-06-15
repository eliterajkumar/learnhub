import { ApiError } from "./ApiError";

/**
 * Extract the 11-char video id from supported YouTube URL forms:
 *   https://www.youtube.com/watch?v=VIDEO_ID
 *   https://youtu.be/VIDEO_ID
 *   https://www.youtube.com/embed/VIDEO_ID
 * Throws ApiError(400) when no id can be found.
 */
export const extractYoutubeId = (url: string): string => {
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/, // watch?v=
    /youtu\.be\/([a-zA-Z0-9_-]{11})/, // youtu.be/
    /\/embed\/([a-zA-Z0-9_-]{11})/, // /embed/
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  throw new ApiError(400, "Invalid YouTube URL");
};
