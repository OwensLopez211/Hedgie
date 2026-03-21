const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Find the monorepo root
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

// Add shims for web platform
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Redirect expo-linear-gradient to our shim on web
  if (platform === 'web' && moduleName === 'expo-linear-gradient') {
    return {
      filePath: path.resolve(projectRoot, 'shims/expo-linear-gradient.js'),
      type: 'sourceFile',
    };
  }

  // Let Metro handle everything else
  return context.resolveRequest(context, moduleName, platform);
};

// Watch all files in the monorepo
config.watchFolders = [workspaceRoot];

// Let Metro know where to resolve packages
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
