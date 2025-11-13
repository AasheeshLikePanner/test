import { useState, useRef } from 'react';

// Declare the electronAPI on the Window interface
declare global {
    interface Window {
        electronAPI: {
            saveTempAudio: (audioBuffer: ArrayBuffer) => Promise<string>;
            transcribeAudio: (audioPath: string) => Promise<string>;
            transcribeTestFile: (filePath: string) => Promise<string>; // Added for testing
        };
    }
}

export function MicRecorder() {
    const [text, setText] = useState('');
    const [recording, setRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<BlobPart[]>([]);

    const TEST_AUDIO_PATH = '/Users/aniket/Documents/webdev/project/Vite-Electron-Template/english.wav'; // Updated to .wav

    async function startRecording() {
        console.log("MicRecorder: Starting recording...");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = []; // Clear previous chunks
            setText(''); // Clear previous transcription
            setIsTranscribing(false); // Reset transcribing status

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    audioChunksRef.current.push(e.data);
                    console.log(`MicRecorder: Audio data available, chunk size: ${e.data.size}`);
                }
            };

            mediaRecorderRef.current.onstop = async () => {
                console.log("MicRecorder: Recording stopped. Processing audio...");
                setIsTranscribing(true); // Set transcribing status
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const arrayBuffer = await audioBlob.arrayBuffer();
                console.log(`MicRecorder: Audio blob created with size: ${audioBlob.size}`);

                try {
                    console.log("MicRecorder: Invoking saveTempAudio with ArrayBuffer...");
                    const audioPath = await window.electronAPI.saveTempAudio(arrayBuffer);
                    console.log(`MicRecorder: Temporary audio saved at: ${audioPath}`);

                    console.log("MicRecorder: Invoking transcribeAudio...");
                    const transcript = await window.electronAPI.transcribeAudio(audioPath);
                    const trimmedTranscript = transcript.trim();
                    console.log(`MicRecorder: Transcription received: "${trimmedTranscript}"`);
                    setText(trimmedTranscript);
                } catch (error) {
                    console.error("MicRecorder: Error during transcription:", error);
                    setText(`Error: ${error instanceof Error ? error.message : String(error)}`);
                } finally {
                    setIsTranscribing(false); // Reset transcribing status
                }
            };

            mediaRecorderRef.current.start();
            setRecording(true);
            console.log("MicRecorder: Recording started successfully.");
        } catch (err) {
            console.error("MicRecorder: Error accessing microphone:", err);
            setText(`Error accessing microphone: ${err instanceof Error ? err.message : String(err)}`);
        }
    }

    function stopRecording() {
        console.log("MicRecorder: Stop recording button pressed.");
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            setRecording(false);
            console.log("MicRecorder: MediaRecorder stop method called.");
        }
    }

    async function transcribeTestFile() {
        console.log("MicRecorder: Invoking transcribeTestFile with:", TEST_AUDIO_PATH);
        setText(''); // Clear previous transcription
        setIsTranscribing(true); // Set transcribing status
        try {
            const transcript = await window.electronAPI.transcribeTestFile(TEST_AUDIO_PATH);
            const trimmedTranscript = transcript.trim();
            console.log(`MicRecorder: Test file transcription received: "${trimmedTranscript}"`);
            setText(trimmedTranscript);
        } catch (error) {
            console.error("MicRecorder: Error during test file transcription:", error);
            setText(`Error: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsTranscribing(false); // Reset transcribing status
        }
    }

    return (
        <div className="p-4 flex flex-col items-center">
            <button
                onClick={recording ? stopRecording : startRecording}
                className={`px-4 py-2 rounded ${recording ? 'bg-red-500' : 'bg-blue-500'} text-white`}
            >
                {recording ? 'Stop Recording' : 'Start Recording'}
            </button>
            <button
                onClick={transcribeTestFile}
                className="mt-4 px-4 py-2 rounded bg-green-500 text-white"
                disabled={recording || isTranscribing} // Disable if recording or transcribing
            >
                Transcribe Test File
            </button>
            <p className="mt-4 text-lg text-white">
                {isTranscribing ? 'Transcribing...' : text}
            </p>
        </div>
    );
}