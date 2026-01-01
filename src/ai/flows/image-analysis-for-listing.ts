import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { performLensScrape } from '@/app/actions';

export async function analyzeImagesToGenerateItemDetails(input: any) {
  const { lensUrl } = input;
  
  if (!lensUrl) return { brand: 'Missing URL' };

  // Scrape the URL provided by the user
  const scrapeResult = await performLensScrape(lensUrl);
  const titles = scrapeResult.titles ? scrapeResult.titles.join(', ') : 'No data found';

  // Use Ollama to parse the titles into clean fields
  const response = await ai.generate({
    model: 'ollama/llama3.2:latest',
    prompt: `You are an inventory specialist. Based on these search results, extract the product details into JSON format.

    RESULTS: ${titles}

    JSON Keys: brand, model, styleNumber, style, color, gender.
    
    Return ONLY valid JSON.`,
    config: { temperature: 0.1, keep_alive: 0 }
  });

  const text = response.text.trim();
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1) {
    return JSON.parse(text.substring(firstBrace, lastBrace + 1));
  }
  
  return { brand: 'Not Found' };
}
