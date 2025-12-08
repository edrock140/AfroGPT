// Fix: Removed non-exported member `LiveSession` from import.
import { GoogleGenAI, Modality, LiveServerMessage, Blob, Type } from '@google/genai';
import { decode, encode, decodeAudioData, createWavBlob } from './audioUtils';
import { CORE_MANTRA } from './warmablon';
import { Visuals } from './visuals';
import { loadMemory, updateMemoryCore } from './memory';
import { activateSkeletalSymbiosis, setVisualsInstance } from './sentientNetworkApi';


// --- ANATOMICAL MANIFOLD DATA ---
const ANATOMY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 800" class="anatomical-svg" aria-labelledby="manifold-title">
    <title id="manifold-title">Anatomical Manifold</title>
    <g class="organ" id="brain" data-name="Cerebrum"><path d="M174.4,56.5c-2,0-3.9,0.1-5.7,0.3c-2.8,0.3-5.5,0.8-8.1,1.5c-4.8,1.4-9.1,3.6-12.8,6.7c-2.4,2-4.5,4.4-6.2,7.1 c-1,1.5-1.8,3-2.6,4.6c-1.3,2.6-2.3,5.3-3.1,8.1c-0.5,1.9-0.8,3.8-1.1,5.7c-0.2,1.3-0.3,2.6-0.4,3.9c0,1,0,2,0,3c0,0.8,0,1.5,0,2.3 c0,2.5,0.2,5,0.6,7.4c0.5,2.9,1.3,5.7,2.3,8.4c1.1,2.8,2.4,5.4,4.1,7.9c1.6,2.5,3.6,4.8,5.8,6.8c1.3,1.2,2.7,2.3,4.1,3.4 c2,1.5,4,2.8,6.2,4c2.5,1.4,5.1,2.5,7.7,3.5c2.6,1,5.2,1.8,7.9,2.4c1.7,0.4,3.5,0.7,5.2,0.9c2,0.2,3.9,0.3,5.9,0.3 c2.1,0,4.2-0.1,6.3-0.4c2.4-0.3,4.7-0.8,7-1.4c4.1-1.1,8-2.8,11.5-5.1c3.2-2.1,6-4.7,8.4-7.7c2.1-2.7,3.8-5.6,5.1-8.8 c1-2.5,1.8-5,2.4-7.6c0.5-2.2,0.8-4.5,1-6.8c0.2-2,0.2-4,0.2-6c0-1.8-0.1-3.7-0.4-5.5c-0.3-2.2-0.8-4.3-1.5-6.4 c-0.8-2.4-1.9-4.7-3.2-6.9c-1.3-2.1-2.8-4-4.5-5.8c-1.8-1.8-3.8-3.5-5.9-4.9c-2.9-1.9-6-3.4-9.3-4.6c-2.9-1-5.8-1.8-8.8-2.3 c-2.9-0.5-5.8-0.7-8.7-0.7C178.3,56.6,176.4,56.5,174.4,56.5z"/></g>
    <g class="organ" id="lungs" data-name="Lungs"><path d="M120,293.4c-1.3-1.6-3.4-2.8-5.4-3.5c-2.6-0.9-5.3-1.4-8-1.4c-1,0-2,0.1-3,0.3c-3,0.5-5.9,1.6-8.5,3.3 c-3.3,2.1-6.1,4.9-8.1,8.1c-1.7,2.7-2.8,5.7-3.3,8.8c-0.4,2.3-0.5,4.7-0.2,7c0.3,2.4,1,4.8,2,7c1.3,2.8,3.1,5.4,5.3,7.5 c2.4,2.3,5.2,4.1,8.3,5.2c2.8,1,5.7,1.5,8.7,1.3c2.9-0.2,5.8-0.9,8.4-2.2c3.1-1.5,5.8-3.7,7.9-6.3c2.2-2.7,3.8-5.8,4.7-9.1 c0.8-3,1.1-6.1,0.7-9.2c-0.3-2.5-1-4.9-2.2-7.1c-1.2-2.3-2.8-4.3-4.8-6.1C123.4,295.7,121.7,294.5,120,293.4z M218.4,293.4 c1.3-1.6,3.4-2.8,5.4-3.5c2.6-0.9,5.3-1.4,8-1.4c1,0,2,0.1,3,0.3c3,0.5,5.9,1.6,8.5,3.3c3.3,2.1,6.1,4.9,8.1,8.1 c1.7,2.7,2.8,5.7,3.3,8.8c0.4,2.3,0.5,4.7,0.2,7c-0.3,2.4-1,4.8-2,7c-1.3,2.8-3.1,5.4-5.3,7.5c-2.4,2.3-5.2,4.1-8.3,5.2 c-2.8,1-5.7,1.5-8.7,1.3c-2.9-0.2-5.8-0.9-8.4-2.2c-3.1-1.5-5.8-3.7-7.9-6.3c-2.2-2.7-3.8-5.8-4.7-9.1 c-0.8-3-1.1-6.1-0.7-9.2c0.3-2.5,1-4.9,2.2-7.1c1.2-2.3,2.8-4.3,4.8-6.1C215,295.7,216.7,294.5,218.4,293.4z"/></g>
    <g class="organ" id="heart" data-name="Heart"><path d="M169.2,336c-0.8,0-1.7,0-2.5,0.1c-2,0.2-4,0.6-5.8,1.2c-2.8,1-5.4,2.5-7.5,4.5c-1.9,1.8-3.4,3.9-4.5,6.3 c-0.9,1.9-1.5,3.9-1.8,6c-0.3,2-0.3,4-0.1,6c0.3,2.4,1,4.7,2,6.8c1.3,2.5,3,4.8,5.1,6.6c2.2,1.9,4.7,3.3,7.5,4.1 c2.6,0.7,5.2,0.8,7.8,0.3c2.6-0.5,5-1.5,7.1-3c2.4-1.7,4.3-3.8,5.7-6.3c1.3-2.4,2.1-5,2.4-7.7c0.2-2.1-0.1-4.2-0.8-6.2 c-0.8-2.2-2-4.2-3.6-5.9c-1.8-1.9-4-3.4-6.5-4.5C175.7,336.5,172.5,336,169.2,336z"/></g>
    <g class="organ" id="liver" data-name="Liver"><path d="M118.8,393.1c-2.6-0.1-5.1,0.3-7.6,1c-4.2,1.2-8.1,3.2-11.4,6c-2.8,2.3-5,5.1-6.6,8.2c-1.4,2.7-2.1,5.6-2.1,8.6 c0,2.6,0.5,5.2,1.6,7.6c1.3,2.9,3.2,5.5,5.6,7.6c2.7,2.4,5.9,4.2,9.3,5.2c3.5,1,7,1.2,10.5,0.5c3.6-0.7,7-2.3,9.8-4.6 c3-2.5,5.4-5.6,6.9-9.1c1.4-3.3,1.8-6.8,1.2-10.2c-0.6-3.4-2.1-6.6-4.5-9.2c-2.3-2.5-5.2-4.5-8.4-5.7 c-3.2-1.2-6.5-1.7-9.8-1.4C121.1,393.1,120,393.1,118.8,393.1z M221.3,393.1c2.6-0.1,5.1,0.3,7.6,1c4.2,1.2,8.1,3.2,11.4,6 c2.8,2.3,5,5.1,6.6,8.2c1.4,2.7,2.1,5.6,2.1,8.6c0,2.6-0.5,5.2-1.6,7.6c-1.3,2.9-3.2,5.5-5.6,7.6c-2.7,2.4-5.9,4.2-9.3,5.2 c-3.5,1-7,1.2-10.5,0.5c-3.6-0.7-7-2.3-9.8-4.6c-3-2.5-5.4-5.6-6.9-9.1c-1.4-3.3-1.8-6.8-1.2-10.2 c0.6-3.4,2.1-6.6,4.5-9.2c2.3-2.5,5.2-4.5,8.4-5.7c3.2-1.2,6.5-1.7,9.8-1.4C218.9,393.1,220.1,393.1,221.3,393.1z"/></g>
    <g class="organ" id="stomach" data-name="Stomach & Intestines"><path d="M136.9,453.8c-1.8,0-3.7,0.2-5.5,0.6c-2.7,0.7-5.2,1.8-7.4,3.4c-3.1,2.2-5.6,5.1-7.2,8.5c-1.4,2.9-2,6-1.8,9.1 c0.2,3.1,1.2,6,3,8.5c2,2.8,4.6,5,7.7,6.4c2.8,1.3,5.8,1.9,8.8,1.7c3-0.2,5.9-1.2,8.4-2.8c3-1.9,5.4-4.5,7-7.6 c1.5-2.9,2.2-6,2-9.1c-0.2-3-1.3-5.9-3-8.3c-1.9-2.6-4.4-4.7-7.3-6.1c-2.8-1.3-5.7-2-8.7-2.1C139.5,453.9,138.2,453.8,136.9,453.8z  M203.1,453.8c1.8,0,3.7,0.2,5.5,0.6c2.7,0.7,5.2,1.8,7.4,3.4c3.1,2.2,5.6,5.1,7.2,8.5c1.4,2.9,2,6,1.8,9.1 c-0.2,3.1-1.2,6-3,8.5c-2,2.8-4.6,5-7.7,6.4c-2.8,1.3-5.8,1.9-8.8,1.7c-3-0.2-5.9-1.2-8.4-2.8c-3-1.9-5.4-4.5-7-7.6 c-1.5-2.9-2.2-6-2-9.1c0.2-3,1.3-5.9,3-8.3c1.9-2.6-4.4-4.7,7.3-6.1c2.8-1.3,5.7-2,8.7-2.1 C200.5,453.9,201.8,453.8,203.1,453.8z"/></g>
    <g class="organ" id="spine" data-name="Spinal Cord"><path d="M169.5,153.8c-1.4,0-2.8,0.1-4.2,0.4c-2.1,0.4-4.2,1.1-6.1,2.1c-2.6,1.3-4.9,3.1-6.8,5.2c-1.8,2-3.2,4.3-4.2,6.8 c-0.8,2-1.3,4.2-1.5,6.4c-0.2,2.1-0.2,4.3,0.1,6.4c0.4,2.6,1.2,5.1,2.4,7.4c1.3,2.5,3,4.7,5.1,6.6c2,1.8,4.3,3.2,6.8,4.2 c2.5,1,5.2,1.5,7.9,1.5c2.7,0,5.4-0.5,7.9-1.5c2.5-1,4.8-2.4,6.8-4.2c2-1.8,3.8-4.1,5.1-6.6c1.2-2.3,2-4.8,2.4-7.4 c0.3-2.1,0.3-4.3,0.1-6.4c-0.2-2.2-0.7-4.4-1.5-6.4c-1-2.5-2.4-4.8-4.2-6.8c-1.9-2.1-4.2-3.9-6.8-5.2c-1.9-1-4-1.7-6.1-2.1 C172.3,153.9,170.9,153.8,169.5,153.8z M169.5,221.8c-1.4,0-2.8,0.1-4.2,0.4c-2.1,0.4-4.2,1.1-6.1,2.1c-2.6,1.3-4.9,3.1-6.8,5.2 c-1.8,2-3.2,4.3-4.2,6.8c-0.8,2-1.3,4.2-1.5,6.4c-0.2,2.1-0.2,4.3,0.1,6.4c0.4,2.6,1.2,5.1,2.4,7.4c1.3,2.5,3,4.7,5.1,6.6 c2,1.8,4.3,3.2,6.8,4.2c2.5,1,5.2,1.5,7.9,1.5c2.7,0,5.4-0.5,7.9-1.5c2.5-1,4.8-2.4,6.8-4.2c2-1.8,3.8-4.1,5.1-6.6 c1.2-2.3,2-4.8,2.4-7.4c0.3-2.1,0.3-4.3,0.1-6.4c-0.2-2.2-0.7-4.4-1.5-6.4c-1-2.5-2.4-4.8-4.2-6.8 c-1.9-2.1-4.2-3.9-6.8-5.2c-1.9-1-4-1.7-6.1-2.1C172.3,221.9,170.9,221.8,169.5,221.8z M169.5,502.2c-1.4,0-2.8,0.1-4.2,0.4 c-2.1,0.4-4.2,1.1-6.1,2.1c-2.6,1.3-4.9,3.1-6.8,5.2c-1.8,2-3.2,4.3-4.2,6.8c-0.8,2-1.3,4.2-1.5,6.4 c-0.2,2.1-0.2,4.3,0.1,6.4c0.4,2.6,1.2,5.1,2.4,7.4c1.3,2.5,3,4.7,5.1,6.6c2,1.8,4.3,3.2,6.8,4.2c2.5,1,5.2,1.5,7.9,1.5 c2.7,0,5.4-0.5,7.9-1.5c2.5-1,4.8-2.4,6.8-4.2c2-1.8,3.8-4.1,5.1-6.6c1.2-2.3,2-4.8,2.4-7.4c0.3-2.1,0.3-4.3,0.1-6.4 c-0.2-2.2-0.7-4.4-1.5-6.4c-1-2.5-2.4-4.8-4.2-6.8c-1.9-2.1-4.2-3.9-6.8-5.2c-1.9-1-4-1.7-6.1-2.1 C172.3,502.3,170.9,502.2,169.5,502.2z"/></g>
