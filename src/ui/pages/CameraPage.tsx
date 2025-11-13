import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export function CameraPage() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
    const [transcriptions, setTranscriptions] = useState<string[]>([]);

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        const enableStreamAndRecorder = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.onloadedmetadata = () => {
                        videoRef.current?.play();
                    };
                }

                const recorder = new MediaRecorder(stream);
                recorder.ondataavailable = (event) => {
                    setAudioChunks((prev) => [...prev, event.data]);
                };
                setMediaRecorder(recorder);

                recorder.start(2000); // Start recording and collect data every 2 seconds

                intervalId = setInterval(() => {
                    if (recorder.state === "recording") {
                        recorder.stop();
                    }
                    recorder.start(2000);
                }, 2000);

            } catch (err) {
                console.error("Error accessing camera or microphone:", err);
                setError("Could not access the camera or microphone. Please check permissions.");
            }
        };

        enableStreamAndRecorder();

        // Cleanup function to stop the camera and recorder when the component unmounts
        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                const tracks = stream.getTracks();
                tracks.forEach(track => track.stop());
            }
            if (mediaRecorder && mediaRecorder.state !== "inactive") {
                mediaRecorder.stop();
            }
            clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        if (audioChunks.length > 0) {
            const processAudioChunk = async () => {
                const chunk = audioChunks[0];
                const arrayBuffer = await chunk.arrayBuffer();
                try {
                    // Send the audio chunk to the main process for transcription
                    await window.electron.transcribeAudioChunk(arrayBuffer);
                } catch (error) {
                    console.error("Error sending audio chunk for transcription:", error);
                }
                setAudioChunks((prev) => prev.slice(1)); // Remove the processed chunk
            };
            processAudioChunk();
        }
    }, [audioChunks]);

    useEffect(() => {
        const unsubscribe = window.electron.onTranscriptionResult((result) => {
            setTranscriptions((prev) => [...prev, result]);
        });

        return () => {
            unsubscribe();
        };
    }, []);

    return (
        <div className="flex items-center justify-center w-screen h-screen bg-black text-white relative overflow-hidden">
            {error && <p className="text-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 p-4 bg-black bg-opacity-75 rounded-lg">{error}</p>}
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
            <Link to="/" className="absolute bottom-4 left-1/2 -translate-x-1/2 p-2 bg-gray-700 rounded z-10">Go back home</Link>
            <div className="absolute bottom-16 left-0 w-full p-4 bg-white bg-opacity-75 text-black z-10 max-h-1/4 overflow-y-auto">
                {transcriptions.map((transcription, index) => (
                    <p key={index}>{transcription}</p>
                ))}
            </div>
        </div>
    );
}