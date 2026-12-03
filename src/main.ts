import PythonWorker from './python-worker?worker&inline';

export type Language = 'python';

export interface LangWorkerOptions {
  packages?: string[];
}

export class LangWorker {
  worker: Promise<Worker>;

  /**
   * Language worker wrapper
  **/
  constructor(type: Language, options: LangWorkerOptions = {}) {
    this.worker = new Promise((resolve, reject) => {
      let w: Worker | null = null;
      if (type === 'python') {
        w = new PythonWorker();
      }

      if (!w) {
        throw new Error(`Unable to create worker for ${type}`);
      }

      w.onmessage = (event: MessageEvent) => {
        if (event.data?.type === 'initialized') {
          resolve(w);
        } else if (event.data?.type === 'error') {
          reject(new Error(event.data.error));
        } else {
          console.error('Failed to initialize worker');
          reject(new Error('Failed to initialize worker'));
        }
      };

      w.onerror = (event: ErrorEvent) => {
        reject(new Error(event.message || 'Worker error'));
      };

      w.postMessage({
        type: 'init',
        packages: options.packages ?? []
      });
    });
  }

  async runCode(code: string): Promise<string | null> {
    const w = await this.worker;

    return new Promise<string | null>((resolve, reject) => {
      w.onmessage = (event: MessageEvent) => {
        if (event.data?.type === 'result') {
          resolve(event.data.result ?? null);
        } else if (event.data?.type === 'error') {
          reject(new Error(event.data.error));
        } else {
          reject(new Error('Unexpected worker response'));
        }
      };

      w.onerror = (event: ErrorEvent) => {
        reject(new Error(event.message || 'Worker execution error'));
      };

      w.postMessage({ type: 'run', code });
    });
  }
}
