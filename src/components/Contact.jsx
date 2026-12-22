import Booking from './Booking';
import { useRef, useState } from 'react';
import { ArrowUpRight, Calendar, CheckCircle2, Mail, Phone, Send } from 'lucide-react';
import { personalInfo } from '../data/knowledgeBase';
import { isLocalPreview, submitContact } from '../lib/contact';
const emptyForm = { name: '', email: '', subject: '', message: '' };
export default function Contact() {
    const [booking, setBooking] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [status, setStatus] = useState('');
    const bookingButton = useRef(null);
    const submitting = useRef(false);
    const preview = import.meta.env.DEV || isLocalPreview(window.location.hostname);
    const handleSubmit = async e => {
        e.preventDefault();
        if (preview) { setStatus('preview'); return; }
        if (submitting.current) return;
        submitting.current = true; setStatus('sending');
        try { await submitContact(new FormData(e.target)); setStatus('success'); setFormData(emptyForm); }
        catch { setStatus('error'); }
        finally { submitting.current = false; }
    };
    const update = e => setFormData(data => ({ ...data, [e.target.name]: e.target.value }));
    return <section id="contact" className="site-section contact-section"><div className={`site-container contact-grid${booking ? " booking-open" : ""}`}>
        <div className="contact-copy"><p className="eyebrow">Let’s connect</p><h2 className="section-heading">Your next AI challenge.<br /><span>Let’s talk.</span></h2><p className="section-intro">Hiring for an AI / ML engineering role, building an AI product, or exploring a technical collaboration? I’d like to hear what you’re working on.</p>
            <a className="contact-email" href={personalInfo.socialLinks.email}><Mail size={20} aria-hidden="true" /><span>{personalInfo.email}</span><ArrowUpRight size={20} aria-hidden="true" /></a>
            <div className="contact-links"><button ref={bookingButton} type="button" className="text-link" aria-expanded={booking} onClick={() => {
                setBooking(true);
                requestAnimationFrame(() => {
                    const panel = document.getElementById('booking');
                    panel?.focus({ preventScroll:true });
                    panel?.scrollIntoView({ block:'start' });
                });
            }}><Calendar size={17} aria-hidden="true" /> Book a 30-minute conversation</button><a href={personalInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-link">Connect on LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a></div>
            <a className="text-link contact-phone" href={personalInfo.socialLinks.phone}><Phone size={17} aria-hidden="true" /> {personalInfo.phone}</a>
            <p className="contact-location">Based in Amman, Jordan · Arabic Native · English Fluent</p>
        </div>
        {booking && <Booking onClose={() => {
            setBooking(false);
            bookingButton.current?.focus();
        }} onRequest={when => {
            setBooking(false);
            setStatus('');
            setFormData(data => ({ ...data, subject:data.subject || '30-minute conversation',
                message:'Preferred meeting time: ' + when + '\n' + data.message.replace(/^Preferred meeting time: .*\n/, '') }));
            requestAnimationFrame(() => document.getElementById('contact-name')?.focus());
        }} />}
        <form hidden={booking} name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={handleSubmit} className="contact-form">
            <input type="hidden" name="form-name" value="contact" /><div hidden><label>Leave this empty<input name="bot-field" tabIndex={-1} autoComplete="off" /></label></div>
            <h3>Start a conversation</h3><p className="form-intro">A little context is a great place to start.</p>
            <fieldset disabled={status === 'sending'}><legend className="sr-only">Your contact details and message</legend>
                <div className="form-row"><div className="form-field"><label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" autoComplete="name" maxLength={100} required value={formData.name} onChange={update} placeholder="Name" /></div><div className="form-field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required value={formData.email} onChange={update} placeholder="you@company.com" /></div></div>
                <div className="form-field"><label htmlFor="contact-subject">Subject <span>(optional)</span></label><input id="contact-subject" name="subject" maxLength={200} value={formData.subject} onChange={update} placeholder="AI engineering opportunity, project, or idea" /></div>
                <div className="form-field"><label htmlFor="contact-message">Your message</label><textarea id="contact-message" name="message" maxLength={5000} required rows={4} value={formData.message} onChange={update} placeholder="Tell me a little about the role or project…" /></div>
                <button className="button-primary" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}<Send size={16} aria-hidden="true" /></button>
            </fieldset>
            {preview && status !== 'preview' && <p className="form-note">Local preview: use the email link to get in touch.</p>}
            <div role="status" aria-live="polite" aria-atomic="true">
                {status === 'success' && <p className="form-feedback"><CheckCircle2 size={18} aria-hidden="true" /> Your message has been submitted. Thank you for reaching out.</p>}
                {status === 'error' && <p className="form-feedback error">Your message could not be confirmed. Your draft is still here. <a href={personalInfo.socialLinks.email}>Email me directly</a>.</p>}
                {status === 'preview' && <p className="form-feedback">This preview cannot send messages. <a href={personalInfo.socialLinks.email}>Email me directly</a>.</p>}
            </div>
        </form>
    </div></section>;
}