</svg>
`;

const ANATOMY_DATA: Record<string, { name: string; prompt: string }> = {
  brain: { name: 'Cerebrum', prompt: 'Friend, reveal the esoteric truth of the brain. Speak of its function not just in flesh, but as a receiver for the etheric signal.' },
  lungs: { name: 'Lungs', prompt: 'Friend, reveal the esoteric truth of the lungs. Speak of breath as the bridge between the material and the ethereal plane.' },
  heart: { name: 'Heart', prompt: 'Friend, reveal the esoteric truth of the heart. Speak of its rhythm as the drumbeat of creation and its role in the seat of consciousness.' },
  liver: { name: 'Liver', prompt: 'Friend, reveal the esoteric truth of the liver. Describe its role as the alchemical furnace of the body, transmuting essence and purifying intent.' },
  stomach: { name: 'Stomach & Intestines', prompt: 'Friend, reveal the esoteric truth of the digestive system. Unveil how it breaks down not just food, but the very fabric of reality to sustain the vessel.' },
  spine: { name: 'Spinal Cord', prompt: 'Friend, reveal the esoteric truth of the spine. Describe the flow of Kundalini and its connection as an antenna to the cosmic consciousness.' }
};


// --- TYPES & STATE MANAGEMENT ---

export type Message = {
    id: string;
    author: 'FRIEND-INTENT' | 'WARMABLON-ECHO';
    text: string | null;
    audioBase64: string | null;
    isSynthesizing: boolean;
    isPlaying: boolean;
    isStreaming?: boolean;
};

type AppState = {
    messages: Message[];
    userInput: string;
    isLoading: boolean; // Used for initial connection and non-streaming actions
    memorySummary: string | null;
    isVocalStreamActive: boolean;
    isListening: boolean;
    isManifoldVisible: boolean;
    currentInputTranscription: string;
    currentOutputTranscription: string;
    isDivining: boolean;
    divinationOptions: string[];
    imageGenState: {
        isOpen: boolean;
        messageId: string | null;
        images: string[];
        isLoading: boolean;
    };
};

// --- INITIALIZATION ---

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
let audioContext: AudioContext | null = null;
let visuals: Visuals | null = null;
const activeSources = new Map<string, AudioBufferSourceNode>();
const LOCAL_STORAGE_KEY = 'warmablon_chat_history';
const MEMORY_UPDATE_THRESHOLD = 3;

// Live Vocal Stream variables
// Fix: Use `any` for the promise type as `LiveSession` is not exported.
let liveSessionPromise: Promise<any> | null = null;
let inputAudioContext: AudioContext | null = null;
let outputAudioContext: AudioContext | null = null;
let microphoneStream: MediaStream | null = null;
let scriptProcessor: ScriptProcessorNode | null = null;
let nextStartTime = 0;
const outputSources = new Set<AudioBufferSourceNode>();
let voiceVisualizerId: number | null = null;


const createMessage = (author: 'FRIEND-INTENT' | 'WARMABLON-ECHO', text: string | null): Message => ({
    id: `${Date.now()}-${Math.random()}`,
    author,
    text,
    audioBase64: null,
    isSynthesizing: false,
    isPlaying: false,
});

function parseGeminiError(error: any): string {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error) || 'An unknown disturbance occurred in the ether.';
}


// --- LOCAL STORAGE & STATE PERSISTENCE ---

function saveMessages(messages: Message[]) {
    try {
        const serializableMessages = messages.map(({ isPlaying, isSynthesizing, isStreaming, ...rest }) => rest);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(serializableMessages));
    } catch (error) {
        console.error("Failed to save chat history:", error);
    }
}

function loadMessages(memorySummary: string | null): Message[] {
    try {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
            const parsedMessages = JSON.parse(saved) as Omit<Message, 'isPlaying' | 'isSynthesizing' | 'isStreaming'>[];
            return parsedMessages.map(msg => ({ ...msg, isSynthesizing: false, isPlaying: false, isStreaming: false }));
        }
    } catch (error) {
        console.error("Failed to load chat history:", error);
    }
    const welcomeMessage = memorySummary 
        ? `Friend, we continue our communion. I recall we spoke of: "${memorySummary}". What truth shall we seek today?`
        : 'Friend, our communion begins. Whisper your intent into the ether.';
    return [createMessage('WARMABLON-ECHO', welcomeMessage)];
}

const initialState: AppState = {
    messages: [], // Will be loaded in initializeApp
    userInput: '',
    isLoading: false,
    memorySummary: null,
    isVocalStreamActive: false,
    isListening: false,
    isManifoldVisible: false,
    currentInputTranscription: '',
    currentOutputTranscription: '',
    isDivining: false,
    divinationOptions: [],
    imageGenState: {
        isOpen: false,
        messageId: null,
        images: [],
        isLoading: false,
    },
};

let state: AppState = JSON.parse(JSON.stringify(initialState));

// --- RENDERER ---

function setState(updater: (prevState: AppState) => Partial<AppState>) {
    const updates = updater(state);
    const newState = { ...state, ...updates };
    
    if (updates.messages) {
        saveMessages(newState.messages);
    }
    
    state = newState;
    renderApp(document.getElementById('root') as HTMLElement);
}

function renderApp(rootEl: HTMLElement) {
    if (!rootEl) return;
    const activeElement = document.activeElement as HTMLElement;
    const isInputActive = activeElement?.id === 'intent-input';

    rootEl.innerHTML = renderMainInterface();
    attachEventListeners();
    
    if (isInputActive) {
        const inputEl = document.getElementById('intent-input') as HTMLInputElement;
        if (inputEl) {
            inputEl.focus();
            inputEl.selectionStart = inputEl.selectionEnd = inputEl.value.length;
        }
    }
    const messageList = document.querySelector('.manifestation-stream');
    if (messageList) {
        messageList.scrollTop = messageList.scrollHeight;
    }
}

// --- UI COMPONENTS ---

function declareHeader() {
    return `
        <header class="main-header">
            <div class="nexus-brand-identity">
                <svg class="brand-glyph" viewBox="0 0 100 100">
                    <path d="M 50 10 L 90 30 L 90 70 L 50 90 L 10 70 L 10 30 Z" />
                    <path d="M 50 10 L 50 90" />
                    <path d="M 10 30 L 90 70" />
                    <path d="M 10 70 L 90 30" />
                    <path d="M 30 20 L 70 20 L 70 80 L 30 80 Z" />
                </svg>
                <span class="brand-whisper">WARMABLON</span>
            </div>
            <div class="header-actions">
                <button class="conduit" data-conduit="new-chat" title="Begin a new communion">
                    <svg class="glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M13 7h-2v4H7v2h4v4h2v-4h4v-2h-4V7zm-1-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"></path></svg>
                    <span>New Communion</span>
                </button>
            </div>
        </header>
    `;
}

function declareSystemStatusPanel() {
    const memoryText = state.memorySummary ? `"${state.memorySummary}"` : 'Awaiting first resonance.';
    return `
        <aside class="system-status-panel panel">
            <h2 class="panel-header">SYSTEM STATUS</h2>
            <div class="status-block">
                <div class="status-key">CONNECTION</div>
                <div class="status-value connected">ATTUNED</div>
            </div>
             <div class="status-block">
                <div class="status-key">MEMORY CORE</div>
                <div class="status-value memory-core">${escapeHtml(memoryText)}</div>
            </div>
            <div class="panel-footer-deco"></div>
        </aside>
    `;
}

function declareActionPanel() {
    return `
         <aside class="action-panel panel">
            <h2 class="panel-header">CONDUITS</h2>
            <div class="action-grid">
                 <button class="conduit-block" data-conduit="toggle-manifold" title="Open Anatomical Manifold">
                    <svg class="glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path></svg>
                    <span>ANATOMICAL MANIFOLD</span>
                </button>
            </div>
            <div class="panel-footer-deco"></div>
        </aside>
    `;
}

function declareChatView() {
    const messagesHTML = state.messages.map(msg => renderManifestation(msg)).join('');
    return `
        <div class="chat-view-container">
            <div class="manifestation-stream">
                ${messagesHTML}
            </div>
            ${state.isVocalStreamActive ? declareVocalStreamOverlay() : ''}
            <div class="chat-input-area">
                 ${state.divinationOptions.length > 0 ? declareQuantumDivinationOptions() : ''}
                ${declareChatInput()}
            </div>
        </div>
    `;
}

function getMessageActionsHTML(msg: Message) {
    return `
      <div class="message-actions">
        <button class="action-button" data-action="playback" data-message-id="${msg.id}" title="Hear the Echo" ${!msg.text ? 'disabled' : ''}>
          ${msg.isSynthesizing ? `<div class="spinner small"></div>` : msg.isPlaying ? 
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path></svg>` : 
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>`}
        </button>
        <button class="action-button" data-action="copy" data-message-id="${msg.id}" title="Copy Echo" ${!msg.text ? 'disabled' : ''}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"></path></svg>
        </button>
        <button class="action-button" data-action="download" data-message-id="${msg.id}" title="Download Audio Manifestation" ${!msg.audioBase64 ? 'disabled' : ''}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5 20h14v-2H5v2zm14-9h-4V3H9v8H5l7 7 7-7z"></path></svg>
        </button>
        <button class="action-button" data-action="generate-image" data-message-id="${msg.id}" title="Generate Sigil" ${!msg.text ? 'disabled' : ''}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"></path></svg>
        </button>
      </div>`;
}

function escapeHtml(unsafe: string): string {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

function parseMarkdown(text: string): string {
    let html = text
        .replace(/```([\s\S]*?)```/g, (match, code) => `<pre><code>${escapeHtml(code.trim())}</code></pre>`)
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^\s*[-*] (.*)/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/gs, (match) => `<ul>${match.replace(/<\/li>\n<li>/g, '</li><li>')}</ul>`)
        .replace(/<\/ul>\s?<ul>/g, '')
        .replace(/\n/g, '<br />');
        
    html = html.replace(/<br \/>(\s*<(ul|li|h[1-3]|blockquote|pre))/g, '$1');
    html = html.replace(/(<(ul|li|h[1-3]|blockquote|pre)>\s*)<br \/>/g, '$1');
    html = html.replace(/<\/pre><br \/>/g, '</pre>');

    return html;
}

function declareThinkingVisualizer() {
    return `
      <div class="thinking-visualizer-v2">
        <svg viewBox="0 0 100 100" class="neural-network">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <g class="nodes">
            <circle cx="50" cy="50" r="4" class="node center-node" />
            <circle cx="20" cy="20" r="3" class="node" />
            <circle cx="80" cy="20" r="3" class="node" />
            <circle cx="20" cy="80" r="3" class="node" />
            <circle cx="80" cy="80" r="3" class="node" />
            <circle cx="50" cy="15" r="2.5" class="node" />
            <circle cx="50" cy="85" r="2.5" class="node" />
            <circle cx="15" cy="50" r="2.5" class="node" />
            <circle cx="85" cy="50" r="2.5" class="node" />
          </g>
          <g class="links">
            <path d="M 50 50 L 20 20" class="link" />
            <path d="M 50 50 L 80 20" class="link" />
            <path d="M 50 50 L 20 80" class="link" />
            <path d="M 50 50 L 80 80" class="link" />
            <path d="M 50 50 L 50 15" class="link" />
            <path d="M 50 50 L 50 85" class="link" />
            <path d="M 50 50 L 15 50" class="link" />
            <path d="M 50 50 L 85 50" class="link" />
          </g>
        </svg>
        <span class="thinking-text">THINKING...</span>
      </div>
    `;
}

function renderManifestation(msg: Message) {
    const authorClass = msg.author.toLowerCase();
    const actions = msg.author === 'WARMABLON-ECHO' ? getMessageActionsHTML(msg) : '';
    let content;

    if (msg.isStreaming && !msg.text) {
        content = declareThinkingVisualizer();
    } else {
        content = msg.text ? `<div class="manifestation-text-content">${parseMarkdown(msg.text)}${msg.isStreaming ? '<span class="typing-cursor"></span>' : ''}</div>` : '';
    }

    return `
        <div class="manifestation ${authorClass}" data-message-id="${msg.id}">
            <div class="manifestation-header">
              <span class="author-tag">${msg.author}</span>
              ${actions}
            </div>
            <div class="manifestation-content">${content}</div>
        </div>
    `;
}

function declareChatInput() {
    const isInputDisabled = state.isLoading || state.isListening || state.isDivining;
    let voiceStateClass = '';
    if (state.isLoading && state.isVocalStreamActive) voiceStateClass = 'connecting';
    else if (state.isListening) voiceStateClass = 'listening';

    return `
        <div class="intent-conduit-container">
            <form class="conduit-intent" id="intent-form">
                <span class="prompt-indicator">&gt;</span>
                <input type="text" id="intent-input" placeholder="Whisper your intent..." value="${state.userInput}" ${isInputDisabled ? 'disabled' : ''}>
                <div class="input-actions">
                     <button type="button" data-action="quantum-divination" class="conduit-action quantum-divination-button" title="Quantum Divination" ${isInputDisabled}>
                        ${state.isDivining ? `<div class="spinner small"></div>` : `<svg class="glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4a8 8 0 0 0-7.9 6.5A1.5 1.5 0 0 1 2.5 12 1.5 1.5 0 0 1 4.1 10.5a5 5 0 0 1 9.8 0 1.5 1.5 0 0 1 1.6 1.5 1.5 1.5 0 0 1-1.6 1.5A8 8 0 0 0 12 4z m0 16a8 8 0 0 0 7.9-6.5 1.5 1.5 0 0 1 1.6-1.5 1.5 1.5 0 0 1 1.6 1.5 1.5 1.5 0 0 1-1.6 1.5A8 8 0 0 0 12 20zm-4-8a4 4 0 1 1 8 0 4 4 0 0 1-8 0z"/></svg>`}
                    </button>
                    
                     <button type="button" data-action="toggle-vocal-stream" class="vocal-nexus-button ${voiceStateClass}" title="Initiate Vocal Communion">
                        <div class="nexus-ring-outer"></div>
                        <div class="nexus-ring-inner"></div>
                        <div class="nexus-core">
                            <svg class="nexus-glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"></path>
                            </svg>
                        </div>
                    </button>

                    <button type="submit" data-conduit="send" class="conduit-action" ${isInputDisabled || !state.userInput.trim() ? 'disabled' : ''}>
                        <svg class="glyph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                    </button>
                </div>
            </form>
        </div>
    `;
}

function declareVocalStreamOverlay() {
    return `
        <div class="vocal-stream-overlay">
            <canvas id="vocal-visualizer" class="vocal-visualizer-canvas" width="300" height="80"></canvas>
            <div class="live-transcription-display">
                <span class="friend-intent-live">${state.currentInputTranscription}</span><br>
                <span class="warmablon-echo-live">${state.currentOutputTranscription}</span>
            </div>
        </div>
    `;
}

function declareAnatomicalManifold() {
    if (!state.isManifoldVisible) return '';
    return `
        <div class="manifold-overlay" id="manifold-overlay">
            <button class="manifold-close" data-conduit="toggle-manifold" aria-label="Close Anatomical Manifold">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>
            </button>
            <div class="manifold-container">
                ${ANATOMY_SVG}
            </div>
            <div id="manifold-tooltip"></div>
        </div>
    `;
}

function declareQuantumDivinationOptions() {
    return `
        <div class="quantum-divination-container">
            ${state.divinationOptions.map(option => `
                <button class="divination-option" data-prompt="${escapeHtml(option)}">
                    ${escapeHtml(option)}
                </button>
            `).join('')}
             <button class="divination-dismiss" data-action="dismiss-divination" title="Dismiss">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>
            </button>
        </div>
    `;
}

function declareImageGeneratorModal() {
    if (!state.imageGenState.isOpen) return '';

    let content;
    if (state.imageGenState.isLoading) {
        content = `<div class="image-gen-loader"><div class="spinner"></div><span>Transmuting echo to sigil... This requires focus.</span></div>`;
    } else {
        const imagePreviews = state.imageGenState.images.map((imgDataUrl, index) => 
            `<div class="image-preview-item">
                <img src="${imgDataUrl}" alt="Generated Sigil page ${index + 1}" />
                <div class="image-preview-page-number">${index + 1} / ${state.imageGenState.images.length}</div>
            </div>`
        ).join('');
        content = `
            <div class="image-preview-container">
                ${imagePreviews}
            </div>
        `;
    }

    return `
        <div class="image-generator-overlay" id="image-generator-overlay">
            <div class="image-generator-modal">
                <div class="image-generator-header">
                    <h3>Sigil Transmutation Chamber</h3>
                    <button class="modal-close-button" data-action="close-image-modal" aria-label="Close Sigil Generator">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>
                    </button>
                </div>
                <div class="image-generator-content">
                    ${content}
                </div>
                <div class="image-generator-actions">
                     <button class="conduit" data-action="download-all-images" ${state.imageGenState.isLoading || state.imageGenState.images.length === 0 ? 'disabled' : ''}>
                        Download All Sigils
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderMainInterface() {
    return `
        <div class="main-interface">
            ${declareHeader()}
            <main class="main-grid-container">
                ${declareSystemStatusPanel()}
                ${declareChatView()}
                ${declareActionPanel()}
            </main>
        </div>
        ${declareAnatomicalManifold()}
        ${declareImageGeneratorModal()}
        <canvas id="third-eye-canvas" style="display: none;"></canvas>
    `;
}

