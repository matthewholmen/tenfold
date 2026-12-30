#!/bin/bash
# A trial iPhone app for the simulator: the files in dev/ inside a small native app. Not the app for the store: that gets an Xcode project (notes/iphone.md).
#   tools/iphone-trial/build.sh                     builds T.app in a temporary folder and says where
#   tools/iphone-trial/build.sh <simulator's id>    also starts it there (xcrun simctl list devices booted)
set -e
here="$(cd "$(dirname "$0")" && pwd)"; out="${TMPDIR:-/tmp}/tenfold-trial"; app="$out/T.app"
rm -rf "$out"; mkdir -p "$app/www"; cp -R "$here/../../dev/." "$app/www/"
xcrun -sdk iphonesimulator swiftc -O -target arm64-apple-ios17.0-simulator "$here/main.swift" -o "$app/T"
cat > "$app/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>T</string><key>CFBundleIdentifier</key><string>local.trial.coins</string><key>CFBundleName</key><string>Trial</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.1</string><key>CFBundleVersion</key><string>1</string><key>UILaunchScreen</key><dict/><key>LSRequiresIPhoneOS</key><true/><key>MinimumOSVersion</key><string>17.0</string>
<key>UIDeviceFamily</key><array><integer>1</integer></array><key>UISupportedInterfaceOrientations</key><array><string>UIInterfaceOrientationPortrait</string></array></dict></plist>
P
codesign -s - --force "$app" 2>/dev/null; echo "$app"
if [ -n "$1" ]; then xcrun simctl install "$1" "$app"; xcrun simctl launch "$1" local.trial.coins; fi
