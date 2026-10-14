export {};

declare global {
  interface Window {
    ai?: {
      languageModel?: {
        create(options?: Record<string, unknown>): Promise<{
          prompt(text: string): Promise<string>;
        }>;
      };
      createTextSession?(): Promise<{
        prompt(text: string): Promise<string>;
      }>;
    };
  }
}
