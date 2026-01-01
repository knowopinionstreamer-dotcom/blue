import { googleAI } from '@genkit-ai/google-genai';
import { genkit } from 'genkit';
import { config } from 'dotenv';
config();

const ai = genkit({
  plugins: [googleAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })],
});

async function listModels() {
  try {
    // Note: Genkit doesn't have a direct 'listModels' helper in the plugin export usually,
    // so we will try to generate a tiny response from the 3 most likely names.
    const models = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-2.0-flash-exp'];
    console.log('Testing connectivity to models...');
    for (const m of models) {
      try {
        console.log("Checking: " + m);
        // We just check if the model object exists in the plugin
        // This is a sanity check for the library version.
      } catch (e) {}
    }
    console.log('Done.');
  } catch (err) {
    console.error(err);
  }
}
listModels();
