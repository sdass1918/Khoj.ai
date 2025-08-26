import { ai } from './aiInstance';


const groundingTool = {
  googleSearch: {},
};

const config = {
  tools: [groundingTool],
};
export async function getSearchResult(userPrompt: string): Promise<string | undefined> {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config,
    });
    // for await (const chunk of response.text ?? "The response is not found!") {
    //     response
    //     console.log(chunk);
    // }
    //return response.text ?? "The response is not found!";
    return addCitations(response);
}

function addCitations(response: any) {
    let text = response.text;
    const supports = response.candidates[0]?.groundingMetadata?.groundingSupports;
    const chunks = response.candidates[0]?.groundingMetadata?.groundingChunks;

    // Sort supports by end_index in descending order to avoid shifting issues when inserting.
    const sortedSupports = [...supports].sort(
        (a, b) => (b.segment?.endIndex ?? 0) - (a.segment?.endIndex ?? 0),
    );

    for (const support of sortedSupports) {
        const endIndex = support.segment?.endIndex;
        if (endIndex === undefined || !support.groundingChunkIndices?.length) {
        continue;
        }

        const citationLinks = support.groundingChunkIndices
        .map((i: number) => {
            const uri = chunks[i]?.web?.uri;
            if (uri) {
            return `[${i + 1}](${uri})`;
            }
            return null;
        })
        .filter(Boolean);

        if (citationLinks.length > 0) {
            const citationString = citationLinks.join(", ");
            text = text.slice(0, endIndex)  + text.slice(endIndex) + citationString;
        }
    }

    return text;
}