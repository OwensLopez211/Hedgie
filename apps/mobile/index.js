// Web compatibility patches - must run before anything else
if (typeof window !== 'undefined') {
  // Patch NativeModulesProxy to prevent registration errors
  const originalDefineProperty = Object.defineProperty;
  Object.defineProperty = function(obj, prop, descriptor) {
    try {
      return originalDefineProperty.call(this, obj, prop, descriptor);
    } catch (e) {
      if (e.message?.includes('Module implementation must be a class')) {
        console.warn('Skipping native module registration:', prop);
        return obj;
      }
      throw e;
    }
  };

  // Suppress specific errors
  const originalError = console.error;
  console.error = (...args) => {
    const msg = args[0]?.message || args[0] || '';
    if (typeof msg === 'string' && msg.includes('Module implementation must be a class')) {
      return;
    }
    return originalError.apply(console, args);
  };

  // Handle uncaught errors
  window.onerror = (message, source, lineno, colno, error) => {
    if (error?.message?.includes('Module implementation must be a class')) {
      return true; // Prevent default error handling
    }
  };
}

// Import the actual entry point
import 'expo-router/entry';
