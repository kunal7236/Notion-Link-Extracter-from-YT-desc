# Notion Link Extractor (YouTube)

A small client-side tool that scans the video descriptions of a YouTube playlist and extracts Notion links found in those descriptions. The app uses the YouTube Data API v3 and runs entirely in the browser — no server required.

## Features

- Fetch all videos from a YouTube playlist (handles pagination).
- Parse video descriptions and extract unique Notion links.
- View results in a textarea, copy to clipboard, or download as a .txt file.
- Stores your YouTube API key locally in the browser (localStorage) so you don't have to re-enter it.

## How it works (high level)

1. You provide a YouTube Data API key and a playlist URL.
2. The app calls the YouTube Data API to list playlist items (50 items per page) and collects each video's description.
3. It scans descriptions with a regex to find Notion links and shows unique results.

## Usage

1. Open `index.html` in your browser (or serve the folder from a static server).
2. Enter your YouTube API key in the form and click **Save Key**.
3. Paste a playlist URL (example: `https://www.youtube.com/playlist?list=PL...`) and click **Fetch Links**.
4. If links are found they will appear in the results area. Use **Copy to Clipboard** or **Download as .txt** as needed.

## Getting a YouTube API Key

The YouTube Data API requires an API key. Follow these steps in the Google Cloud Console:

1. Create a Google Cloud project.
   - Go to the Google Cloud Console: [https://console.cloud.google.com/?authuser=1](https://console.cloud.google.com/?authuser=1)
   - Click the project drop-down menu and select **New Project**.
   - Give the project a name and click **Create**.

2. Enable the YouTube Data API v3 for your project.
   - Search for **YouTube Data API v3** and click **Enable**.

3. Create an API key.
   - Go to **Credentials** -> **+ Create Credentials** -> **API key**.
   - Copy the generated key and paste it into the app when prompted.

### 🚨 Important: Secure Your Key

Treat your API key like a password. Do not share it publicly or commit it to a repository. If someone else obtains your key they can use your quota or incur costs.

Best practice is to restrict the key:

- Under **Application restrictions** choose the appropriate restriction (e.g., HTTP referrers for hosted sites).
- Under **API restrictions** restrict usage to **YouTube Data API v3**.

Note: If you run the app locally from `file://` URLs, you cannot apply HTTP referrer restrictions. In that case, be extra careful with the key.

## File structure

- `index.html` — main UI and markup.
- `script.js` — application logic (handles GAPI init, fetching playlist items, parsing links, and UI interactions).
- `style.css` — basic styling.

## Development / Running locally

You can simply open `index.html` in your browser. 

## Troubleshooting

- If the app says the API client failed to initialize, confirm the API key is correct and that the YouTube Data API v3 is enabled for your project.
- If no links are found, try a playlist known to have Notion links in descriptions or inspect the console for API errors and quota messages.

## Contributing

Fixes and improvements are welcome. 

## License

This project is provided as-is. No license specified — add one if you intend to publish or share widely.

---

_Existing API key setup instructions and security guidance were preserved and reorganized into the "Getting a YouTube API Key" and "Important: Secure Your Key" sections._