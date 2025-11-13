import { runWhisperCli } from "./main.js";
import path from 'path';
import { app } from "electron";

export async function runAudioTest(): Promise<boolean> {
    try {
        const audioPath = path.resolve(app.getAppPath(), 'whisper.cpp/samples/jfk.wav');
        const expectedTranscription = "And so, my fellow Americans, ask not what your country can do for you, ask what you can do for your country.";
        
        console.log("Running audio test...");
        const transcription = await runWhisperCli(audioPath);
        
        // Clean up transcription for comparison
        const cleanedTranscription = transcription.trim().replace(/[.,]/g, '');
        const cleanedExpectedTranscription = expectedTranscription.trim().replace(/[.,]/g, '');

        console.log("Expected:", cleanedExpectedTranscription);
        console.log("Got:", cleanedTranscription);
        
        if (cleanedTranscription === cleanedExpectedTranscription) {
            console.log("Audio test passed!");
            return true;
        } else {
            console.error("Audio test failed: Transcription does not match expected output.");
            return false;
        }
    } catch (error) {
        console.error("Error running audio test:", error);
        return false;
    }
}
