import { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Footer from './components/Footer';
import HashNavigation from './components/HashNavigation';

// Sections below the fold load on demand.
const About = lazy(() => import('./components/About'));
const Skills = lazy(() => import('./components/Skills'));
const Experience = lazy(() => import('./components/Experience'));
const Projects = lazy(() => import('./components/Projects'));
const Education = lazy(() => import('./components/Education'));
const Leadership = lazy(() => import('./components/Leadership'));
const TEDJourney = lazy(() => import('./components/TEDJourney'));
const Awards = lazy(() => import('./components/Awards'));
const Contact = lazy(() => import('./components/Contact'));
const AskAhmad = lazy(() => import('./components/AskAhmad'));

function App() {
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            try {
                const saved = localStorage.getItem('darkMode');
                if (saved === 'true' || saved === 'false') return saved === 'true';
            } catch { /* Use the system preference when storage is unavailable. */ }
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    }, [darkMode]);

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const syncTheme = () => {
            try {
                const saved = localStorage.getItem('darkMode');
                setDarkMode(saved === 'true' || saved === 'false' ? saved === 'true' : media.matches);
            } catch { setDarkMode(media.matches); }
        };
        const onStorage = event => { if (event.key === 'darkMode' || event.key === null) syncTheme(); };
        media.addEventListener('change', syncTheme);
        window.addEventListener('storage', onStorage);
        return () => {
            media.removeEventListener('change', syncTheme);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const toggleDarkMode = () => {
        const next = !darkMode;
        setDarkMode(next);
        try { localStorage.setItem('darkMode', String(next)); } catch { /* Theme still works without storage. */ }
    };

    return (
        <MotionConfig reducedMotion="user">
        <div className="min-h-screen">
            <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
            <main id="main-content" tabIndex={-1}>
                <Hero />
                <Suspense fallback={
                    <div role="status" className="flex items-center justify-center gap-3 py-32">
                        <span className="sr-only">Loading portfolio sections...</span>
                        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                }>
                    <Projects />
                    <About />
                    <Skills />
                    <Experience />
                    <Awards />
                    <Education />
                    <Leadership />
                    <TEDJourney />
                    <Contact />
                    <HashNavigation />
                </Suspense>
            </main>
            <Footer />
            <Suspense fallback={null}><AskAhmad /></Suspense>
        </div>
        </MotionConfig>
    );
}

export default App;
