# likes-sync

Daily sync of Twitter/X likes via [surf-cli](https://github.com/nicobailon/surf-cli) browser automation.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                LIKES-SYNC                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────────┐      ┌──────────────┐      ┌──────────────────────────┐  │
│   │   launchd    │─────▶│  likes-sync  │─────▶│  surf-cli + Chrome       │  │
│   │  (9:30 AM)   │      │    script    │      │  browser automation      │  │
│   └──────────────┘      └──────────────┘      └────────────┬─────────────┘  │
│                                                            │                │
│                                                            ▼                │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │                     x.com/{user}/likes                               │  │
│   │  ┌─────────────────────────────────────────────────────────────────┐ │  │
│   │  │  scraper.js (injected)                                          │ │  │
│   │  │  • Scrolls page, extracts tweet data                            │ │  │
│   │  │  • Stops at previous sync point (differential)                  │ │  │
│   │  │  • Triggers browser download                                    │ │  │
│   │  └─────────────────────────────────────────────────────────────────┘ │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
│                                │                                            │
│                                ▼                                            │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │  ~/data/agent-reflection/twitter/likes/                              │  │
│   │  ├── likes-2025-12-30.json  (1,657 tweets)                           │  │
│   │  ├── likes-2025-12-31.json  (12 tweets)                              │  │
│   │  └── ...                                                             │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Prerequisites

- macOS
- [surf-cli](https://github.com/nicobailon/surf-cli) installed and configured
- Chrome with surf extension loaded
- Logged into X/Twitter

## Installation

```bash
git clone https://github.com/nicobailon/likes-sync.git
cd likes-sync
./install.sh
```

Edit config:
```bash
vim ~/.config/likes-sync/config
```

## Usage

Manual run:
```bash
likes-sync
```

Enable daily sync (9:30 AM):
```bash
launchctl load ~/Library/LaunchAgents/com.user.likes-sync.plist
```

Disable:
```bash
launchctl unload ~/Library/LaunchAgents/com.user.likes-sync.plist
```

## Configuration

`~/.config/likes-sync/config`:

```bash
OUTPUT_DIR="$HOME/data/agent-reflection/twitter/likes"
LIKES_URL="https://x.com/nicopreme/likes"
MAX_LIKES=500
PAGE_LOAD_WAIT=5
SCROLL_INTERVAL=600
SCROLL_STEP=1500
MAX_UNCHANGED=12
```

## Output

```json
[
  {
    "authorName": "User Name",
    "handle": "username",
    "tweetText": "Tweet content...",
    "time": "2025-12-31T12:00:00.000Z",
    "postUrl": "https://x.com/username/status/123",
    "interaction": {
      "replies": 10,
      "reposts": 5,
      "likes": 100,
      "bookmarks": 2,
      "views": 1000
    }
  }
]
```

## Logs

```bash
cat ~/.config/likes-sync/sync.log
```
