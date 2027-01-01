// Use Sentry’s Metro config wrapper (includes debug‑ID injection for sourcemaps)
const { getSentryExpoConfig } = require("@sentry/react-native/metro");
const withStorybook = require("@storybook/react-native/metro/withStorybook");

const STORYBOOK_ENABLED = process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true";

// Initialize Metro config via Sentry helper instead of Expo default
const config = getSentryExpoConfig(__dirname);

// -----------------------------------------------------------------------------
// Firebase: allow “.cjs” files so its sub-packages are bundled correctly.
// -----------------------------------------------------------------------------
config.resolver.sourceExts = config.resolver.sourceExts || [];
if (!config.resolver.sourceExts.includes("cjs")) {
  config.resolver.sourceExts.push("cjs");
}

// RN 0.88 以降は package.json の exports 経由でしか解決できないモジュール
// （react-native/setup-env など）があるため有効にする。
config.resolver.unstable_enablePackageExports = true;

// Firebase v9 は exports 解決だと @firebase/app が二重に読み込まれるため従来の解決に固定
const upstreamResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isFirebase =
    /^@?firebase(\/|$)/.test(moduleName) ||
    /node_modules\/@?firebase\//.test(context.originModulePath);
  const ctx = isFirebase
    ? { ...context, unstable_enablePackageExports: false }
    : context;
  return (upstreamResolveRequest ?? context.resolveRequest)(
    ctx,
    moduleName,
    platform,
  );
};

// -----------------------------------------------------------------------------
// That’s it – export the tweaked config.
// -----------------------------------------------------------------------------
// Storybook をバンドルに含めるか切り離すかをここで制御
module.exports = withStorybook(config, {
  enabled: STORYBOOK_ENABLED,
  onDisabledRemoveStorybook: !STORYBOOK_ENABLED,
});
