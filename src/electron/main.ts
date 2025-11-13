import { app, BrowserWindow, ipcMain } from "electron"
import { ipcMainHandle, isDev } from "./util.js";
import { getPreloadPath, getUIPath, getIconPath } from "./pathResolver.js";
import { getStaticData, pollResources } from "./test.js";
import dotenv from "dotenv";
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os'; // Import os module for temporary directory

dotenv.config();

const PORT = process.env.PORT;
if (!PORT) throw new Error("PORT env variable is not set");

// Helper function to run whisper-cli
export async function runWhisperCli(audioPath: string): Promise<string> {
    const scriptPath = path.resolve(app.getAppPath(), 'src/electron/transcribe.py');

    console.log(`Main: Python script path: ${scriptPath}`);

    if (!fs.existsSync(scriptPath)) {
        const errorMessage = `Python script not found at: ${scriptPath}`;
        console.error(`Main: ${errorMessage}`);
        throw new Error(errorMessage);
    }
    if (!fs.existsSync(audioPath)) {
        const errorMessage = `Audio file not found at: ${audioPath}`;
        console.error(`Main: ${errorMessage}`);
        throw new Error(errorMessage);
    }

    return new Promise((resolve, reject) => {
        const result: string[] = [];
        const errorOutput: string[] = [];

        console.log(`Main: Spawning python process with command: python3 ${scriptPath} ${audioPath}`);
        const process = spawn('python3', [
            scriptPath,
            audioPath,
        ]);

        process.stdout.on('data', data => {
            const output = data.toString();
            console.log('Main: Python stdout:', output);
            result.push(output);
        });
        process.stderr.on('data', err => {
            const error = err.toString();
            console.error('Main: Python stderr:', error);
            errorOutput.push(error);
        });

        process.on('close', (code) => {
            console.log(`Main: Python process closed with code: ${code}`);
            if (code === 0) {
                resolve(result.join(''));
            } else {
                reject(new Error(`Python process exited with code ${code}: ${errorOutput.join('')}`));
            }
        });

        process.on('error', (err) => {
            console.error(`Main: Failed to start Python process: ${err.message}`);
            reject(new Error(`Failed to start Python process: ${err.message}`));
        });
    });
}


app.on("ready", () => {
    const preloadPath = getPreloadPath();
    console.log(`Main: Preload script path: ${preloadPath}`); // Added log

    if (!fs.existsSync(preloadPath)) {
        console.error(`Main: ERROR: Preload script not found at: ${preloadPath}`);
        // You might want to throw an error or handle this more gracefully
        // For now, we'll just log and continue, but the app might not work as expected.
    } else {
        console.log(`Main: Preload script found at: ${preloadPath}`);
    }

    const mainWindow = new BrowserWindow({
        // Shouldn't add contextIsolate or nodeIntegration because of security vulnerabilities
        webPreferences: {
            preload: preloadPath, // Use the logged path
            contextIsolation: true, // Ensure context isolation is true for security
            nodeIntegration: false, // Ensure node integration is false for security
        }
        , icon: getIconPath()
    });

    if (isDev()) mainWindow.loadURL(`http://localhost:${PORT}`)
    else mainWindow.loadFile(getUIPath());

    pollResources(mainWindow);

    ipcMainHandle("getStaticData", () => {
        return getStaticData();
    })



    // Handler for saving temporary audio file
    ipcMain.handle('save-temp-audio', async (event, audioArrayBuffer: ArrayBuffer) => { // Changed to ArrayBuffer
        console.log("Main: save-temp-audio invoked.");
        console.log(`Main: Received audioArrayBuffer byteLength: ${audioArrayBuffer.byteLength}`);
        const tempDir = os.tmpdir();
        const tempFilePath = path.join(tempDir, `audio-${Date.now()}.wav`);
        try {
            const audioBuffer = Buffer.from(audioArrayBuffer); // Convert ArrayBuffer to Buffer
            fs.writeFileSync(tempFilePath, audioBuffer);
            console.log(`Main: Temporary audio saved at: ${tempFilePath}`);
            return tempFilePath;
        } catch (error) {
            console.error("Main: Error saving temporary audio:", error);
            throw error;
        }
    });

    // Handler for transcribing audio using whisper.cpp
    ipcMain.handle('transcribe-audio', async (event, audioPath: string) => {
        console.log(`Main: transcribe-audio invoked for audioPath: ${audioPath}`);
        return runWhisperCli(audioPath);
    });

    // New handler for transcribing a specific test file
    ipcMain.handle('transcribe-test-file', async (event, filePath: string) => {
        console.log(`Main: transcribe-test-file invoked for filePath: ${filePath}`);
        return runWhisperCli(filePath);
    });

    // Handler for transcribing audio chunks from the renderer process
    ipcMain.handle('transcribe-audio-chunk', async (event, audioArrayBuffer: ArrayBuffer) => {
        console.log("Main: transcribe-audio-chunk invoked.");
        const tempDir = os.tmpdir();
        const tempFilePath = path.join(tempDir, `audio-chunk-${Date.now()}.wav`);
        try {
            const audioBuffer = Buffer.from(audioArrayBuffer);
            fs.writeFileSync(tempFilePath, audioBuffer);
            console.log(`Main: Temporary audio chunk saved at: ${tempFilePath}`);

            const transcription = await runWhisperCli(tempFilePath);
            console.log(`Main: Transcription result: ${transcription}`);

            // Send transcription result back to the renderer
            mainWindow.webContents.send('transcription-result', transcription);

            // Clean up the temporary file
            fs.unlinkSync(tempFilePath);

            return transcription;
        } catch (error) {
            console.error("Main: Error transcribing audio chunk:", error);
            // Send error back to renderer if needed
            const errorMessage = error instanceof Error ? error.message : String(error);
            mainWindow.webContents.send('transcription-error', errorMessage);
            throw error;
        }
    });


})
