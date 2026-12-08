#!/usr/bin/env bash
set -euo pipefail

# 纯 macOS 原生工具链将 app/public/icon.svg 生成高清 app/build/icon.icns
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SVG_PATH="$ROOT_DIR/app/public/icon.svg"
BUILD_DIR="$ROOT_DIR/app/build"
ICONSET_DIR="$BUILD_DIR/icon.iconset"
TMP_PNG="$BUILD_DIR/icon_1024.png"

mkdir -p "$BUILD_DIR"
rm -rf "$ICONSET_DIR"
mkdir -p "$ICONSET_DIR"

if command -v rsvg-convert >/dev/null 2>&1; then
  rsvg-convert -w 1024 -h 1024 "$SVG_PATH" -o "$TMP_PNG"
elif command -v qlmanage >/dev/null 2>&1; then
  qlmanage -t -s 1024 -o "$BUILD_DIR" "$SVG_PATH" >/dev/null 2>&1
  mv "$BUILD_DIR/icon.svg.png" "$TMP_PNG"
else
  echo "需要 macOS qlmanage 或 rsvg-convert 以栅格化 SVG 图标" >&2
  exit 1
fi

for size in 16 32 128 256 512; do
  sips -z "$size" "$size" "$TMP_PNG" --out "$ICONSET_DIR/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z "$double" "$double" "$TMP_PNG" --out "$ICONSET_DIR/icon_${size}x${size}@2x.png" >/dev/null
done

iconutil -c icns "$ICONSET_DIR" -o "$BUILD_DIR/icon.icns"
rm -rf "$ICONSET_DIR" "$TMP_PNG"
echo "✅ 已生成 macOS 应用图标: $BUILD_DIR/icon.icns"
