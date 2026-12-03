
import { NextRequest, NextResponse } from "next/server";

import {
  getBotFileById,
  getBotFileCollection,
} from "@/lib/telegram/bot-database";

import { parseBotFileName } from "@/lib/telegram/file-parser";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const VIDEO_EXTENSIONS = [
  "mkv",
  "mp4",
  "avi",
  "mov",
  "m4v",
  "webm",
  "ts",
  "mpeg",
  "mpg",
  "wmv",
  "flv",
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

interface MediaVariant {
  id: string;
  quality: string | null;
  resolution: string | null;
  source: string | null;
  codec: string | null;
  audio: string | null;
  language: string | null;
  fileSize: number;
}

function sortQualities<T extends { quality: string | null }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const first = Number.parseInt(a.quality || "0", 10) || 0;
    const second = Number.parseInt(b.quality || "0", 10) || 0;

    return second - first;
  });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id || id.length > 200) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media ID.",
        },
        { status: 400 }
      );
    }

    const selectedFile = await getBotFileById(id);

    if (!selectedFile) {
      return NextResponse.json(
        {
          success: false,
          message: "Media not found.",
        },
        { status: 404 }
      );
    }

    const selected = parseBotFileName(
      selectedFile.file_name || ""
    );

    if (
      !selected.title ||
      selected.type === "unknown" ||
      selected.title.length < 2
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to identify this media title.",
        },
        { status: 422 }
      );
    }

    const flexibleTitle = escapeRegex(selected.title)
      .replace(/\s+/g, "[\\s._-]+");

    const collection = await getBotFileCollection();

    const videoFilter = {
      $or: [
        { file_type: { $regex: /^video$/i } },
        { mime_type: { $regex: /^video\//i } },
        {
          file_name: {
            $regex: `\\.(${VIDEO_EXTENSIONS.join("|")})$`,
            $options: "i",
          },
        },
      ],
    };

    // কোনো fixed 250-file limit রাখা হয়নি।
    // একই Title-এর সব matching video file সংগ্রহ করা হবে।
    const candidates = await collection
      .find({
        $and: [
          videoFilter,
          {
            file_name: {
              $regex: flexibleTitle,
              $options: "i",
            },
          },
        ],
      })
      .sort({ _id: -1 })
      .toArray();

    const selectedNormalized = normalizeTitle(selected.title);

    const matchingFiles = candidates
      .map((file) => {
        const parsed = parseBotFileName(
          file.file_name || ""
        );

        return {
          id: String(file._id),
          title: parsed.title,
          type: parsed.type,
          year: parsed.year,
          season: parsed.season,
          episode: parsed.episode,
          episodeTitle: parsed.episodeTitle,
          quality: parsed.quality,
          resolution: parsed.resolution,
          source: parsed.source,
          codec: parsed.codec,
          audio: parsed.audio,
          language: parsed.language,
          fileSize: Number(file.file_size) || 0,
        };
      })
      .filter((file) => {
        if (file.type !== selected.type) {
          return false;
        }

        if (
          normalizeTitle(file.title) !== selectedNormalized
        ) {
          return false;
        }

        if (
          selected.year &&
          file.year &&
          selected.year !== file.year
        ) {
          return false;
        }

        return true;
      });

    // MOVIE DETAILS
    if (selected.type === "movie") {
      const variants: MediaVariant[] = sortQualities(
        matchingFiles.map((file) => ({
          id: file.id,
          quality: file.quality,
          resolution: file.resolution,
          source: file.source,
          codec: file.codec,
          audio: file.audio,
          language: file.language,
          fileSize: file.fileSize,
        }))
      );

      return NextResponse.json({
        success: true,
        data: {
          id,
          title: selected.title,
          type: "movie",
          year: selected.year,
          variants,
        },
      });
    }

    // SERIES DETAILS
    const seasonMap = new Map<
      number,
      Map<
        number,
        {
          episodeNumber: number;
          title: string;
          variants: MediaVariant[];
        }
      >
    >();

    for (const file of matchingFiles) {
      if (
        file.season === null ||
        file.season === undefined ||
        file.episode === null ||
        file.episode === undefined
      ) {
        continue;
      }

      if (!seasonMap.has(file.season)) {
        seasonMap.set(file.season, new Map());
      }

      const episodes = seasonMap.get(file.season)!;

      if (!episodes.has(file.episode)) {
        episodes.set(file.episode, {
          episodeNumber: file.episode,
          title:
            file.episodeTitle ||
            `Episode ${file.episode}`,
          variants: [],
        });
      }

      const episode = episodes.get(file.episode)!;

      episode.variants.push({
        id: file.id,
        quality: file.quality,
        resolution: file.resolution,
        source: file.source,
        codec: file.codec,
        audio: file.audio,
        language: file.language,
        fileSize: file.fileSize,
      });
    }

    const seasons = Array.from(seasonMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([seasonNumber, episodes]) => ({
        seasonNumber,
        episodes: Array.from(episodes.values())
          .sort(
            (a, b) => a.episodeNumber - b.episodeNumber
          )
          .map((episode) => ({
            ...episode,
            variants: sortQualities(episode.variants),
          })),
      }));

    return NextResponse.json({
      success: true,
      data: {
        id,
        title: selected.title,
        type: "series",
        seasons,
      },
    });
  } catch (error) {
    console.error(
      "[ChitroBari] Media detail API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load media details.",
      },
      { status: 500 }
    );
  }
}
