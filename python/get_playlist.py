
import json
import yt_dlp

PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLpIDWDekRklh8WL_cyF-EQkuoIQ60wMZ-"

options = {
    "extract_flat": True,
    "quiet": True,
    "ignoreerrors": True,
}

with yt_dlp.YoutubeDL(options) as ydl:
    info = ydl.extract_info(PLAYLIST_URL, download=False)

videos = []

for index, video in enumerate(info.get("entries", []), start=1):
    if not video:
        continue

    videos.append({
        "number": index,
        "title": video.get("title"),
        "video_id": video.get("id"),
        "url": video.get("url") or (
            f"https://www.youtube.com/watch?v={video.get('id')}"
        ),
        "duration": video.get("duration"),
    })

with open("playlist.json", "w", encoding="utf-8") as file:
    json.dump(videos, file, ensure_ascii=False, indent=4)

print(f"Exported {len(videos)} videos to playlist.json")
