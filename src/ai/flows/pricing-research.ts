import { ai } from '@/ai/genkit';
import { z } from 'zod';

const PricingResearchInputSchema = z.object({
  brand: z.string(),
  model: z.string(),
  styleNumber: z.string().optional(),
  visualSearchQuery: z.string().optional(),
  size: z.string().optional(),
  condition: z.string(),
});

const PricingResearchOutputSchema = z.object({
  searchQueries: z.array(z.string()),
  suggestedPrice: z.number().optional(),
  demand: z.string().optional(),
  valueDrivers: z.array(z.string()).optional(),
  matchCount: z.number().optional(),
  priceExplanation: z.string().optional(),
});

export async function performPricingResearch(input: any) {
  return pricingResearchFlow(input);
}

const pricingResearchPrompt = ai.definePrompt({
  name: 'pricingResearchPrompt',
  input: { schema: z.object({ results: z.string() }) },
  output: { schema: PricingResearchOutputSchema },
  prompt: `You are an expert reseller. Based on these item titles found in market research, suggest a price.

  DATA: ${'{{results}}'}

  Provide a JSON response with suggestedPrice, demand, and a short priceExplanation.`,
});

const pricingResearchFlow = ai.defineFlow(
  { name: 'pricingResearchFlow', inputSchema: PricingResearchInputSchema, outputSchema: PricingResearchOutputSchema },
  async input => {
    // Since we are removing Google APIs, we use the Brand/Model info from Step 1
    const { output } = await pricingResearchPrompt({ results: input.brand + ' ' + input.model });
    return output!;
  }
);
