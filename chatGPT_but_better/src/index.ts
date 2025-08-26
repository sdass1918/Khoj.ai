import express from 'express';
import { randomUUID } from 'crypto';
import { getPrompt } from './getPrompt';
import { getLinks } from './getLinks';
import { chatInterfaceSchema, Role } from './types';
import { getSearchResults } from './getSearchResults';
import { InMemoryStore } from './InMemoryStore';
 

const app = express();
app.use(express.json());


let model = "";
//currently not in use as this endpoint requires some kind of card verification on the AI/ML API website
app.post('/link', async(req, res) => {
    const userMessage = req.body.userMessage;
    const systemPrompt = await getPrompt(userMessage);
    const links = await getLinks(systemPrompt);
    console.log(systemPrompt);
    console.log(links);
    res.status(200).send(links);
})

// This endpoint is perfectly working
app.post('/search', async(req, res) => {
    const { success, data } = chatInterfaceSchema.safeParse(req.body);
    if(!success) {
        res.status(411).json({
            message: "Wrong input!"
        })
        return
    }
    if(!data?.conversationID) {
        data.conversationID = randomUUID();
    }
    
    let existingMessages = InMemoryStore.getInstance().get(data.conversationID);

    //Event Emmiters
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('connection', 'keep-alive');
    let response = "";
    await getSearchResults([...existingMessages, {
        role: Role.User,
        content: data.message
    }], data.model, (chunk: string)=>{
        response += chunk;
        res.write(chunk);
    });
    res.end();

    InMemoryStore.getInstance().add(data.conversationID, {
        role: Role.User,
        content: data.message
    });

    InMemoryStore.getInstance().add(data.conversationID, {
        role: Role.Agent,
        content: response
    });

    //store in the db
})
app.listen(8080);