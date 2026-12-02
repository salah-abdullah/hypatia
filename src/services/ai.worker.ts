// Web Worker entry: hosts the WebLLM engine off the main thread so model loading and
// token generation do not block rendering. The main thread talks to it through
// `CreateWebWorkerMLCEngine` (see `initLocalAiEngine` in ai.ts).
import { WebWorkerMLCEngineHandler } from '@mlc-ai/web-llm';

const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (msg: MessageEvent) => {
  handler.onmessage(msg);
};