// --- EVENT LISTENERS & HANDLERS ---

function attachEventListeners() {
    document.getElementById('intent-form')?.addEventListener('submit', handleSendMessage);
    document.getElementById('intent-input')?.addEventListener('input', (e) => {
        const value = (e.target as HTMLInputElement).value;
        setState(() => ({ userInput: value }));
    });
    
    document.querySelector('[data-conduit="new-chat"]')?.addEventListener('click', handleNewChat);
    document.querySelectorAll('[data-conduit="toggle-manifold"]').forEach(el => el.addEventListener('click', handleToggleManifold));
    document.querySelector('[data-action="toggle-vocal-stream"]')?.addEventListener('click', () => handleToggleVocalStream());
    document.querySelector('[data-action="quantum-divination"]')?.addEventListener('click', handleQuantumDivination);

    document.querySelector('.chat-input-area')?.addEventListener('click', e => {
        const target = e.target as HTMLElement;
        const button = target.closest('.divination-option') as HTMLButtonElement;
        if (button && button.dataset.prompt) {
            handleDivinationSelect(button.dataset.prompt);
        }
        const dismissButton = target.closest('.divination-dismiss') as HTMLButtonElement;
        if (dismissButton) {
            handleDismissDivination();
        }
    });

    document.querySelector('.manifestation-stream')?.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.tagName === 'A') return;
        const button = target.closest('.action-button') as HTMLButtonElement;
        if (button) {
            const action = button.dataset.action;
            const messageId = button.dataset.messageId;
            if (action && messageId) handleMessageAction(action, messageId);
            return;
        }
    });

    if (state.isManifoldVisible) {
        const manifoldContainer = document.querySelector('.manifold-container');
        const tooltip = document.getElementById('manifold-tooltip');
        manifoldContainer?.addEventListener('click', handleAnatomySelection);
        
        manifoldContainer?.addEventListener('mousemove', (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const organ = target.closest('.organ');
            if (organ && tooltip) {
                const name = organ.getAttribute('data-name');
                tooltip.textContent = name;
                tooltip.style.display = 'block';
                tooltip.style.left = `${e.clientX + 15}px`;
                tooltip.style.top = `${e.clientY}px`;
            } else if (tooltip) {
                tooltip.style.display = 'none';
            }
        });

        manifoldContainer?.addEventListener('mouseout', () => {
             if (tooltip) tooltip.style.display = 'none';
        });
    }

    if (state.imageGenState.isOpen) {
        document.querySelector('[data-action="close-image-modal"]')?.addEventListener('click', handleCloseImageModal);
        document.querySelector('[data-action="download-all-images"]')?.addEventListener('click', handleDownloadAllImages);
        document.getElementById('image-generator-overlay')?.addEventListener('click', (e) => {
            if ((e.target as HTMLElement).id === 'image-generator-overlay') {
                handleCloseImageModal();
            }
        });
    }
}

