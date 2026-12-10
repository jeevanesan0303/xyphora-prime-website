import 'react-international-phone/style.css';
import './Contact.css';

import { PhoneInput } from 'react-international-phone';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocation, Link } from 'react-router-dom';

import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
    Check,
    CheckCircle2,
    Mail,
    Phone,
    MapPin,
    MessageCircle
} from 'lucide-react';

import { usePublic } from '../../data/content';
import { serviceDefaults } from '../../data/services';
import { api } from '../../lib/api';

import {
    Eyebrow,
    FAQ,
    PageMeta
} from '../../components/SiteUI';


const initial = {
    name: '',
    email: '',
    company: '',
    phone: '',
    message: '',
    timeline: 'Exploring options',
    budget: 'Let’s discuss',
    consent: false,
    website: ''
};


function validateDetails(form) {
    const errors = {};

    if (!form.name.trim()) {
        errors.name = 'Please enter your name.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        errors.email = 'Enter a valid email address.';
    }

    if (form.phone) {
        const number = parsePhoneNumberFromString(form.phone);

        if (!number?.isValid()) {
            errors.phone = 'Enter a valid phone number for your country.';
        }
    }

    return errors;
}


export default function ContactPage() {

    const reduced = useReducedMotion();

    const [touched, setTouched] = useState({});
    const [dialCode, setDialCode] = useState("94");

    const touch = key => setTouched(old => ({
        ...old,
        [key]: true
    }));

    const loc = useLocation();

    const requested = new URLSearchParams(
        loc.search
    ).get('service');

    const [selected, setSelected] = useState(
        requested ? [requested] : []
    );

    const [form, setForm] = useState(initial);
    const [step, setStep] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);
    const [emailStatus, setEmailStatus] = useState(null);

    const { data, demo } = usePublic();

    const set = (k, v) => setForm(f => ({
        ...f,
        [k]: v
    }));

    const label = slug =>
        serviceDefaults.find(s => s.slug === slug)?.name || slug;

    const toggle = slug => setSelected(a =>
        a.includes(slug)
            ? a.filter(x => x !== slug)
            : [...a, slug]
    );

    const detailsErrors = validateDetails(form);

    const showError = key =>
        touched[key] && detailsErrors[key];


    async function submit(e) {
        e.preventDefault();

        setError('');

        if (step === 0) {
            if (!selected.length) {
                setError('Please select at least one service.');
                return;
            }

            setStep(1);
            return;
        }

        if (
            step >= 1 &&
            Object.keys(validateDetails(form)).length
        ) {
            setTouched({
                name: true,
                email: true,
                phone: true
            });

            setStep(1);
            return;
        }

        if (step === 1) {
            setStep(2);
            return;
        }

        if (demo) {
            setError(
                'This preview does not send enquiries. Use WhatsApp or email below to contact us.'
            );

            return;
        }

        if (!form.consent) {
            setError(
                'Please agree to be contacted about your enquiry.'
            );

            return;
        }

        setBusy(true);

        try {
            const message = [
                'Services: ' + selected.map(label).join(', '),
                'Company: ' + (form.company || 'Not supplied'),
                'Phone: ' + (form.phone || 'Not supplied'),
                'Timeline: ' + form.timeline,
                'Budget: ' + form.budget,
                'Contact permission: Granted',
                '',
                form.message
            ].join('\n');

            const live = (data.services || []).find(
                s => s.slug === selected[0]
            );

            const result = await api('/api/contact', {
                method: 'POST',
                body: {
                    name: form.name,
                    email: form.email.trim(),
                    message,
                    service_id: live?.id || null
                }
            });

            setEmailStatus(result.emailStatus);
            setDone(true);

        } catch (e) {
            setError(e.message);

        } finally {
            setBusy(false);
        }
    }


    const brief = [
        'Project enquiry for Xyphora Prime',
        'Services: ' + selected.map(label).join(', '),
        'Name: ' + form.name,
        'Email: ' + form.email.trim(),
        'Phone: ' + form.phone,
        'Company: ' + form.company,
        'Timeline: ' + form.timeline,
        'Budget: ' + form.budget,
        '',
        form.message
    ].join('\n');


    return (
        <>
            <PageMeta
                title="Contact Our IT Company in Jaffna"
                description="Contact Xyphora Prime in Jaffna, Sri Lanka, for professional website development, mobile applications, POS systems and custom IT solutions."
            />

            <main className="xp-contact-redesign">

                {/* ==========================================
                    HERO SECTION
                ========================================== */}

                <section className="xp-contact-hero">

                    <img
                        className="xp-contact-hero-image"
                        src={`${import.meta.env.BASE_URL}images/prime-office.webp`}
                        alt=""
                        fetchPriority="high"
                    />

                    <motion.div
                        className="xp-contact-hero-copy"
                        initial={
                            reduced
                                ? false
                                : { opacity: 0, y: 24 }
                        }
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: reduced ? 0 : 0.7
                        }}
                    >
                        <Eyebrow>
                            LET’S MAKE SOMETHING MATTER
                        </Eyebrow>

                        <h1>
                            A good conversation.
                            <br />
                            <em>An extraordinary start.</em>
                        </h1>

                        <p>
                            Big idea or early thought? We’d like to
                            hear it. Tell us a little about your next
                            chapter.
                        </p>

                        <div className="xp-contact-hero-actions">

                            <a href="#project-brief">
                                Start a project
                                <ArrowRight size={19} />
                            </a>

                            <a href="mailto:info@xyphoraprime.com">
                                Email our team
                                <ArrowUpRight size={19} />
                            </a>

                        </div>

                    </motion.div>

                </section>


                {/* ==========================================
                    CONTACT & PROJECT BRIEF SECTION
                ========================================== */}

                <section
                    className="wrap contact-layout section"
                    id="project-brief"
                >

                    {/* CONTACT SIDEBAR */}

                    <aside className="contact-sidebar">

                        <div className="contact-intro">

                            <span className="availability">
                                <i />
                                LET’S EXPLORE YOUR IDEA
                            </span>

                            <h2>
                                People first.
                                <br />
                                Technology next.
                            </h2>

                            <p>
                                Speak directly with the team. We’ll
                                understand the need, discuss what’s
                                possible and agree a useful next step.
                            </p>

                        </div>


                        {/* EMAIL CONTACT */}

                        <a
                            className="contact-method"
                            href="mailto:info@xyphoraprime.com"
                        >
                            <Mail size={22} />

                            <span>
                                Email us
                                <strong>
                                    info@xyphoraprime.com
                                </strong>
                            </span>

                            <ArrowUpRight size={18} />
                        </a>


                        {/* PHONE CONTACT */}

                        <a
                            className="contact-method"
                            href="tel:+94757233942"
                        >
                            <Phone size={22} />

                            <span>
                                Call us
                                <strong>
                                    +94 75 723 3942
                                </strong>
                            </span>

                            <ArrowUpRight size={18} />
                        </a>


                        {/* WHATSAPP CONTACT */}

                        <a
                            className="contact-method"
                            href="https://wa.me/94757233942"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MessageCircle size={22} />

                            <span>
                                Prefer a quick chat?
                                <strong>
                                    Connect on WhatsApp
                                </strong>
                            </span>

                            <ArrowUpRight size={18} />
                        </a>


                        {/* NEXT STEPS */}

                        <div className="next-steps">

                            <Eyebrow>
                                WHAT HAPPENS NEXT
                            </Eyebrow>

                            {[
                                'We review your brief.',
                                'We discuss scope and priorities.',
                                'You receive a clear proposal.'
                            ].map((t, i) => (
                                <p key={t}>
                                    <span>0{i + 1}</span>
                                    {t}
                                </p>
                            ))}

                        </div>

                    </aside>


                    {/* PROJECT BRIEF PANEL */}

                    <div className="brief-panel">

                        {done ? (

                            /* SUCCESS MESSAGE */

                            <div
                                className="success-panel"
                                role="status"
                            >
                                <CheckCircle2 size={54} />

                                <Eyebrow>
                                    YOUR NEXT CHAPTER HAS STARTED
                                </Eyebrow>

                                <h2>
                                    Brief received.
                                    <br />
                                    <em>Thank you.</em>
                                </h2>

                                <p>
                                    Your enquiry has been saved for our
                                    team to review.{' '}

                                    {emailStatus === 'accepted'
                                        ? 'An email notification has been accepted by our email provider.'
                                        : 'Automatic email notification is unavailable; you can also contact us directly using the details on this page.'}
                                </p>

                                <Link
                                    to="/work"
                                    className="button primary"
                                >
                                    Explore our work
                                    <ArrowUpRight size={18} />
                                </Link>

                            </div>

                        ) : (

                            <>

                                {/* BRIEF HEADER */}

                                <div className="brief-heading">
                                    <span>YOUR PROJECT BRIEF</span>
                                    <span>0{step + 1} / 03</span>
                                </div>


                                {/* STEP INDICATOR */}

                                <div className="step-track">

                                    {[
                                        'Your idea',
                                        'A few details',
                                        'Review & send'
                                    ].map((t, i) => (

                                        <div
                                            className={
                                                i <= step
                                                    ? 'active'
                                                    : ''
                                            }
                                            key={t}
                                        >
                                            <span>
                                                {i < step
                                                    ? <Check size={12} />
                                                    : i + 1}
                                            </span>

                                            {t}

                                        </div>

                                    ))}

                                </div>


                                {/* PROJECT BRIEF FORM */}

                                <form
                                    onSubmit={submit}
                                    noValidate={step === 1}
                                >

                                    {/* ==========================================
                                        STEP 01 — YOUR IDEA
                                    ========================================== */}

                                    {step === 0 && (

                                        <>
                                            <h2>
                                                What can we help
                                                <br />
                                                you create?
                                            </h2>

                                            <p>
                                                Select one or more services
                                                to get started.
                                            </p>


                                            {/* SERVICE SELECTION */}

                                            <div className="service-picker">

                                                {serviceDefaults.map(s => (

                                                    <button
                                                        type="button"
                                                        key={s.slug}
                                                        aria-pressed={
                                                            selected.includes(s.slug)
                                                        }
                                                        className={
                                                            selected.includes(s.slug)
                                                                ? 'selected'
                                                                : ''
                                                        }
                                                        onClick={() =>
                                                            toggle(s.slug)
                                                        }
                                                    >
                                                        {s.name}

                                                        <span>
                                                            {selected.includes(s.slug)
                                                                ? <Check size={16} />
                                                                : <ArrowUpRight size={16} />}
                                                        </span>

                                                    </button>

                                                ))}

                                            </div>


                                            {/* PROJECT DESCRIPTION */}

                                            <label>
                                                Tell us about your idea
                                                {' '}
                                                <span>*</span>

                                                <textarea
                                                    required
                                                    minLength={10}
                                                    maxLength={2800}
                                                    rows={5}
                                                    value={form.message}
                                                    onChange={e =>
                                                        set(
                                                            'message',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="What do you want to build? What should it help your business do?"
                                                />

                                            </label>

                                            <small className="field-help">
                                                A short description is enough.
                                                {' '}
                                                {form.message.length}/2800
                                            </small>

                                        </>

                                    )}


                                    {/* ==========================================
                                        STEP 02 — A FEW DETAILS
                                    ========================================== */}

                                    {step === 1 && (

                                        <>
                                            <h2>
                                                Let’s get to
                                                <br />
                                                know you.
                                            </h2>

                                            <p>
                                                A few details will help us
                                                prepare for the conversation.
                                            </p>


                                            {/* NAME & EMAIL */}

                                            <div className="form-row">

                                                <label>
                                                    Your name <span>*</span>

                                                    <input
                                                        required
                                                        maxLength={120}
                                                        placeholder="Enter your full name"
                                                        value={form.name}
                                                        onChange={e =>
                                                            set(
                                                                'name',
                                                                e.target.value
                                                            )
                                                        }
                                                        autoComplete="name"
                                                        onBlur={() =>
                                                            touch("name")
                                                        }
                                                        aria-invalid={
                                                            !!showError("name")
                                                        }
                                                    />

                                                    {showError("name") && (
                                                        <small
                                                            className="xp-field-error"
                                                            role="alert"
                                                        >
                                                            {detailsErrors.name}
                                                        </small>
                                                    )}

                                                </label>


                                                <label>
                                                    Email address <span>*</span>

                                                    <input
                                                        required
                                                        type="email"
                                                        maxLength={200}
                                                        placeholder="you@example.com"
                                                        value={form.email}
                                                        onChange={e =>
                                                            set(
                                                                'email',
                                                                e.target.value
                                                            )
                                                        }
                                                        autoComplete="email"
                                                        onBlur={() =>
                                                            touch("email")
                                                        }
                                                        aria-invalid={
                                                            !!showError("email")
                                                        }
                                                        aria-describedby={
                                                            showError("email")
                                                                ? "xp-email-error"
                                                                : undefined
                                                        }
                                                    />

                                                    {showError("email") && (
                                                        <small
                                                            id="xp-email-error"
                                                            className="xp-field-error"
                                                            role="alert"
                                                        >
                                                            {detailsErrors.email}
                                                        </small>
                                                    )}

                                                </label>

                                            </div>


                                            {/* COMPANY & PHONE NUMBER */}

                                            <div className="form-row">

                                                <label>
                                                    Company
                                                    {' '}
                                                    <small>(optional)</small>

                                                    <input
                                                        maxLength={160}
                                                        placeholder="Your company name"
                                                        value={form.company}
                                                        onChange={e =>
                                                            set(
                                                                'company',
                                                                e.target.value
                                                            )
                                                        }
                                                        autoComplete="organization"
                                                    />

                                                </label>


                                                {/* INTERNATIONAL PHONE INPUT */}

                                                <div className="xp-phone-field">

                                                    <label htmlFor="xp-contact-phone">
                                                        Phone
                                                        {' '}
                                                        <small></small>
                                                    </label>

                                                    <PhoneInput
                                                        defaultCountry="lk"
                                                        value={
                                                            form.phone ||
                                                            `+${dialCode}`
                                                        }
                                                        onChange={(value, meta) => {

                                                            const code =
                                                                meta.country.dialCode;

                                                            setDialCode(code);

                                                            const digits =
                                                                value.replace(/\D/g, '');

                                                            set(
                                                                'phone',
                                                                digits === code
                                                                    ? ''
                                                                    : `+${digits}`
                                                            );

                                                        }}
                                                        onBlur={() =>
                                                            touch('phone')
                                                        }
                                                        inputProps={{
                                                            id: 'xp-contact-phone',
                                                            autoComplete: 'tel',
                                                            inputMode: 'tel',
                                                            'aria-invalid':
                                                                !!showError('phone'),
                                                            'aria-describedby':
                                                                'xp-phone-help'
                                                        }}
                                                        className={
                                                            showError('phone')
                                                                ? 'xp-phone-invalid'
                                                                : ''
                                                        }
                                                    />

                                                    <small
                                                        id="xp-phone-help"
                                                        className={
                                                            showError('phone')
                                                                ? 'xp-field-error'
                                                                : 'field-help'
                                                        }
                                                    >
                                                        {showError('phone') ||
                                                            'Select your country and enter your phone number.'}
                                                    </small>

                                                </div>

                                            </div>


                                            {/* TIMELINE & BUDGET */}

                                            <div className="form-row">

                                                <label>
                                                    When are you thinking?

                                                    <select
                                                        value={form.timeline}
                                                        onChange={e =>
                                                            set(
                                                                'timeline',
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        {[
                                                            'Exploring options',
                                                            'Within 1 month',
                                                            'In 1–3 months',
                                                            'In 3–6 months',
                                                            'Flexible'
                                                        ].map(t => (
                                                            <option key={t}>
                                                                {t}
                                                            </option>
                                                        ))}

                                                    </select>

                                                </label>


                                                <label>
                                                    Budget range
                                                    {' '}
                                                    <small>(optional)</small>

                                                    <select
                                                        value={form.budget}
                                                        onChange={e =>
                                                            set(
                                                                'budget',
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        {[
                                                            'Let’s discuss',
                                                            'Under LKR 100,000',
                                                            'LKR 100,000–300,000',
                                                            'LKR 300,000–600,000',
                                                            'Above LKR 600,000'
                                                        ].map(t => (
                                                            <option key={t}>
                                                                {t}
                                                            </option>
                                                        ))}

                                                    </select>

                                                </label>

                                            </div>

                                            <p className="field-help">
                                                Your preferred date is a
                                                planning guide, not a confirmed
                                                delivery commitment.
                                            </p>

                                        </>

                                    )}


                                    {/* ==========================================
                                        STEP 03 — REVIEW & SEND
                                    ========================================== */}

                                    {step === 2 && (

                                        <>
                                            <h2>
                                                Looks like a
                                                <br />
                                                great beginning.
                                            </h2>

                                            <p>
                                                Review your details before
                                                sending your brief.
                                            </p>


                                            {/* BRIEF SUMMARY */}

                                            <div className="brief-summary">

                                                <dl>

                                                    <dt>Services</dt>

                                                    <dd>
                                                        {selected.map(label).join(', ')}
                                                    </dd>


                                                    <dt>Your details</dt>

                                                    <dd>
                                                        {form.name}
                                                        {' · '}
                                                        {form.email}

                                                        {form.company &&
                                                            ' · ' + form.company}

                                                        {form.phone &&
                                                            ' · ' + form.phone}
                                                    </dd>


                                                    <dt>Timing & budget</dt>

                                                    <dd>
                                                        {form.timeline}
                                                        {' · '}
                                                        {form.budget}
                                                    </dd>

                                                </dl>

                                                <p className="preserve-lines">
                                                    {form.message}
                                                </p>

                                            </div>


                                            {/* CONTACT CONSENT */}

                                            <label className="consent">

                                                <input
                                                    type="checkbox"
                                                    required
                                                    checked={form.consent}
                                                    onChange={e =>
                                                        set(
                                                            'consent',
                                                            e.target.checked
                                                        )
                                                    }
                                                />

                                                <span>
                                                    I agree that Xyphora Prime
                                                    can use these details to
                                                    respond to my enquiry.
                                                </span>

                                            </label>

                                            <p className="field-help">
                                                Your brief is used to discuss
                                                this project. Please do not
                                                include passwords or sensitive
                                                account information.
                                            </p>

                                        </>

                                    )}


                                    {/* FORM ERROR */}

                                    {error && (

                                        <div
                                            className="form-error"
                                            role="alert"
                                        >
                                            {error}
                                        </div>

                                    )}


                                    {/* FORM NAVIGATION BUTTONS */}

                                    <div className="brief-actions">

                                        {step > 0 && (

                                            <button
                                                className="button secondary"
                                                type="button"
                                                disabled={busy}
                                                onClick={() => {
                                                    setStep(step - 1);
                                                    setError('');
                                                }}
                                            >
                                                <ArrowLeft size={16} />
                                                Back
                                            </button>

                                        )}

                                        <button
                                            className="button primary"
                                            disabled={busy}
                                        >
                                            {busy
                                                ? 'Sending…'
                                                : step === 2
                                                    ? 'Send project brief'
                                                    : 'Continue'}

                                            <ArrowRight size={17} />

                                        </button>

                                    </div>


                                    {/* ALTERNATIVE SUBMISSION OPTIONS */}

                                    {step === 2 && (

                                        <div className="alternate-send">

                                            <span>
                                                Or share this brief directly
                                            </span>

                                            <a
                                                href={
                                                    'https://wa.me/94757233942?text=' +
                                                    encodeURIComponent(brief)
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                WhatsApp ↗
                                            </a>

                                            <a
                                                href={
                                                    'mailto:info@xyphoraprime.com?subject=Project%20enquiry&body=' +
                                                    encodeURIComponent(brief)
                                                }
                                            >
                                                Email ↗
                                            </a>

                                        </div>

                                    )}

                                </form>

                            </>

                        )}

                    </div>

                </section>


                {/* ==========================================
                    GOOGLE MAP SECTION
                ========================================== */}
{/*
                <section className="wrap map-section">

                    <div>

                        <Eyebrow>
                            FROM JAFFNA, FOR YOUR NEXT CHAPTER
                        </Eyebrow>

                        <h2>
                            Rooted here.
                            <br />
                            <em>Connected everywhere.</em>
                        </h2>

                        <p>
                            Alvai North Center, Alvai,
                            <br />
                            Point Pedro, Jaffna, Sri Lanka.
                        </p>

                        <a
                            className="text-link"
                            href="https://www.google.com/maps/search/?api=1&query=Alvai%2CPoint%20Pedro%2CSri%20Lanka"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Open in Google Maps
                            <ArrowUpRight size={18} />
                        </a>

                        <small>
                            The map shows the Alvai area. Contact us
                            for the exact office pin.
                        </small>

                    </div>

                    <iframe
                        title="Alvai area in Jaffna"
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        src={
                            import.meta.env.VITE_GOOGLE_MAP_EMBED_URL ||
                            'https://www.google.com/maps?q=Alvai,Point%20Pedro,Sri%20Lanka&output=embed'
                        }
                    />

                </section>

*/}
                {/* ==========================================
                    FREQUENTLY ASKED QUESTIONS
                ========================================== */}

                <section className="section wrap editorial-grid">

                    <div>

                        <Eyebrow>
                            BEFORE WE TALK
                        </Eyebrow>

                        <h2>
                            A few useful
                            <br />
                            <em>answers.</em>
                        </h2>

                    </div>

                    <FAQ
                        items={[
                            [
                                "Do I need a complete specification?",
                                "No. Share the problem and your priorities. We can work together on a practical scope."
                            ],
                            [
                                "Can we start with a smaller first version?",
                                "Yes. A focused first release can help validate the idea before a larger investment."
                            ],
                            [
                                "Can you improve an existing system?",
                                "We can review it first. The available code, access and technical condition determine what is practical."
                            ]
                        ]}
                    />

                </section>

            </main>

        </>
    );
}