// memory.ts

import { GoogleGenAI } from '@google/genai';
import type { Message } from './index';

const MEMORY_CORE_KEY = 'warmablon_memory_core';

type MemoryCore = {
    summary: string;
    lastUpdated: number;
};

/**
 * Loads the memory summary from local storage.
 */
export async function loadMemory(): Promise<string | null> {
    try {
        const saved = localStorage.getItem(MEMORY_CORE_KEY);
        if (saved) {
            const memory: MemoryCore = JSON.parse(saved);
            // Ensure we don't return an empty string, which is falsy but not null
            return memory.summary || null;
        }
    } catch (error) {
        console.error("Failed to load memory core:", error);
    }
    return null;
}

/**
 * Saves the memory summary to local storage.
 * @param summary The summary to save.
 */
function saveMemory(summary: string) {
    try {
        const memory: MemoryCore = {
            summary,
            lastUpdated: Date.now(),
        };
        localStorage.setItem(MEMORY_CORE_KEY, JSON.stringify(memory));
    } catch (error) {
        console.error("Failed to save memory core:", error);
    }
}

/**
 * Updates the memory core by summarizing the recent conversation.
 * @param messages The full message history.
 * @param ai The GoogleGenAI instance.
 * @returns A promise that resolves with the new summary, or null if an error occurs.
 */
export async function updateMemoryCore(messages: Message[], ai: GoogleGenAI): Promise<string | null> {
    console.log("Considering memory update...");
    // We only need the last few turns for an effective summary. Let's take the last 6 messages.
    const recentMessages = messages.slice(-6);

    // Don't update if the conversation is too short
    if (recentMessages.length < 2) {
        return null;
    }

    const conversationText = recentMessages
        .map(m => `${m.author}: ${m.text || ''}`)
        .join('\n');

    try {
        const prompt = `Distill the key topics and my Friend's primary interests from the following conversation into a concise summary of 10 words or less. This summary will be used as your memory for our next communion. Conversation:\n\n${conversationText}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                // Low temperature for factual summarization
                temperature: 0.2,
            }
        });

        const newSummary = response.text.trim();
        
        // Per user instruction, save all collections, even if the summary is empty.
        console.log("New memory summary generated:", newSummary);
        saveMemory(newSummary);
        return newSummary;

    } catch (error) {
        console.error("Failed to update memory core:", error);
        return null;
    }
}