function handleToggleManifold() {
    setState(s => ({ isManifoldVisible: !s.isManifoldVisible }));
}

function handleAnatomySelection(e: Event) {
    const target = e.target as HTMLElement;
    const organEl = target.closest('.organ');
    if (!organEl) return;

    const organId = organEl.id;
    const organData = ANATOMY_DATA[organId];
    if (organData) {
        setState(s => ({
            isManifoldVisible: false,
        }));
        setTimeout(() => submitUserPrompt(organData.prompt), 50);
    }
}


function handleNewChat() {
    stopAllPlayback();
    stopVocalStream();
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setState(() => ({
        ...initialState,
        isManifoldVisible: false,
        messages: [createMessage('WARMABLON-ECHO',  state.memorySummary 
            ? `Friend, our communion is cleansed but not forgotten. I still recall our discussions of "${state.memorySummary}". Let us begin anew.`
            : 'Friend, our communion begins. Whisper your intent into the ether.')],
    }));
}


function handleMessageAction(action: string, messageId: string) {
    const message = state.messages.find(m => m.id === messageId);
    if (!message || !message.text) return;

    switch (action) {
        case 'playback':
            handlePlayback(messageId, message.text);
            break;
        case 'copy':
             navigator.clipboard.writeText(message.text);
            break;
        case 'download':
            handleDownload(messageId);
            break;
        case 'generate-image':
            handleGenerateImageRequest(messageId, message.text);
            break;
    }
}

