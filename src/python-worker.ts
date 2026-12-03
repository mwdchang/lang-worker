import { loadPyodide, version } from 'pyodide';

// See https://github.com/pyodide/pyodide/releases
const pyodidePromise = loadPyodide({
  indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full`
});

self.onmessage = async (event: MessageEvent) => {
  const { type, packages, code, params } = event.data ?? {};

  try {
    if (type === 'init') {
      self.postMessage({ type: 'status', status: 'loading-runtime' });
      const pyodide = await pyodidePromise;

      if (Array.isArray(packages) && packages.length > 0) {
        self.postMessage({ type: 'status', status: 'loading-packages' });
        await pyodide.loadPackage(packages);
      }

      self.postMessage({ type: 'initialized' });
    } else if (type === 'run') {
      const pyodide = await pyodidePromise;
      const globals = params ? pyodide.toPy(params) : undefined;
      try {
        const result = pyodide.runPython(code, globals ? { globals } : undefined);
        self.postMessage({
          type: 'result',
          result: result != null ? result.toString() : null
        });
      } finally {
        globals?.destroy();
      }
    }
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : String(error)
    });
  }
};

export { };
