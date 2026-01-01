
'use server';

import { exec } from 'child_process';
import { promisify } from 'util';
import {
  analyzeImagesToGenerateItemDetails,
  ImageAnalysisForListingInput,
  ImageAnalysisForListingOutput,
} from '@/ai/flows/image-analysis-for-listing';
import {
  performPricingResearch,
  PricingResearchInput,
  PricingResearchOutput,
} from '@/ai/flows/pricing-research';
import {
  performDraftGeneration,
  DraftGenerationInput,
  DraftGenerationOutput,
} from '@/ai/flows/draft-generation';

const execPromise = promisify(exec);

export async function performLensScrape(imageUrl: string) {
  try {
    const { stdout } = await execPromise(`python3 src/scripts/lens_scraper.py ${imageUrl}`);
    return JSON.parse(stdout);
  } catch (error) {
    console.error('Lens scrape failed:', error);
    return { success: false };
  }
}

export async function analyzeImagesAction(
  data: ImageAnalysisForListingInput
): Promise<ImageAnalysisForListingOutput> {
  try {
    const result = await analyzeImagesToGenerateItemDetails(data);
    return result;
  } catch (error) {
    console.error('Error in analyzeImagesAction:', error);
    throw error;
  }
}

export async function pricingResearchAction(
  data: PricingResearchInput
): Promise<PricingResearchOutput> {
  try {
    const result = await performPricingResearch(data);
    return result;
  } catch (error) {
    console.error('Error in pricingResearchAction:', error);
    throw error;
  }
}

export async function draftGenerationAction(
  data: DraftGenerationInput
): Promise<DraftGenerationOutput> {
  try {
    const result = await performDraftGeneration(data);
    return result;
  } catch (error) {
    console.error('Error in draftGenerationAction:', error);
    throw error;
  }
}