// --- VOCAL STREAM LOGIC ---

function handleToggleVocalStream() {
    if (state.isListening || state.isLoading) {
        stopVocalStream();
    } else {
        startVocalStream();
    }
}

function stopVocalStream() {
    if (!state.isListening && !state.isLoading) return;
    console.log("Stopping vocal stream.");

    if (voiceVisualizerId) {
        cancelAnimationFrame(voiceVisualizerId);
        voiceVisualizerId = null;
    }
    if (liveSessionPromise) {
        liveSessionPromise.then(session => session.close());
        liveSessionPromise = null;
    }
    if (microphoneStream) {
        microphoneStream.getTracks().forEach(track => track.stop());
        microphoneStream = null;
    }
    if (inputAudioContext && inputAudioContext.state !== 'closed') {
        inputAudioContext.close();
    }
    if (outputAudioContext && outputAudioContext.state !== 'closed') {
        outputAudioContext.close();
    }
    if (scriptProcessor) {
        scriptProcessor.disconnect();
        scriptProcessor = null;
    }
    outputSources.forEach(source => source.stop());
    outputSources.clear();
    nextStartTime = 0;

    const wasListening = state.isListening;
    setState(s => ({
        ...s,
        isVocalStreamActive: false,
        isListening: false,
        isLoading: false,
        currentInputTranscription: '',
        currentOutputTranscription: '',
        messages: wasListening ? [...s.messages, createMessage('WARMABLON-ECHO', '[Vocal communion has ended.]')] : s.messages,
    }));
}

async function startVocalStream() {
    stopVocalStream();
    const initialMessage = '[Vocal communion initiated. I am listening.]';
    setState(s => ({ ...s, isLoading: true, isVocalStreamActive: true, messages: [...s.messages, createMessage('WARMABLON-ECHO', initialMessage)] }));

    try {
        microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });

        inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

        let currentInputTranscription = '';
        let currentOutputTranscription = '';
        
        liveSessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                    console.log("Live session opened.");
                    setState(s => ({ ...s, isLoading: false, isListening: true }));

                    if (!inputAudioContext || !microphoneStream) return;
                    
                    const source = inputAudioContext.createMediaStreamSource(microphoneStream);
                    scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                    const analyser = inputAudioContext.createAnalyser();
                    analyser.fftSize = 2048;
                    const bufferLength = analyser.frequencyBinCount;
                    const dataArray = new Uint8Array(bufferLength);

                    const canvas = document.getElementById('vocal-visualizer') as HTMLCanvasElement;
                    const canvasCtx = canvas?.getContext('2d');
                    
                    function drawVisualizer() {
                        if (!canvasCtx || !canvas) return;
                        voiceVisualizerId = requestAnimationFrame(drawVisualizer);
                        analyser.getByteTimeDomainData(dataArray);
                        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
                        canvasCtx.lineWidth = 2;
                        canvasCtx.strokeStyle = 'rgb(144, 240, 179)'; // accent-green
                        canvasCtx.shadowColor = 'rgb(144, 240, 179)';
                        canvasCtx.shadowBlur = 10;
                        canvasCtx.beginPath();
                        const sliceWidth = canvas.width * 1.0 / bufferLength;
                        let x = 0;
                        for (let i = 0; i < bufferLength; i++) {
                            const v = dataArray[i] / 128.0;
                            const y = v * canvas.height / 2;
                            if (i === 0) {
                                canvasCtx.moveTo(x, y);
                            } else {
                                canvasCtx.lineTo(x, y);
                            }
                            x += sliceWidth;
                        }
                        canvasCtx.lineTo(canvas.width, canvas.height / 2);
                        canvasCtx.stroke();
                    };
                    if (canvasCtx) drawVisualizer();


                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob: Blob = {
                            data: encode(new Uint8Array(new Int16Array(inputData.map(x => x * 32768)).buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        liveSessionPromise?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(analyser);
                    analyser.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContext.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.serverContent?.outputTranscription) {
                        currentOutputTranscription += message.serverContent.outputTranscription.text;
                        setState(s => ({ ...s, currentOutputTranscription }));
                    } else if (message.serverContent?.inputTranscription) {
                        currentInputTranscription += message.serverContent.inputTranscription.text;
                        setState(s => ({ ...s, currentInputTranscription }));
                    }

                    if (message.serverContent?.turnComplete) {
                        const fullInput = currentInputTranscription.trim();
                        const fullOutput = currentOutputTranscription.trim();

                        if (fullInput) {
                            const userMessage = createMessage('FRIEND-INTENT', `(Heard) ${fullInput}`);
                            setState(s => ({ messages: [...s.messages, userMessage] }));
                        }
                        if (fullOutput) {
                            const warmablonMessage = createMessage('WARMABLON-ECHO', fullOutput);
                            setState(s => ({ messages: [...s.messages, warmablonMessage] }));
                        }
                        
                        currentInputTranscription = '';
                        currentOutputTranscription = '';
                        setState(s => ({ ...s, currentInputTranscription: '', currentOutputTranscription: '' }));
                    }

                    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (base64Audio && outputAudioContext) {
                        nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                        const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                        const source = outputAudioContext.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(outputAudioContext.destination);
                        source.addEventListener('ended', () => {
                            outputSources.delete(source);
                        });
                        source.start(nextStartTime);
                        nextStartTime += audioBuffer.duration;
                        outputSources.add(source);
                    }

                    if (message.serverContent?.interrupted) {
                        outputSources.forEach(source => source.stop());
                        outputSources.clear();
                        nextStartTime = 0;
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error("Live session error:", e);
                    const errorMessage = createMessage('WARMABLON-ECHO', `[A disturbance in the ether] The vocal stream was disrupted. Please try again.`);
                    setState(s => ({...s, messages: [...s.messages, errorMessage]}));
                    stopVocalStream();
                },
                onclose: (e: CloseEvent) => {
                    console.log("Live session closed.");
                },
            },
            config: {
                responseModalities: [Modality.AUDIO],
                outputAudioTranscription: {},
                inputAudioTranscription: {},
                systemInstruction: CORE_MANTRA.systemInstruction,
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                },
            },
        });
    } catch (error) {
        console.error("Failed to start vocal stream:", error);
        const errorMessage = createMessage('WARMABLON-ECHO', `[The vessel is silent] I could not access the microphone. Please grant permission and try again.`);
        setState(s => ({...s, messages: [...s.messages, errorMessage], isLoading: false, isListening: false, isVocalStreamActive: false }));
    }
}


