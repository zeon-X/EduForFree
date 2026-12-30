# YouTube Playlist Export

`get_playlist.py` downloads playlist metadata with `yt-dlp` and exports it to
`playlist.json`.

## Requirements

- Python 3
- Internet access

## Run

From the repository root:

```bash
cd python
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade yt-dlp
python get_playlist.py
```

The script reads the playlist configured in `get_playlist.py` and creates or
updates `python/playlist.json`.

When finished, leave the virtual environment with:

```bash
deactivate
```

On Windows PowerShell, activate the virtual environment and run the script
with:

```powershell
cd python
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade yt-dlp
python get_playlist.py
deactivate
```

## Output

`playlist.json` contains an array of playlist entries. Each entry includes:

- `number` - position in the playlist
- `title` - video title
- `video_id` - YouTube video ID
- `url` - video URL
- `duration` - video duration in seconds, when available
