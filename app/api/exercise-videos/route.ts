import { additionalExercises } from "@/lib/exercises";

export const dynamic = "force-dynamic";

type YouTubeSearchResponse = {
  items?: {
    id?: { videoId?: string };
    snippet?: { title?: string; channelTitle?: string; description?: string };
  }[];
};

export async function GET(request: Request) {
  const exerciseName = new URL(request.url).searchParams.get("exercise")?.trim();
  if (!exerciseName || !additionalExercises.some((exercise) => exercise.name === exerciseName)) {
    return Response.json({ error: "Choose an exercise from the library.", videos: [] }, { status: 400 });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "YouTube demos are not configured yet.", videos: [] }, { status: 503 });
  }

  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("type", "video");
  searchUrl.searchParams.set("q", `${exerciseName} exercise tutorial proper form`);
  searchUrl.searchParams.set("videoEmbeddable", "true");
  searchUrl.searchParams.set("videoSyndicated", "true");
  searchUrl.searchParams.set("safeSearch", "moderate");
  searchUrl.searchParams.set("relevanceLanguage", "en");
  searchUrl.searchParams.set("regionCode", "US");
  searchUrl.searchParams.set("maxResults", "5");
  searchUrl.searchParams.set("key", apiKey);

  try {
    const response = await fetch(searchUrl, { next: { revalidate: 86400 } });
    if (!response.ok) {
      return Response.json({ error: "YouTube could not find a demo right now.", videos: [] }, { status: 502 });
    }

    const result = await response.json() as YouTubeSearchResponse;
    const videos = (result.items ?? []).flatMap((item) => {
      const id = item.id?.videoId;
      if (!id || !/^[\w-]{11}$/.test(id)) return [];
      return [{
        id,
        title: item.snippet?.title ?? exerciseName,
        channel: item.snippet?.channelTitle ?? "YouTube",
        description: item.snippet?.description ?? "",
      }];
    });

    return Response.json({ videos });
  } catch {
    return Response.json({ error: "YouTube could not find a demo right now.", videos: [] }, { status: 502 });
  }
}