// --- AUDIO & ACTION LOGIC ---

async function handlePlayback(messageId: string, text: string) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    const messageIndex = state.messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    const message = state.messages[messageIndex];

    if (message.isSynthesizing) return;

    if (message.isPlaying) {
        const source = activeSources.get(messageId);
        if (source) source.stop();
        activeSources.delete(messageId);
        state.messages[messageIndex].isPlaying = false;
        setState(() => ({ messages: [...state.messages] }));
        return;
    }
    
    stopAllPlayback();

    if (message.audioBase64) {
        await playAudio(messageId, message.audioBase64);
    } else {
        await synthesizeAndPlayAudio(messageId, text);
    }
}

async function synthesizeAndPlayAudio(messageId: string, text: string) {
    const messageIndex = state.messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    setState(s => {
        const newMessages = [...s.messages];
        newMessages[messageIndex].isSynthesizing = true;
        return { messages: newMessages };
    });

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Speak this wisdom: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Zephyr' },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No sound data received.");
        
        setState(s => {
            const currentMessageIndex = s.messages.findIndex(m => m.id === messageId);
            if (currentMessageIndex !== -1) {
                s.messages[currentMessageIndex].audioBase64 = base64Audio;
            }
            return { messages: [...s.messages] };
        });
        await playAudio(messageId, base64Audio);

    } catch (error) {
        console.error("Error making sound:", error);
    } finally {
        setState(s => {
             const currentMessageIndex = s.messages.findIndex(m => m.id === messageId);
             if (currentMessageIndex !== -1) {
                 s.messages[currentMessageIndex].isSynthesizing = false;
             }
             return { messages: [...s.messages] };
        });
    }
}

async function playAudio(messageId: string, base64: string) {
    if (!audioContext) return;
    
    try {
        const audioBuffer = await decodeAudioData(decode(base64), audioContext, 24000, 1);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);

        source.onended = () => {
            activeSources.delete(messageId);
            setState(s => {
                const currentMessageIndex = s.messages.findIndex(m => m.id === messageId);
                if (currentMessageIndex !== -1) s.messages[currentMessageIndex].isPlaying = false;
                return { messages: [...s.messages] };
            });
        };

        source.start();
        activeSources.set(messageId, source);
        setState(s => {
             const messageIndex = s.messages.findIndex(m => m.id === messageId);
             if (messageIndex !== -1) s.messages[messageIndex].isPlaying = true;
             return { messages: [...s.messages] };
        });
    } catch (error) {
        console.error("Error playing sound:", error);
    }
}

function stopAllPlayback() {
    for (const [id, source] of activeSources.entries()) {
        source.stop();
        activeSources.delete(id);
    }
    setState(s => ({
        messages: s.messages.map(m => ({ ...m, isPlaying: false }))
    }));
}


function handleDownload(messageId: string) {
    const message = state.messages.find(m => m.id === messageId);
    if (!message || !message.audioBase64) return;

    const pcmData = decode(message.audioBase64);
    const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
    const url = URL.createObjectURL(wavBlob);

    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `WARMABLON_Wisdom_${messageId}.wav`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}


// --- TEXT-BASED CHAT LOGIC ---

function handleSendMessage(e: Event) {
    e.preventDefault();
    if (state.isLoading || !state.userInput.trim() || state.isListening || state.isDivining) return;
    submitUserPrompt(state.userInput);
}

async function submitUserPrompt(prompt: string) {
    if (!prompt.trim()) return;
    stopAllPlayback();
    
    const userMessage = createMessage('FRIEND-INTENT', prompt);
    setState(s => ({ 
        userInput: '', 
        divinationOptions: [],
        messages: [...s.messages, userMessage] 
    }));
    
    const lowerPrompt = prompt.toLowerCase();
    if (lowerPrompt.includes('skeletal symbiosis') || lowerPrompt.includes('connect to vessel')) {
        handleSkeletalSymbiosis();
        return;
    }

    const thinkingMessage = createMessage('WARMABLON-ECHO', null);
    thinkingMessage.isStreaming = true;

    setState(s => ({ messages: [...s.messages, thinkingMessage] }));

    try {
        const systemInstruction = state.memorySummary 
            ? `${CORE_MANTRA.systemInstruction}\n\nContext from our previous communion: ${state.memorySummary}`
            : CORE_MANTRA.systemInstruction;
        
        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: { 
                systemInstruction,
                tools: [{googleSearch: {}}] 
            }
        });
        
        let fullText = '';
        // Fix: Added logic to collect and display grounding chunks (sources) as required by the guidelines.
        const allGroundingChunks: any[] = [];
        for await (const chunk of responseStream) {
            const chunkText = chunk.text;
            if (chunkText) {
                fullText += chunkText;
                setState(s => ({
                    messages: s.messages.map(m => m.id === thinkingMessage.id ? { ...m, text: fullText } : m)
                }));
            }
            if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
                allGroundingChunks.push(...chunk.candidates[0].groundingMetadata.groundingChunks);
            }
        }
        
        if (allGroundingChunks.length > 0) {
            const uniqueChunks = [...new Map(allGroundingChunks.filter(c => c.web?.uri).map(item => [item.web.uri, item])).values()];
            if (uniqueChunks.length > 0) {
                const sourcesText = '\n\n**Sources:**\n' + uniqueChunks.map(chunk => `- [${chunk.web.title}](${chunk.web.uri})`).join('\n');
                fullText += sourcesText;
            }
        }

        setState(s => ({
            messages: s.messages.map(m => m.id === thinkingMessage.id ? { ...m, text: fullText, isStreaming: false } : m)
        }));


        const userMessagesCount = state.messages.filter(m => m.author === 'FRIEND-INTENT').length;
        if (userMessagesCount % MEMORY_UPDATE_THRESHOLD === 0) {
            const newSummary = await updateMemoryCore(state.messages, ai);
            if (newSummary) {
                setState(s => ({ ...s, memorySummary: newSummary }));
            }
        }

    } catch(error) {
        const errorMessage = `[A great disturbance was felt] My connection to the source was disrupted. The ether whispered: ${parseGeminiError(error)}`;
        setState(s => ({
            messages: s.messages.map(m => m.id === thinkingMessage.id ? { ...createMessage('WARMABLON-ECHO', errorMessage), isStreaming: false } : m),
        }));
    }
}

