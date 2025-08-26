import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.AIML_API_KEY;
const API_URL = process.env.API_URL;

interface AimilChatCompletionResponse {
  id: string;
}

interface LinksResponse {
  [key: string]: any;
}

export async function getLinks(systemPrompt: string | undefined) {
    try {
        const chatResponse = await axios.post<AimilChatCompletionResponse>(
            `${API_URL}/v1/chat/completions`,
            {
                model: "bagoodex/bagoodex-search-v1",
                messages: [{ role: "user", content: systemPrompt }],
            },
            {
                headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
                }
            }
        );

        const genId = chatResponse.data.id;
        if (!genId) {
            console.error("Error: Could not retrieve an ID from AIML chat completion.");
            return null;
        }
        console.log(`   -> Generated ID: ${genId}`);
        const linksResponse = await axios.get<LinksResponse>(`${API_URL}/v1/bagoodex/links`, {
            headers: { 'Authorization': `Bearer ${API_KEY}` },
            params: { 'followup_id': genId }
        });
        
        console.log("   -> Successfully fetched links.");
        return linksResponse.data;
    } catch (error) {
        console.error(error);
        return null;
    }
}