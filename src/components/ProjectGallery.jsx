import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, ExternalLink, X } from 'lucide-react';
import imageAssets from '../data/imageAssets.json';

export default function ProjectGallery({ title, screenshots }) {
    const [index, setIndex] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const dialogRef = useRef(null);
    const screenshot = screenshots[index];
    const changeImage = direction => setIndex(current => (current + direction + screenshots.length) % screenshots.length);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!isOpen) {
            if (dialog.open) dialog.close();
            return;
        }
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
            if (dialog.open) dialog.close();
        };
    }, [isOpen]);

    const navigation = (
        <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => changeImage(-1)} aria-label={`Previous screenshot for ${title}`} className="w-11 h-11 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronLeft className="w-4 h-4" /></button>
            <span className="text-xs tabular-nums text-slate-600 dark:text-slate-400">{index + 1} / {screenshots.length}</span>
            <button type="button" onClick={() => changeImage(1)} aria-label={`Next screenshot for ${title}`} className="w-11 h-11 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronRight className="w-4 h-4" /></button>
        </div>
    );

    return (
        <div className="border-b border-slate-200 dark:border-slate-800">
            <figure>
                <button type="button" onClick={() => setIsOpen(true)} aria-label={`Enlarge ${title}: ${screenshot.label}`} className="relative block w-full bg-slate-100 dark:bg-slate-800 group/screenshot">
                    <img src={imageAssets[screenshot.src]?.preview || screenshot.src} alt={screenshot.alt} width={screenshot.width} height={screenshot.height} loading="lazy" decoding="async" className="w-full aspect-[8/5] object-contain" />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg bg-slate-950/90 text-white px-3 py-2 shadow-sm"><Expand className="w-3.5 h-3.5" aria-hidden="true" /> Enlarge</span>
                </button>
                <figcaption className="px-5 pt-4 pb-3 bg-white dark:bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{screenshot.label}</p>
                        {navigation}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed" aria-live="polite">{screenshot.caption}</p>
                </figcaption>
            </figure>
            <div className="flex flex-wrap gap-2 px-5 pb-4 bg-white dark:bg-slate-900" role="group" aria-label={`${title} screenshot selection`}>
                {screenshots.map((item, itemIndex) => (
                    <button key={item.src} type="button" onClick={() => setIndex(itemIndex)} aria-label={`Show ${title}: ${item.label}`} aria-pressed={index === itemIndex} className={`min-h-11 w-16 sm:w-20 shrink-0 rounded-lg border-2 overflow-hidden transition-colors ${index === itemIndex ? 'border-blue-600 dark:border-blue-400' : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'}`}>
                        <img src={imageAssets[item.src]?.thumbnail || item.src} alt="" loading="lazy" decoding="async" width={item.width} height={item.height} className="w-full aspect-[8/5] object-contain bg-slate-100" />
                    </button>
                ))}
            </div>
            <dialog ref={dialogRef} onClose={() => setIsOpen(false)} onClick={event => { if (event.target === event.currentTarget) setIsOpen(false); }} onKeyDown={event => {
                if (event.key === 'ArrowLeft') { event.preventDefault(); changeImage(-1); }
                if (event.key === 'ArrowRight') { event.preventDefault(); changeImage(1); }
            }} aria-label={`${title} screenshots`} className="project-gallery-dialog w-[calc(100%-1.5rem)] max-w-7xl max-h-[92dvh] overflow-auto p-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    <div><p className="font-heading font-semibold">{title}</p><p className="text-xs text-slate-600 dark:text-slate-400">{screenshot.label}</p></div>
                    <button type="button" autoFocus onClick={() => setIsOpen(false)} aria-label="Close screenshot gallery" className="w-11 h-11 shrink-0 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></button>
                </div>
                {isOpen && <img src={screenshot.src} alt={screenshot.alt} width={screenshot.width} height={screenshot.height} className="block w-auto max-w-full h-auto mx-auto bg-slate-100" />}
                <div className="px-4 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 mb-4" aria-live="polite">{screenshot.caption}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        {navigation}
                        <a href={screenshot.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400"><ExternalLink className="w-4 h-4" aria-hidden="true" /> Open original image</a>
                    </div>
                </div>
            </dialog>
        </div>
    );
}
