(function () {
  // --- DOM Elements ---
  const apiKeySection = document.getElementById("apiKeySection");
  const mainAppSection = document.getElementById("mainAppSection");
  const resultsSection = document.getElementById("resultsSection");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const saveApiButton = document.getElementById("saveApiButton");
  const fetchButton = document.getElementById("fetchButton");
  const changeApiButton = document.getElementById("changeApiButton");
  const playlistUrlInput = document.getElementById("playlistUrlInput");
  const statusArea = document.getElementById("statusArea");
  const resultsArea = document.getElementById("resultsArea");
  const copyButton = document.getElementById("copyButton");
  const downloadButton = document.getElementById("downloadButton");

  const API_KEY_STORAGE = "youtubeApiKey";
  const NOTION_REGEX = /(https?:\/\/[^\s\"<>]+notion\.so[^\s\"<>]+)/g;

  // --- 1. GAPI & App Initialization ---

  // Called when the Google API script is loaded
  function handleClientLoad() {
    gapi.load("client", checkStorage);
  }

  // Check if API key is already in localStorage
  function checkStorage() {
    const storedKey = localStorage.getItem(API_KEY_STORAGE);
    if (storedKey) {
      initGapiClient(storedKey);
      apiKeySection.style.display = "none";
      mainAppSection.style.display = "block";
    } else {
      apiKeySection.style.display = "block";
      mainAppSection.style.display = "none";
    }
  }

  // Initialize the Google API client with the key
  async function initGapiClient(key) {
    try {
      await gapi.client.init({
        apiKey: key,
        discoveryDocs: [
          "https://www.googleapis.com/discovery/v1/apis/youtube/v3/rest",
        ],
      });
      statusArea.textContent = "API client initialized. Ready to fetch.";
      fetchButton.disabled = false;
    } catch (error) {
      statusArea.textContent =
        "Error: Failed to initialize API client. Is the key valid?";
      console.error("GAPI Init Error:", error);
      localStorage.removeItem(API_KEY_STORAGE); // Clear bad key
      checkStorage(); // Show API form again
    }
  }

  // --- 2. Event Listeners ---

  // Save API Key button
  saveApiButton.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    if (key) {
      localStorage.setItem(API_KEY_STORAGE, key);
      checkStorage(); // Re-run init
    } else {
      alert("Please enter an API key.");
    }
  });

  // Change API Key button
  changeApiButton.addEventListener("click", () => {
    if (confirm("Are you sure you want to change your API key?")) {
      localStorage.removeItem(API_KEY_STORAGE);
      resultsSection.style.display = "none";
      statusArea.textContent = "";
      playlistUrlInput.value = "";
      fetchButton.disabled = true;
      checkStorage();
    }
  });

  // Fetch Links button
  fetchButton.addEventListener("click", handleFetch);

  // Copy button
  copyButton.addEventListener("click", () => {
    resultsArea.select();
    navigator.clipboard
      .writeText(resultsArea.value)
      .then(() => (statusArea.textContent = "Copied to clipboard!"))
      .catch((err) => (statusArea.textContent = "Failed to copy."));
  });

  // Download button
  downloadButton.addEventListener("click", () => {
    const text = resultsArea.value;
    if (!text) return;

    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "notion_links.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  });

  // --- 3. Core Logic ---

  // Main function when "Fetch" is clicked
  async function handleFetch() {
    const url = playlistUrlInput.value;
    const playlistId = getPlaylistIdFromUrl(url);

    if (!playlistId) {
      statusArea.textContent = "Error: Invalid YouTube playlist URL.";
      return;
    }

    // Reset UI
    fetchButton.disabled = true;
    statusArea.textContent = "Fetching videos...";
    resultsSection.style.display = "none";
    resultsArea.value = "";

    try {
      const allDescriptions = await fetchAllPlaylistDescriptions(playlistId);
      const notionLinks = parseLinks(allDescriptions);

      if (notionLinks.size > 0) {
        resultsArea.value = Array.from(notionLinks).join("\n");
        statusArea.textContent = `Success! Found ${notionLinks.size} unique Notion links.`;
        resultsSection.style.display = "block";
      } else {
        statusArea.textContent =
          "Scan complete. No Notion links found in this playlist.";
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      statusArea.textContent = `Error: ${
        error.result ? error.result.error.message : error.message
      }`;
    } finally {
      fetchButton.disabled = false;
    }
  }

  // Extracts Playlist ID from various URL formats
  function getPlaylistIdFromUrl(url) {
    if (!url.startsWith("http")) {
      url = "https://" + url;
    }
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.searchParams.get("list");
    } catch (e) {
      return null;
    }
  }

  // Loops through all pages of a playlist
  async function fetchAllPlaylistDescriptions(playlistId) {
    let allDescriptions = [];
    let nextPageToken = null;
    let page = 1;

    do {
      statusArea.textContent = `Fetching page ${page}...`;
      const response = await gapi.client.youtube.playlistItems.list({
        part: "snippet",
        playlistId: playlistId,
        maxResults: 50,
        pageToken: nextPageToken || undefined,
      });

      const result = response.result;

      result.items.forEach((item) => {
        if (item.snippet && item.snippet.description) {
          allDescriptions.push(item.snippet.description);
        }
      });

      nextPageToken = result.nextPageToken;
      page++;
    } while (nextPageToken);

    return allDescriptions;
  }

  // Scans descriptions for Notion links
  function parseLinks(descriptions) {
    const foundLinks = new Set();
    descriptions.forEach((desc) => {
      const matches = desc.match(NOTION_REGEX);
      if (matches) {
        matches.forEach((link) => foundLinks.add(link));
      }
    });
    return foundLinks;
  }

  // Expose handleClientLoad globally (gapi onload calls it)
  window.handleClientLoad = handleClientLoad;
})();
