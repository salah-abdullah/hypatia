export {};

declare global {
  interface Window {
    ai?: {
      languageModel?: {
        create(options?: any): Promise<{
          prompt(text: string): Promise<string>;
        }>;
      };
      createTextSession?(): Promise<{
        prompt(text: string): Promise<string>;
      }>;
    };
  }
}
