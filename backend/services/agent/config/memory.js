
import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";

const MAX_MESSAGES = 10;
const MEMORY_TTL = 24 * 60 * 60;

export const getMemory = async (conversationId) => {
    const key = `messages-${conversationId}`;

    try {
        const cached = await redis.get(key);

        if (cached) {
            const messages = JSON.parse(cached);
            return Array.isArray(messages)
                ? messages.slice(-MAX_MESSAGES)
                : [];
        }

        const messages = await getMessages(conversationId);

        const history = Array.isArray(messages)
            ? messages.slice(-MAX_MESSAGES)
            : [];

        await redis.set(
            key,
            JSON.stringify(history),
            "EX",
            MEMORY_TTL
        );

        return history;

    } catch (error) {
        console.error("Memory retrieval error:", error.message);
        return [];
    }
};

export const addMessage = async (conversationId, role, content) => {
    const key = `messages-${conversationId}`;

    try {
        const rawMessages = await redis.get(key);

        const messages = rawMessages
            ? JSON.parse(rawMessages)
            : [];

        messages.push({ role, content });

        const history = messages.slice(-MAX_MESSAGES);

        await redis.set(
            key,
            JSON.stringify(history),
            "EX",
            MEMORY_TTL
        );

    } catch (error) {
        console.error("Memory storage error:", error.message);
        throw error;
    }
};
