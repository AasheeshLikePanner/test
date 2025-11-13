
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { CameraPage } from "./pages/CameraPage";
import './App.css';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/camera" element={<CameraPage />} />
            </Routes>
        </Router>
    );
}

export default App;
