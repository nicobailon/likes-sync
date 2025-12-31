#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/likes-sync"
BIN_DIR="$HOME/.local/bin"
LAUNCHD_DIR="$HOME/Library/LaunchAgents"

echo "Installing likes-sync..."

mkdir -p "$CONFIG_DIR" "$BIN_DIR" "$LAUNCHD_DIR"

cp "$SCRIPT_DIR/scraper.js" "$CONFIG_DIR/"

if [[ ! -f "$CONFIG_DIR/config" ]]; then
  cp "$SCRIPT_DIR/config.example" "$CONFIG_DIR/config"
  echo "Created config at $CONFIG_DIR/config - edit as needed"
else
  echo "Config exists at $CONFIG_DIR/config - skipping"
fi

cp "$SCRIPT_DIR/likes-sync" "$BIN_DIR/"
chmod +x "$BIN_DIR/likes-sync"

cp "$SCRIPT_DIR/com.user.likes-sync.plist" "$LAUNCHD_DIR/"

if ! echo "$PATH" | grep -q "$BIN_DIR"; then
  echo ""
  echo "Add to your shell profile:"
  echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
fi

echo ""
echo "Installation complete!"
echo ""
echo "Files installed:"
echo "  $BIN_DIR/likes-sync"
echo "  $CONFIG_DIR/config"
echo "  $CONFIG_DIR/scraper.js"
echo "  $LAUNCHD_DIR/com.user.likes-sync.plist"
echo ""
echo "To enable daily sync:"
echo "  launchctl load ~/Library/LaunchAgents/com.user.likes-sync.plist"
echo ""
echo "To run manually:"
echo "  likes-sync"
echo ""
echo "To disable:"
echo "  launchctl unload ~/Library/LaunchAgents/com.user.likes-sync.plist"
