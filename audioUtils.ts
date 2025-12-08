/**
 * Decodes a base64 string into a Uint8Array.
 * @param base64 The base64 encoded string.
 * @returns A Uint8Array containing the decoded binary data.
 */
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a Uint8Array into a base64 string.
 * This implementation is optimized for performance with large arrays.
 * @param bytes The Uint8Array to encode.
 * @returns A base64 encoded string.
 */
export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}


/**
 * Decodes raw PCM audio data into an AudioBuffer that can be played by the Web Audio API.
 * This is used to process the audio output from the Gemini Live API.
 * @param data The raw PCM audio data as a Uint8Array.
 * @param ctx The AudioContext to use for creating the buffer.
 * @param sampleRate The sample rate of the audio (e.g., 24000 for Gemini output).
 * @param numChannels The number of audio channels (typically 1 for mono).
 * @returns A promise that resolves with the decoded AudioBuffer.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  // The raw data is 16-bit PCM, so we create a Int16Array view on the buffer.
  const dataInt16 = new Int16Array(data.buffer);
  
  // Calculate the number of frames.
  const frameCount = dataInt16.length / numChannels;
  
  // Create an empty AudioBuffer with the correct dimensions.
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  // Fill the AudioBuffer with the sample data, converting from 16-bit integer to float (-1.0 to 1.0).
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Creates a WAV file Blob from raw PCM audio data.
 * @param pcmData The raw 16-bit PCM data.
 * @param sampleRate The sample rate of the audio.
 * @param numChannels The number of channels.
 * @param bitsPerSample The number of bits per sample (e.g., 16).
 * @returns A Blob representing the WAV file.
 */
export function createWavBlob(pcmData: Uint8Array, sampleRate: number, numChannels: number, bitsPerSample: number): Blob {
    const dataView = new DataView(new ArrayBuffer(44 + pcmData.length));
    
    const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
            dataView.setUint8(offset + i, str.charCodeAt(i));
        }
    };

    // RIFF identifier
    writeString(0, 'RIFF');
    // file length
    dataView.setUint32(4, 36 + pcmData.length, true);
    // RIFF type
    writeString(8, 'WAVE');
    // format chunk identifier
    writeString(12, 'fmt ');
    // format chunk length
    dataView.setUint32(16, 16, true);
    // sample format (raw PCM)
    dataView.setUint16(20, 1, true);
    // channel count
    dataView.setUint16(22, numChannels, true);
    // sample rate
    dataView.setUint32(24, sampleRate, true);
    // byte rate (sample rate * block align)
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    dataView.setUint32(28, byteRate, true);
    // block align (channel count * bytes per sample)
    const blockAlign = numChannels * (bitsPerSample / 8);
    dataView.setUint16(32, blockAlign, true);
    // bits per sample
    dataView.setUint16(34, bitsPerSample, true);
    // data chunk identifier
    writeString(36, 'data');
    // data chunk length
    dataView.setUint32(40, pcmData.length, true);

    // Write the PCM data
    for (let i = 0; i < pcmData.length; i++) {
        dataView.setUint8(44 + i, pcmData[i]);
    }

    return new Blob([dataView], { type: 'audio/wav' });
}