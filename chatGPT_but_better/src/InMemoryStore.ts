import { Message } from "./types";

const EVICTION_TIME = 5 * 60 * 1000;
const EVICTION_CLOCK_TIME = 1 * 60 * 1000;

export class InMemoryStore {
    private static store:InMemoryStore;
    private store: Record<string, {
        messages: Message[],
        evictionTime: number
    }>
    private clock: NodeJS.Timeout;

    private constructor () {
        this.store = {};
        this.clock = setInterval(() => {
            Object.entries(this.store).forEach(([key, {evictionTime}]) => {
                if (evictionTime > Date.now()) {
                    delete this.store[key]
                }
            });
        }, EVICTION_CLOCK_TIME);
    }

    public destroy() {
        clearInterval(this.clock)
    }

   static getInstance() {
        if(!InMemoryStore.store) {
            InMemoryStore.store = new InMemoryStore();
        }
        return InMemoryStore.store;
    }

    get(conversationId: string): Message[] {
        return this.store[conversationId]?.messages ?? []
    }

    add(conversationID: string, message: Message) {
        if(!this.store[conversationID]) {
            this.store[conversationID] = {
                messages: [],
                evictionTime: Date.now() + EVICTION_TIME
            }
        }
        this.store[conversationID]?.messages?.push(message);
        this.store[conversationID].evictionTime = Date.now() + EVICTION_TIME;
    }
}