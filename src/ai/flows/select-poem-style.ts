'use server';

/**
 * @fileOverview A flow for selecting a poem style and generating a poem based on an image.
 *
 * - generateStyledPoem - A function that handles the poem generation process with style selection.
 * - GenerateStyledPoemInput - The input type for the generateStyledPoem function.
 * - GenerateStyledPoemOutput - The return type for the generateStyledPoem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PoemStyleSchema = z.enum(['haiku', 'sonnet', 'free verse']);
export type PoemStyle = z.infer<typeof PoemStyleSchema>;

const GenerateStyledPoemInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to inspire the poem, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'  
    ),
  poemStyle: PoemStyleSchema.describe('The style of poem to generate (haiku, sonnet, free verse).'),
});
export type GenerateStyledPoemInput = z.infer<typeof GenerateStyledPoemInputSchema>;

const GenerateStyledPoemOutputSchema = z.object({
  poem: z.string().describe('The generated poem.'),
});
export type GenerateStyledPoemOutput = z.infer<typeof GenerateStyledPoemOutputSchema>;

export async function generateStyledPoem(input: GenerateStyledPoemInput): Promise<GenerateStyledPoemOutput> {
  return generateStyledPoemFlow(input);
}

const poemStylePrompt = ai.definePrompt({
  name: 'poemStylePrompt',
  input: {schema: GenerateStyledPoemInputSchema},
  output: {schema: GenerateStyledPoemOutputSchema},
  prompt: `You are a creative AI, skilled in writing poems in various styles.

  Based on the image ({{media url=photoDataUri}}), write a poem in the style of a {{poemStyle}}.
  Make it evocative and beautiful.
  Adhere to the specific structure and rules of the chosen style.

  If the style is haiku, it must have 3 lines with 5, 7, and 5 syllables respectively.
  If the style is sonnet, it must have 14 lines, typically in iambic pentameter, with a defined rhyme scheme.
  If the style is free verse, there are no specific rules, but it should still be poetic and capture the essence of the image.
  `,
});

const generateStyledPoemFlow = ai.defineFlow(
  {
    name: 'generateStyledPoemFlow',
    inputSchema: GenerateStyledPoemInputSchema,
    outputSchema: GenerateStyledPoemOutputSchema,
  },
  async input => {
    const {output} = await poemStylePrompt(input);
    return output!;
  }
);
