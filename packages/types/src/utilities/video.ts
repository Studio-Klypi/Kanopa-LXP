import { VideoProvider } from "../entities/program/sections/video.js";
import { Nullable } from "../objects/object.js";

export class VideoUtils {
  private static extractYouTubeVideoId(url: string): Nullable<string> {
    const patterns = [
      /youtu\.be\/([A-Za-z0-9_-]{11})/,
      /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
      /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
      /[?&]v=([A-Za-z0-9_-]{11})/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }
  private static extractVimeoVideoData(
    url: string,
  ): Nullable<{ id: string; hash: Nullable<string> }> {
    const idMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (!idMatch) return null;

    const hashMatch =
      url.match(new RegExp(`vimeo\\.com\\/${idMatch[1]}\\/([a-zA-Z0-9]+)`)) ??
      url.match(/[?&]h=([a-zA-Z0-9]+)/);

    return { id: idMatch[1], hash: hashMatch?.[1] ?? null };
  }
  private static buildYouTubeEmbedUrl(
    externalId: string,
    options?: { startSeconds?: number | null; endSeconds?: number | null },
  ): string {
    const url = new URL(`https://www.youtube.com/embed/${externalId}`);
    if (options?.startSeconds)
      url.searchParams.set("start", String(options.startSeconds));
    if (options?.endSeconds)
      url.searchParams.set("end", String(options.endSeconds));
    return url.toString();
  }
  private static buildVimeoEmbedUrl(
    externalId: string,
    externalHash?: string | null,
    options?: { startSeconds?: number | null },
  ): string {
    const url = new URL(`https://player.vimeo.com/video/${externalId}`);
    if (externalHash) url.searchParams.set("h", externalHash);
    if (options?.startSeconds) url.hash = `t=${options.startSeconds}s`;
    return url.toString();
  }

  static parseUrlFromProvider(
    provider: VideoProvider,
    url: string,
  ): { id: string; hash: Nullable<string> } {
    let id, hash;

    switch (provider) {
      case VideoProvider.YouTube: {
        const extractedId = VideoUtils.extractYouTubeVideoId(url);
        if (!extractedId)
          throw new Error("Unable to extract id. (invalid url)");
        id = extractedId;
        break;
      }
      case VideoProvider.Vimeo: {
        const extractedIds = VideoUtils.extractVimeoVideoData(url);
        if (!extractedIds)
          throw new Error("Unable to extract id. (invalid url)");
        id = extractedIds.id;
        hash = extractedIds.hash;
        break;
      }
      default: {
        throw new Error(`Unsupported provider. (${provider})`);
      }
    }

    return {
      id,
      hash: hash ?? null,
    };
  }

  static computeUrlToProvider(
    provider: VideoProvider,
    id: string,
    hash: Nullable<string>,
  ): string {
    switch (provider) {
      case VideoProvider.YouTube:
        return VideoUtils.buildYouTubeEmbedUrl(id);
      case VideoProvider.Vimeo:
        return VideoUtils.buildVimeoEmbedUrl(id, hash);
      default:
        throw new Error(`Unsupported provider. (${provider})`);
    }
  }
}
