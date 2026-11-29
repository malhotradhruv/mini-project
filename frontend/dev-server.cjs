const { createServer } = require('vite');

process.on('uncaughtException', (err) => {
  console.error('[dev-server] Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[dev-server] Unhandled Rejection:', reason);
});

process.on('exit', (code) => {
  console.log('[dev-server] Process exiting with code:', code);
});

(async () => {
  try {
    const server = await createServer({
      optimizeDeps: { force: true },
      server: { host: '127.0.0.1', port: 5173 },
    });
    await server.listen();
    server.printUrls();
    console.log('✓ Sentinel-AI Frontend Dev Server running on http://127.0.0.1:5173');

    // Keep Node event loop alive indefinitely
    const keepAlive = setInterval(() => {}, 30000);
    if (keepAlive.ref) keepAlive.ref();
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
