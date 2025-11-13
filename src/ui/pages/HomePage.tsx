import { ThemeToggle } from "../components/common/ThemeToggle";
import { ChatInput } from "../components/common/ChatInput";
import { CameraIcon } from "../components/common/CameraIcon";
import { MicRecorder } from "../components/common/MicRecorder"; // Import MicRecorder

export function HomePage() {
    return (
        <div className='text-center mt-5'>
            <ThemeToggle />
            <ChatInput />
            <MicRecorder /> {/* Add MicRecorder component */}
            <CameraIcon />
        </div>
    );
}