// Patch expo-modules-core to ignore registration errors on web
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args) => {
    // Suppress "Module implementation must be a class" errors
    if (args[0]?.message?.includes?.('Module implementation must be a class') ||
        (typeof args[0] === 'string' && args[0].includes('Module implementation must be a class'))) {
      return;
    }
    originalError.apply(console, args);
  };

  // Also suppress unhandled promise rejections for this error
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.message?.includes?.('Module implementation must be a class')) {
      event.preventDefault();
    }
  });
}

export {};
