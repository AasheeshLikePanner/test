
import { useState } from 'react';
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
    const [theme, setTheme] = useState('dark');

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
        document.documentElement.classList.toggle('dark');
    }

    return (
        <Button onClick={toggleTheme} className='mb-10 mt-5 cursor-pointer' variant="outline">
            Toggle Theme
        </Button>
    );
}
