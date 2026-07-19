const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join, isAbsolute } = require('path');

module.exports = {
  output: {
    path: join(__dirname, 'dist'),
    clean: true,
    ...(process.env.NODE_ENV !== 'production' && {
      devtoolModuleFilenameTemplate: '[absolute-resource-path]',
    }),
  },
  // pnpm keeps app deps out of the root node_modules, so Nx's default
  // externals (webpack-node-externals on the root) miss them and webpack
  // bundles @nestjs/* — failing on optional transport deps (kafkajs, mqtt, …).
  // Externalize every bare import instead; Node resolves them at runtime from
  // this app's own node_modules (incl. @org/* workspace libs).
  externals: [
    ({ request }, callback) => {
      if (request && !request.startsWith('.') && !isAbsolute(request)) {
        return callback(null, `commonjs ${request}`);
      }
      callback();
    },
  ],
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: false,
      sourceMap: true,
      mergeExternals: true,
    }),
  ],
};
