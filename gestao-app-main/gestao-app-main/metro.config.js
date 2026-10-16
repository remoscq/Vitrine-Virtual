const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    ...defaultConfig.resolver,
    resolverMainFields: ['react-native', 'browser', 'main'],
    // Pastas de build nativo (CMake/Gradle) mudam durante o `yarn android`; sem
    // watchman, o Metro tenta observá-las e cai com ENOENT na primeira build.
    blockList: [
      defaultConfig.resolver.blockList,
      /[/\\]android[/\\](.*[/\\])?(\.cxx|build|\.gradle)([/\\]|$)/,
    ],
  },
};

module.exports = mergeConfig(defaultConfig, config);
