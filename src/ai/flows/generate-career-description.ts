'use server';
/**
 * @fileOverview A GenAI tool to generate attractive and concise descriptions for university careers.
 *
 * - generateCareerDescription - A function that generates a career description based on key points.
 * - GenerateCareerDescriptionInput - The input type for the generateCareerDescription function.
 * - GenerateCareerDescriptionOutput - The return type for the generateCareerDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCareerDescriptionInputSchema = z.object({
  keyPoints: z
    .string()
    .describe(
      'Key points or features of the university career, provided as a concise text.'
    ),
});
export type GenerateCareerDescriptionInput = z.infer<
  typeof GenerateCareerDescriptionInputSchema
>;

const GenerateCareerDescriptionOutputSchema = z.object({
  description: z
    .string()
    .describe('An attractive and concise description for the career.'),
});
export type GenerateCareerDescriptionOutput = z.infer<
  typeof GenerateCareerDescriptionOutputSchema
>;

export async function generateCareerDescription(
  input: GenerateCareerDescriptionInput
): Promise<GenerateCareerDescriptionOutput> {
  return generateCareerDescriptionFlow(input);
}

const generateCareerDescriptionPrompt = ai.definePrompt({
  name: 'generateCareerDescriptionPrompt',
  input: {schema: GenerateCareerDescriptionInputSchema},
  output: {schema: GenerateCareerDescriptionOutputSchema},
  prompt: `You are a university marketing expert. Your task is to create an attractive and concise description for a university career based on the provided key points. The description should be engaging and highlight the career's appeal to prospective students.

Key Points:
{{{keyPoints}}}`,
});

const generateCareerDescriptionFlow = ai.defineFlow(
  {
    name: 'generateCareerDescriptionFlow',
    inputSchema: GenerateCareerDescriptionInputSchema,
    outputSchema: GenerateCareerDescriptionOutputSchema,
  },
  async (input) => {
    const {output} = await generateCareerDescriptionPrompt(input);
    return output!;
  }
);
