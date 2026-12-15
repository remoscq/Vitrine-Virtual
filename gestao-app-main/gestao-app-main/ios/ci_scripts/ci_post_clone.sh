#!/bin/bash
# Xcode Cloud: runs after the repo is cloned, before xcodebuild.
# Installs Node and CocoaPods, the JS dependencies and the pods.
set -euo pipefail

# ci_scripts sits next to AppUneb.xcworkspace: ios/ is one level up, the RN app two
IOS_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APP_DIR="$(cd "$IOS_DIR/.." && pwd)"

export HOMEBREW_NO_AUTO_UPDATE=1
export HOMEBREW_NO_INSTALL_CLEANUP=1
export HOMEBREW_NO_ENV_HINTS=1

# Node: the major version comes from .node-version (engines: >=22 <26)
NODE_MAJOR="$(tr -d 'v[:space:]' < "$APP_DIR/.node-version" | cut -d. -f1)"
echo "Installing node@$NODE_MAJOR and CocoaPods with Homebrew"
brew install "node@$NODE_MAJOR" cocoapods

# node@NN is keg-only, so it isn't on PATH by itself
NODE_PREFIX="$(brew --prefix "node@$NODE_MAJOR")"
export PATH="$NODE_PREFIX/bin:$PATH"
echo "node $(node --version), pod $(pod --version)"

# The build phases (Bundle React Native code, the Podfile) need node, and Xcode's
# PATH doesn't include Homebrew. with-environment.sh sources .xcode.env.local after
# .xcode.env, and .xcode.env.local is gitignored.
echo "export NODE_BINARY=\"$NODE_PREFIX/bin/node\"" > "$IOS_DIR/.xcode.env.local"

cd "$APP_DIR"

# Yarn classic, the version pinned in package.json's packageManager
YARN_VERSION="$(node -p "require('./package.json').packageManager.split('@')[1]")"
npm install --global "yarn@$YARN_VERSION"

# react-native-dotenv reads .env (gitignored). Create it from the workflow's
# environment variables. A Release build uses API_URL_PROD.
if [ ! -f .env ]; then
  {
    echo "API_URL_DEV=${API_URL_DEV:-}"
    echo "API_URL_PROD=${API_URL_PROD:-}"
  } > .env
  if [ -z "${API_URL_PROD:-}" ]; then
    echo "warning: API_URL_PROD is not set in the Xcode Cloud workflow; the app will build without an API URL"
  fi
fi

# postinstall runs patch-package (patches/)
yarn install --frozen-lockfile --non-interactive

cd "$IOS_DIR"
pod install
