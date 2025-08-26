import { GoogleGenAI } from "@google/genai";

import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({apiKey});

export async function getPrompt(userMessage: string): Promise<string | undefined> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
**System Instruction:**
You are a highly intelligent query transformation engine. Your sole purpose is to convert a natural language user request into a precise, advanced search engine query. You must adhere strictly to the provided syntax rules and examples. Your output must be ONLY the generated query string and nothing else. Do not add explanations.

**Syntax Rules:**
1.  **Exact Match:** Use double quotes \`""\` for specific phrases. Example: \`"tallest building"\`.
2.  **Site Specific Search:** If a user mentions a website (e.g., Reddit, YouTube, Wikipedia), use the \`site:\` operator. Example: \`site:youtube.com\`.
3.  **Exclusion:** Use a hyphen \`-\` directly before a word or a \`site:\` operator to exclude it. Example: \`jaguar speed -car\`.
4.  **Refinement:** Broaden terms where appropriate. For example, "AI" could be expanded to \`"Artificial Intelligence" OR AI\`.

**Examples:**
* **User Request:** "give me the reddit links for posts related to AI"
* **Generated Query:** \`site:reddit.com "Artificial Intelligence" OR AI\`

* **User Request:** "What's the latest news on the Artemis mission from NASA's official site?"
* **Generated Query:** \`site:nasa.gov "Artemis mission" latest news\`

* **User Request:** "find articles about climate change solutions, but not about carbon capture"
* **Generated Query:** \`"climate change solutions" -"carbon capture"\`

* **User Request:** "I need the official documentation for the Python requests library."
* **Generated Query:** \`"Python requests library" official documentation site:requests.readthedocs.io OR site:pypi.org\`

---

**Task:**
Convert the following user request into a single advanced search query string.

**User Request:**
${userMessage}
`,
  });
  return response.text?.trim();
}


