import { contextBridge, ipcRenderer } from 'electron';

console.log("Preload script loaded and executing!"); // Added log

contextBridge.exposeInMainWorld('electron', {
    saveTempAudio: (audioBuffer: ArrayBuffer) => ipcRenderer.invoke('save-temp-audio', audioBuffer),
    transcribeAudio: (audioPath: string) => ipcRenderer.invoke('transcribe-audio', audioPath),
    transcribeTestFile: (filePath: string) => ipcRenderer.invoke('transcribe-test-file', filePath),
    transcribeAudioChunk: (audioArrayBuffer: ArrayBuffer) => ipcRenderer.invoke('transcribe-audio-chunk', audioArrayBuffer),
    onTranscriptionResult: (callback: (result: string) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, result: string) => callback(result);
        ipcRenderer.on('transcription-result', handler);
        return () => {
            ipcRenderer.removeListener('transcription-result', handler);
        };
    },
});
