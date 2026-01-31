import { useState, useCallback } from 'react';
import type { Caption } from '../types';

export const useSpeechToText = () => {
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const transcribeAudio = useCallback(async (audioUrl: string): Promise<Caption[]> => {
        // Suppress unused warnings for demo
        console.log("Transcribing:", audioUrl, isListening, error);
        setIsListening(true);
        setError(null);

        // Fallback/Simulated Transcriptions for Demo
        return new Promise((resolve) => {
            setTimeout(() => {
                setIsListening(false);
                resolve([
                    { id: '1', start: 0, end: 2, text: "Welcome to GreenScreen Captions!" },
                    { id: '2', start: 2.5, end: 5, text: "Generating professional styled videos." },
                    { id: '3', start: 5.5, end: 8, text: "Customize everything in real-time." }
                ]);
            }, 2000);
        });
    }, [isListening, error]);

    return { transcribeAudio, isListening, error };
};