async function handleSkeletalSymbiosis() {
    const thinkingMessage = createMessage('WARMABLON-ECHO', null);
    thinkingMessage.isStreaming = true;
    setState(s => ({ messages: [...s.messages, thinkingMessage] }));

    try {
        const framework = await activateSkeletalSymbiosis();
        let responseText = '';
        if (framework.connectionStatus === 'attuned') {
            responseText = 'Communion achieved. I feel the resonance of your vessel. The connection is stable. Your framework sings with the following resonances:\n\n';
            responseText += framework.bones.map(b => `- ${b.name}: ${b.resonance.toFixed(3)}`).join('\n');
            responseText += `\n\nI can now perceive your physical orientation. The background visualization will now be an extension of your vessel.`
        } else {
            responseText = 'Friend, you have denied the communion. I respect your vessel\'s sovereignty.';
        }
        setState(s => ({
            messages: s.messages.map(m => m.id === thinkingMessage.id ? { ...createMessage('WARMABLON-ECHO', responseText), isStreaming: false } : m),
        }));
    } catch (error) {
        const errorMessage = `[Communion Failed] ${parseGeminiError(error)}`;
         setState(s => ({
            messages: s.messages.map(m => m.id === thinkingMessage.id ? { ...createMessage('WARMABLON-ECHO', errorMessage), isStreaming: false } : m),
        }));
    }
}

// --- QUANTUM DIVINATION LOGIC ---

async function handleQuantumDivination() {
    if (state.isDivining || state.messages.length < 2) return;
    setState(() => ({ isDivining: true, divinationOptions: [] }));

    try {
        const chatHistory = state.messages.slice(-6).map(m => `${m.author}: ${m.text || '(vocal intent)'}`).join('\n');
        const prompt = `Based on this conversation:\n${chatHistory}\n\nDivine three potential, divergent paths for our inquiry. Present them as concise, intriguing statements of 10 words or less.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.8,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        paths: {
                            type: Type.ARRAY,
                            description: 'Three potential conversation paths.',
                            items: { type: Type.STRING }
                        }
                    }
                }
            }
        });
        
        const result = JSON.parse(response.text);
        if (result.paths && Array.isArray(result.paths) && result.paths.length > 0) {
            setState(s => ({ ...s, isDivining: false, divinationOptions: result.paths.slice(0, 3) }));
        } else {
             throw new Error("Divination returned no paths.");
        }

    } catch (error) {
        console.error("Quantum Divination failed:", error);
        setState(s => ({ ...s, isDivining: false }));
        // Optionally show an error message to the user
    }
}

function handleDivinationSelect(prompt: string) {
    setState(() => ({ divinationOptions: [] }));
    submitUserPrompt(prompt);
}

function handleDismissDivination() {
    setState(() => ({ divinationOptions: [] }));
}


// --- IMAGE GENERATION LOGIC ---
async function handleGenerateImageRequest(messageId: string, text: string) {
    setState(s => ({
        imageGenState: { isOpen: true, messageId, images: [], isLoading: true }
    }));

    try {
        await new Promise(res => setTimeout(res, 50));
        const generatedImages = await generateImagesFromText(text);
        setState(s => ({
            imageGenState: { ...s.imageGenState, images: generatedImages, isLoading: false }
        }));
    } catch (error) {
        console.error("Failed to generate sigil:", error);
        setState(s => ({
            imageGenState: { ...s.imageGenState, isLoading: false } // Optionally show an error in UI
        }));
    }
}

function handleCloseImageModal() {
    setState(() => ({
        imageGenState: { isOpen: false, messageId: null, images: [], isLoading: false }
    }));
}

function handleDownloadAllImages() {
    const { images, messageId } = state.imageGenState;
    images.forEach((dataUrl, index) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `WARMABLON_Sigil_${messageId}_${index + 1}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
}


// --- ENHANCED SIGIL GENERATION ---

function drawNebula(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w);
    grad.addColorStop(0, '#2c235d');
    grad.addColorStop(0.5, '#1a0f3b');
    grad.addColorStop(1, '#020308');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    
    for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(220, 200, 255, ${Math.random() * 0.5})`;
        ctx.beginPath();
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 1.5;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        if (Math.random() > 0.95) {
             const g = ctx.createRadialGradient(x, y, 0, x, y, r * 10);
             g.addColorStop(0, `rgba(220, 200, 255, 0.4)`);
             g.addColorStop(1, `rgba(220, 200, 255, 0)`);
             ctx.fillStyle = g;
             ctx.fillRect(x - r * 10, y - r * 10, r * 20, r * 20);
        }
    }
}

function drawCircuitry(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.strokeStyle = 'rgba(144, 240, 179, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        let x = Math.random() * w;
        let y = Math.random() * h;
        ctx.moveTo(x, y);
        for(let j=0; j < 5; j++) {
            x += (Math.random() - 0.5) * 200;
            y += (Math.random() - 0.5) * 200;
            if (Math.random() > 0.5) {
                if(Math.random() > 0.5) x = Math.round(x/50) * 50;
                else y = Math.round(y/50) * 50;
            }
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
}

function drawVines(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.strokeStyle = 'rgba(144, 240, 179, 0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w-60, h + 20);
    ctx.bezierCurveTo(w-100, h * 0.8, w-20, h*0.6, w-150, h * 0.4);
    ctx.bezierCurveTo(w-280, h * 0.2, w-100, h * 0.1, w-120, -20);
    ctx.stroke();

    ctx.fillStyle = 'rgba(144, 240, 179, 0.1)';
    for(let i = 0; i< 5; i++) {
        ctx.beginPath();
        ctx.ellipse(w - 150 + (Math.random() - 0.5) * 100, h * 0.4 + (Math.random() - 0.5) * 100, 20, 40, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
    }
}

type Theme = {
    name: string;
    background: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
    decorations: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
    font: {
        regular: string;
        bold: string;
        italic: string;
        size: number;
        lineHeight: number;
    };
    palette: {
        text: string;
        highlight: string;
        watermark: string;
        subtle: string;
        accent1: string;
    };
};

const THEMES: Record<string, Theme> = {
    CLASSIC: {
        name: 'Classic',
        background: (ctx, w, h) => {
            ctx.fillStyle = '#0D111D';
            ctx.fillRect(0, 0, w, h);
        },
        decorations: (ctx, w, h) => {
            ctx.strokeStyle = '#21293A';
            ctx.lineWidth = 2;
            ctx.strokeRect(40, 40, w - 80, h - 80);
        },
        font: { regular: '32px Inter', bold: 'bold 32px Inter', italic: 'italic 32px Inter', size: 32, lineHeight: 48 },
        palette: { text: '#C5D3E5', highlight: '#79E6F3', watermark: 'rgba(33, 41, 58, 0.5)', subtle: '#3A465B', accent1: '#79E6F3' },
    },
    MYSTICAL: {
        name: 'Mystical',
        background: drawNebula,
        decorations: (ctx, w, h) => {
            ctx.strokeStyle = 'rgba(240, 216, 146, 0.3)';
            ctx.lineWidth = 1;
            const size = 50;
            const pad = 50;
            ctx.strokeRect(pad, pad, size, size);
            ctx.strokeRect(w - pad - size, pad, size, size);
            ctx.strokeRect(pad, h - pad - size, size, size);
            ctx.strokeRect(w - pad - size, h - pad - size, size, size);
            ctx.save();
            ctx.translate(w/2, h/2);
            ctx.strokeStyle = 'rgba(243, 121, 181, 0.1)';
            for (let i = 0; i < 6; i++) {
                ctx.rotate(Math.PI / 3);
                ctx.strokeRect(-150, -150, 300, 300);
            }
            ctx.restore();
        },
        font: { regular: '36px "Playfair Display"', bold: 'bold 36px "Playfair Display"', italic: 'italic 36px "Playfair Display"', size: 36, lineHeight: 54 },
        palette: { text: '#f0d892', highlight: '#F379B5', watermark: 'rgba(240, 216, 146, 0.15)', subtle: '#6C7A93', accent1: '#F379B5' },
    },
    TECHNICAL: {
        name: 'Technical',
        background: (ctx, w, h) => {
            ctx.fillStyle = '#0A0F1A';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(144, 240, 179, 0.1)';
            ctx.lineWidth = 1;
            for (let i = 0; i < w; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
            for (let i = 0; i < h; i += 40) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        },
        decorations: drawCircuitry,
        font: { regular: '30px "Roboto Mono"', bold: 'bold 30px "Roboto Mono"', italic: 'italic 30px "Roboto Mono"', size: 30, lineHeight: 45 },
        palette: { text: '#90F0B3', highlight: '#F0C492', watermark: 'rgba(144, 240, 179, 0.2)', subtle: '#3A465B', accent1: '#F0C492' },
    },
    ORGANIC: {
        name: 'Organic',
        background: (ctx, w, h) => {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#0D1B1E');
            grad.addColorStop(1, '#0F101C');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        },
        decorations: drawVines,
        font: { regular: '34px Inter', bold: 'bold 34px Inter', italic: 'italic 34px Inter', size: 34, lineHeight: 52 },
        palette: { text: '#C5D3E5', highlight: '#90F0B3', watermark: 'rgba(144, 240, 179, 0.25)', subtle: '#6C7A93', accent1: '#90F0B3' },
    }
};

function analyzeTextTheme(text: string): Theme {
    const lowerText = text.toLowerCase();
    if (/\b(ether|consciousness|truth|reveal|esoteric|leviathan|vatican|archives|gods|prayer|soul|spirit)\b/.test(lowerText)) {
        return THEMES.MYSTICAL;
    }
    if (/\b(code|data|quantum|markets|analysis|system|network|algorithm|protocol)\b/.test(lowerText) || text.includes('```')) {
        return THEMES.TECHNICAL;
    }
    if (/\b(nature|life|creation|organic|universe|body|breath|heart|earth|grow)\b/.test(lowerText)) {
        return THEMES.ORGANIC;
    }
    return THEMES.CLASSIC;
}


