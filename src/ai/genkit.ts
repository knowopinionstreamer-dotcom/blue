import { genkit } from 'genkit';
import { ollama } from 'genkitx-ollama';

export const ai = genkit({
  plugins: [
    ollama({
      serverAddress: process.env.OLLAMA_HOST || 'http://host.docker.internal:11434',
    }),
  ],
  model: process.env.OLLAMA_MODEL || 'ollama/llama3.2',
});
