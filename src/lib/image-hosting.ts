import { z } from 'zod';

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY; // Get your free key from https://api.imgbb.com/

const ImageUploadResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    title: z.string(),
    url_viewer: z.string(),
    url: z.string(),
    display_url: z.string(),
    size: z.number(),
    time: z.number(),
    expiration: z.number(),
    image: z.object({
      extension: z.string(),
      filename: z.string(),
      mime: z.string(),
      name: z.string(),
      url: z.string(),
    }),
    thumb: z.object({
      extension: z.string(),
      filename: z.string(),
      mime: z.string(),
      name: z.string(),
      url: z.string(),
    }),
    medium: z.object({
      extension: z.string(),
      filename: z.string(),
      mime: z.string(),
      name: z.string(),
      url: z.string(),
    }),
    delete_url: z.string(),
  }),
  success: z.boolean(),
  status: z.number(),
});

export async function uploadImageToHost(imageDataUri: string): Promise<string | null> {
  if (!IMGBB_API_KEY) {
    console.error('ImageBB API Key is missing. Cannot upload image.');
    return null;
  }

  // Extract base64 string from data URI
  const base64Data = imageDataUri.split(',')[1];
  if (!base64Data) {
    console.error('Invalid image data URI provided.');
    return null;
  }

  try {
    const formData = new FormData();
    formData.append('image', base64Data);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: 'POST',
      body: formData,
    });

    const jsonResponse = await response.json();
    const validatedResponse = ImageUploadResponseSchema.parse(jsonResponse);

    if (validatedResponse.success) {
      return validatedResponse.data.url;
    } else {
      console.error('ImageBB upload failed:', jsonResponse);
      return null;
    }
  } catch (error) {
    console.error('Error uploading image to host:', error);
    return null;
  }
}
