'use server';

import { generateStyledPoem, PoemStyle } from '@/ai/flows/select-poem-style';
import { z } from 'zod';

const ActionResponseSchema = z.union([
  z.object({ success: z.literal(true), poem: z.string() }),
  z.object({ success: z.literal(false), error: z.string() }),
]);

type ActionResponse = z.infer<typeof ActionResponseSchema>;

export async function generatePoemAction(
  photoDataUri: string,
  poemStyle: PoemStyle
): Promise<ActionResponse> {
  if (!photoDataUri) {
    return { success: false, error: 'Please upload an image first.' };
  }

  try {
    const result = await generateStyledPoem({ photoDataUri, poemStyle });
    if (result.poem) {
      return { success: true, poem: result.poem };
    } else {
      return { success: false, error: 'The AI could not generate a poem. Please try a different image or style.' };
    }
  } catch (e) {
    console.error(e);
    // This could be a network error, an API error, or something else.
    return { success: false, error: 'An unexpected error occurred while generating the poem. Please try again.' };
  }
}
