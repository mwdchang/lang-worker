import { loadPyodide, version } from 'pyodide';

// See https://github.com/pyodide/pyodide/releases
const pyodidePromise = loadPyodide({
  indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full`
});

self.onmessage = async (event: MessageEvent) => {
  const { type, packages, code } = event.data ?? {};

  try {
    const pyodide = await pyodidePromise;

    if (type === 'init') {
      if (Array.isArray(packages) && packages.length > 0) {
        await pyodide.loadPackage(packages);
      }
      self.postMessage({ type: 'initialized' });
    } else if (type === 'run') {
      const result = pyodide.runPython(code);
      self.postMessage({
        type: 'result',
        result: result != null ? result.toString() : null
      });
    }
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : String(error)
    });
  }
};

export { };
