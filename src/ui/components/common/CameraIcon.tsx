import { Camera } from "phosphor-react";
import { Link } from "react-router-dom";

export function CameraIcon() {
    return (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2">
            <Link to="/camera">
                <Camera size={48} />
            </Link>
        </div>
    );
}