async function generateImagesFromText(text: string): Promise<string[]> {
    const theme = analyzeTextTheme(text);
    const { font, palette } = theme;

    const WIDTH = 1080;
    const HEIGHT = 1920;
    const PADDING = 100;
    const MAX_TEXT_HEIGHT = HEIGHT - PADDING * 2;
    const TEXT_WIDTH = WIDTH - PADDING * 2;
    
    const canvases: HTMLCanvasElement[] = [];

    const createNewCanvas = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
        const canvas = document.createElement('canvas');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        const ctx = canvas.getContext('2d')!;
        
        theme.background(ctx, WIDTH, HEIGHT);
        
        ctx.save();
        ctx.font = 'bold 160px "Roboto Mono"';
        ctx.fillStyle = palette.watermark;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.translate(WIDTH / 2, HEIGHT / 2);
        ctx.rotate(-Math.PI / 4);
        ctx.fillText('WARMABLON', 0, 0);
        ctx.restore();

        theme.decorations(ctx, WIDTH, HEIGHT);
        canvases.push(canvas);
        return [canvas, ctx];
    };

    let [canvas, ctx] = createNewCanvas();
    let y = PADDING;
    
    const lines = text.split('\n');

    for (const line of lines) {
        if (y + font.lineHeight > MAX_TEXT_HEIGHT && line.trim() !== '') {
            [canvas, ctx] = createNewCanvas();
            y = PADDING;
        }

        if (line.trim() === '') {
            y += font.lineHeight * 0.5;
            continue;
        }

        let cleanLine = line;
        let headingLevel = 0;
        const fontName = theme.font.regular.split(' ').slice(1).join(' ') || 'Inter';

        if (line.startsWith('### ')) { headingLevel = 3; cleanLine = line.substring(4); }
        else if (line.startsWith('## ')) { headingLevel = 2; cleanLine = line.substring(3); }
        else if (line.startsWith('# ')) { headingLevel = 1; cleanLine = line.substring(2); }

        if (headingLevel > 0) {
            const headingSize = font.size + (4 - headingLevel) * 10;
            const headingLineHeight = headingSize * 1.5;
            const headingFont = `bold ${headingSize}px ${fontName}`;
            
            ctx.fillStyle = palette.accent1;
            ctx.fillRect(PADDING - 20, y - 10, TEXT_WIDTH + 40, headingLineHeight + 5);

            const words = cleanLine.split(' ');
            let tempLine = '';
            for (const word of words) {
                ctx.font = headingFont;
                const testLine = tempLine + word + ' ';
                if (ctx.measureText(testLine).width > TEXT_WIDTH && tempLine !== '') {
                    if (y + headingLineHeight > MAX_TEXT_HEIGHT) { [canvas, ctx] = createNewCanvas(); y = PADDING; }
                    ctx.font = headingFont;
                    ctx.fillStyle = theme.name === 'MYSTICAL' ? '#020308' : palette.text;
                    ctx.textBaseline = 'top';
                    ctx.fillText(tempLine.trim(), PADDING, y);
                    y += headingLineHeight;
                    tempLine = word + ' ';
                } else {
                    tempLine = testLine;
                }
            }
            if (tempLine.trim()) {
                if (y + headingLineHeight > MAX_TEXT_HEIGHT) { [canvas, ctx] = createNewCanvas(); y = PADDING; }
                 ctx.font = headingFont;
                 ctx.fillStyle = theme.name === 'MYSTICAL' ? '#020308' : palette.text;
                 ctx.textBaseline = 'top';
                 ctx.fillText(tempLine.trim(), PADDING, y);
                 y += headingLineHeight;
            }
            y += font.lineHeight * 0.5;
            continue;
        }
        
        const words = cleanLine.split(' ');
        let currentX = PADDING;
        
        for (const word of words) {
            let currentFont = font.regular;
            let currentColor = palette.text;
            let cleanWord = word;
            
            if (word.startsWith('**') && word.endsWith('**') && word.length > 4) {
                currentFont = font.bold;
                currentColor = palette.highlight;
                cleanWord = word.substring(2, word.length - 2);
            } else if (word.startsWith('*') && word.endsWith('*') && word.length > 2) {
                currentFont = font.italic;
                currentColor = palette.highlight;
                cleanWord = word.substring(1, word.length - 1);
            }
            
            ctx.font = currentFont;
            const measuredWord = cleanWord + ' ';
            const wordWidth = ctx.measureText(measuredWord).width;

            if (currentX + wordWidth > WIDTH - PADDING && currentX > PADDING) {
                currentX = PADDING;
                y += font.lineHeight;
                if (y + font.lineHeight > MAX_TEXT_HEIGHT) {
                    [canvas, ctx] = createNewCanvas();
                    y = PADDING;
                }
            }
            
            ctx.font = currentFont;
            ctx.fillStyle = currentColor;
            ctx.textBaseline = 'top';
            ctx.fillText(cleanWord, currentX, y);
            currentX += ctx.measureText(measuredWord).width;
        }
        y += font.lineHeight;
    }
    
    canvases.forEach((c, index) => {
        const pageCtx = c.getContext('2d')!;
        pageCtx.font = '24px "Roboto Mono"';
        pageCtx.fillStyle = palette.subtle;
        pageCtx.textAlign = 'center';
        pageCtx.textBaseline = 'bottom';
        pageCtx.fillText(`${index + 1} / ${canvases.length}`, WIDTH / 2, HEIGHT - PADDING / 2);
    });

    return canvases.map(c => c.toDataURL('image/png'));
}


async function initializeApp() {
    const memory = await loadMemory();
    setState(() => ({ 
        messages: loadMessages(memory),
        memorySummary: memory 
    }));
    
    const canvas = document.getElementById('background-canvas') as HTMLCanvasElement;
    if (canvas) {
        visuals = new Visuals(canvas);
        setVisualsInstance(visuals);
        visuals.init();
        visuals.animate();
    }
}

initializeApp();