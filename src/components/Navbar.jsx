import { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Menu, X, ArrowUpRight } from 'lucide-react';
const navLinks = [
    { label: 'Projects', href: '#projects' },
    { label: 'Summary', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Work Experience', href: '#experience' },
    { label: 'Leadership', href: '#leadership' },
];
export default function Navbar({ darkMode, toggleDarkMode }) {
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('#home');
    const [mobileOpen, setMobileOpen] = useState(false);
    const navRef = useRef(null), toggleRef = useRef(null);
    useEffect(() => {
        let frame;
        const update = () => {
            frame = null; setScrolled(window.scrollY > 20);
            let current = '#home';
            for (const link of [...navLinks, { href: '#contact' }]) {
                const section = document.getElementById(link.href.slice(1));
                if (section && section.getBoundingClientRect().top <= 160) current = link.href;
            }
            setActiveSection(current);
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        update(); window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule); window.addEventListener('portfolio:ready', schedule);
        return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); window.removeEventListener('portfolio:ready', schedule); };
    }, []);
    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 1024px)');
        const close = () => { if (desktop.matches) setMobileOpen(false); };
        desktop.addEventListener('change', close); return () => desktop.removeEventListener('change', close);
    }, []);
    useEffect(() => {
        if (!mobileOpen) return;
        const onKey = e => { if (e.key === 'Escape') { setMobileOpen(false); toggleRef.current?.focus(); } };
        const onPointer = e => { if (!navRef.current?.contains(e.target)) setMobileOpen(false); };
        document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onPointer);
        return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
    }, [mobileOpen]);
    return <nav ref={navRef} aria-label="Primary navigation" className={`site-nav ${scrolled || mobileOpen ? 'is-scrolled' : ''}`} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMobileOpen(false); }}>
        <div className="site-container nav-inner">
            <a href="#home" className="site-wordmark" aria-label="Ahmad Al-Nazer, home" onClick={() => setMobileOpen(false)}>Ahmad Al-Nazer<span aria-hidden="true">.</span></a>
            <div className="desktop-nav">{navLinks.map(link => <a key={link.href} href={link.href} aria-current={activeSection === link.href ? 'location' : undefined}>{link.label}</a>)}</div>
            <div className="nav-actions">
                <button type="button" className="icon-button" aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'} aria-pressed={darkMode} onClick={toggleDarkMode}>{darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>
                <a href="#contact" className="nav-contact">Let’s connect <ArrowUpRight size={16} aria-hidden="true" /></a>
                <button ref={toggleRef} type="button" className="icon-button mobile-toggle" aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMobileOpen(open => !open)}>{mobileOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}</button>
            </div>
        </div>
        <div id="mobile-navigation" hidden={!mobileOpen} className="mobile-navigation"><div className="site-container">{[...navLinks, { label: 'Certifications', href: '#awards' }, { label: 'Contact', href: '#contact' }].map(link => <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)} aria-current={activeSection === link.href ? 'location' : undefined}>{link.label}<ArrowUpRight size={17} aria-hidden="true" /></a>)}</div></div>
    </nav>;
}
