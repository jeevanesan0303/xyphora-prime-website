
import React, { useState } from 'react';

import { Link } from 'react-router-dom';

import {
  motion,
  AnimatePresence,
  useReducedMotion
} from 'framer-motion';

import {
  ArrowUpRight,
  Compass,
  Layers3,
  Users,
  Plus,
  Minus
} from 'lucide-react';

import {
  Eyebrow,
  Heading,
  FAQ,
  PageMeta
} from '../../components/SiteUI';

import { usePublic } from '../../data/content';

import TeamSection from '../../components/TeamSection';
import Process from '../../components/Process/Process';

import './About.css';


/* =========================================
   PRINCIPLES DATA
========================================= */

const principles = [
  {
    title: 'Clarity over complexity',
    description:
      'Make the important things easy to understand and easy to use.',
    word: 'CLARITY',
    subtitle: 'Less complexity. More possibility.',
    icon: Compass
  },
  {
    title: 'Care in the details',
    description:
      'Think about the person using the product, not just the screen in front of us.',
    word: 'DETAIL',
    subtitle: 'Every little detail matters.',
    icon: Layers3
  },
  {
    title: 'Progress through partnership',
    description:
      'Share ideas, review decisions and build trust through the work.',
    word: 'TOGETHER',
    subtitle: 'Great things are built together.',
    icon: Users
  }
];


/* =========================================
   FAQ DATA
========================================= */

const faqItems = [
  [
    'What kinds of businesses do you work with?',
    'We discuss projects across retail, hospitality, professional services and creative businesses. The right fit depends on the scope and requirements.'
  ],
  [
    'Where is your team based?',
    'Our company is based in Alvai North Center, Alvai, Point Pedro, Jaffna, Sri Lanka. We can discuss projects remotely.'
  ],
  [
    'How does a project begin?',
    'Start with a conversation about your goals. We clarify the scope, agree deliverables and prepare a proposal before development begins.'
  ],
  [
    'What happens after launch?',
    'We provide the agreed handover and discuss maintenance or further development based on your needs.'
  ]
];


/* =========================================
   REUSABLE SCROLL ANIMATION
========================================= */

function AboutReveal({
  children,
  className = '',
  delay = 0
}) {

  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reduced
          ? false
          : {
            opacity: 0,
            y: 28
          }
      }
      whileInView={{
        opacity: 1,
        y: 0
      }}
      viewport={{
        once: true,
        amount: 0.1
      }}
      transition={{
        duration: reduced ? 0 : 0.65,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      {children}
    </motion.div>
  );
}


/* =========================================
   INTERACTIVE PRINCIPLES SECTION
========================================= */

function AboutPrinciples() {

  const [active, setActive] = useState(0);

  const reduced = useReducedMotion();

  const currentPrinciple = principles[active];

  const ActiveIcon = currentPrinciple.icon;


  /* MOUSE MOVEMENT EFFECT */

  function handleMove(event) {

    if (
      reduced ||
      event.pointerType !== 'mouse'
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) / rect.width - 0.5;

    const y =
      (event.clientY - rect.top) / rect.height - 0.5;

    event.currentTarget.style.setProperty(
      '--rotate-x',
      `${-y * 15}deg`
    );

    event.currentTarget.style.setProperty(
      '--rotate-y',
      `${x * 15}deg`
    );
  }


  /* RESET MOUSE EFFECT */

  function resetMove(event) {

    event.currentTarget.style.setProperty(
      '--rotate-x',
      '0deg'
    );

    event.currentTarget.style.setProperty(
      '--rotate-y',
      '0deg'
    );
  }


  return (

    <section
      className="xp-principles section"
      id="our-principles"
    >

      <div className="wrap">

        {/* SECTION HEADING */}

        <AboutReveal
          className="xp-principles-header"
        >

          <div>

            <Eyebrow>
              THE PRINCIPLES WE BUILD ON
            </Eyebrow>

            <h2>
              Different by design.
              <br />
              <em>Better by purpose.</em>
            </h2>

          </div>

          <p>
            A few simple commitments guide the
            decisions we make, from the first
            sketch to the final handover.
          </p>

        </AboutReveal>


        <div className="xp-principles-layout">

          {/* ===============================
              LEFT SIDE — ANIMATED VISUAL
          =============================== */}

          <AboutReveal>

            <div
              className={
                `xp-principles-visual xp-visual-${active}`
              }
              onPointerMove={handleMove}
              onPointerLeave={resetMove}
              aria-hidden="true"
            >

              <div className="xp-principles-grid-bg" />

              <div className="xp-principles-glow" />

              <span className="xp-visual-label">
                XYPHORA PRIME / OUR DNA
              </span>


              {/* ANIMATED ORBITAL RINGS */}

              <div className="xp-orbit-perspective">

                <div className="xp-orbit-system">

                  {Array.from(
                    { length: 14 },
                    (_, index) => (

                      <span
                        key={index}
                        className="xp-orbit-ring"
                        style={{
                          '--angle':
                            `${index * 180 / 14}deg`,

                          '--ring-index': index
                        }}
                      />

                    )
                  )}


                  {/* CENTER ICON */}

                  <div className="xp-orbit-core">

                    <AnimatePresence mode="wait">

                      <motion.div
                        key={active}
                        initial={
                          reduced
                            ? false
                            : {
                              opacity: 0,
                              scale: 0.65
                            }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1
                        }}
                        exit={{
                          opacity: 0,
                          scale: reduced ? 1 : 0.65
                        }}
                        transition={{
                          duration: reduced ? 0 : 0.3
                        }}
                      >

                        <ActiveIcon
                          size={45}
                          strokeWidth={1.3}
                        />

                      </motion.div>

                    </AnimatePresence>

                  </div>

                </div>

              </div>


              {/* ANIMATED WORD */}

              <div className="xp-visual-copy">

                <AnimatePresence mode="wait">

                  <motion.div
                    key={currentPrinciple.word}
                    initial={
                      reduced
                        ? false
                        : {
                          opacity: 0,
                          y: 15
                        }
                    }
                    animate={{
                      opacity: 1,
                      y: 0
                    }}
                    exit={{
                      opacity: 0,
                      y: reduced ? 0 : -10
                    }}
                    transition={{
                      duration: reduced ? 0 : 0.3
                    }}
                  >

                    <h3>
                      {currentPrinciple.word}
                    </h3>

                    <p>
                      {currentPrinciple.subtitle}
                    </p>

                  </motion.div>

                </AnimatePresence>

              </div>


              <span className="xp-visual-index">
                0{active + 1} / 03
              </span>

            </div>

          </AboutReveal>


          {/* ===============================
              RIGHT SIDE — ACCORDION
          =============================== */}

          <AboutReveal
            className="xp-principles-list"
            delay={0.12}
          >

            {principles.map((item, index) => {

              const isActive = active === index;

              return (

                <article
                  key={item.title}
                  className={
                    `xp-principle-item ${isActive ? 'active' : ''
                    }`
                  }
                >

                  <button
                    type="button"
                    className="xp-principle-button"
                    onClick={() => setActive(index)}
                    aria-expanded={isActive}
                    aria-disabled={isActive}
                    aria-controls={
                      `principle-panel-${index}`
                    }
                    id={
                      `principle-button-${index}`
                    }
                  >

                    <span className="xp-principle-number">
                      0{index + 1}
                    </span>

                    <span className="xp-principle-title">
                      {item.title}
                    </span>

                    <span className="xp-principle-toggle">

                      {isActive
                        ? <Minus size={22} />
                        : <Plus size={22} />
                      }

                    </span>

                  </button>


                  <motion.div
                    id={`principle-panel-${index}`}
                    role="region"
                    aria-labelledby={
                      `principle-button-${index}`
                    }
                    aria-hidden={!isActive}
                    className="xp-principle-description"
                    initial={false}
                    animate={{
                      height: isActive ? 'auto' : 0,
                      opacity: isActive ? 1 : 0
                    }}
                    transition={{
                      duration: reduced ? 0 : 0.4,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >

                    <p>{item.description}</p>

                  </motion.div>


                  <div className="xp-principle-progress">
                    <span />
                  </div>

                </article>

              );
            })}


            <div className="xp-principles-footer">

              <span>
                INNOVATE. BUILD. ELEVATE.
              </span>

              <Link to="/contact">

                Work with us

                <ArrowUpRight size={17} />

              </Link>

            </div>

          </AboutReveal>

        </div>

      </div>

    </section>
  );
}


/* =========================================
   MAIN ABOUT PAGE
========================================= */

export default function About() {

  const { data } = usePublic();

  const reduced = useReducedMotion();

  const text = data?.website?.[0] || {};


  return (

    <div className="xp-about-page">

      {/* SEO META */}

      <PageMeta
        title="Software Development Company in Jaffna"
        description="Meet Xyphora Prime, a professional software development company in Jaffna delivering innovative IT solutions for businesses across Sri Lanka."
      />


      {/* =================================
          01. ABOUT HERO
      ================================= */}

      <section className="xp-about-new-hero">
        <div className="wrap"><AboutReveal><Eyebrow>ABOUT XYPHORA PRIME / SOFTWARE ENGINEERING</Eyebrow><h1>Engineering ideas.<br /><em>Building the future.</em></h1><p>We are a software development company in Jaffna, Sri Lanka. We design and build websites, mobile applications, custom software and connected business systems.</p><div className="xp-about-actions"><Link className="button primary" to="/contact">Discuss your project <ArrowUpRight size={18} /></Link><a className="button secondary" href="#team">Meet our team ↓</a></div><small>Illustrative studio image</small></AboutReveal></div>
      </section>
      <div className="xp-about-brand-strip"><div className="xp-about-shell xp-about-brand-row"><span>INNOVATE</span><Compass size={18} /><span>BUILD</span><Layers3 size={18} /><span>ELEVATE</span></div></div>


      {/* =================================
          02. COMPANY IMAGE
      ================================= */}




      {/* =================================
          03. COMPANY STORY
      ================================= */}

      <section
        className="section wrap editorial-grid xp-about-story"
        id="our-story"
      >

        <AboutReveal>

          <Eyebrow>
            WHY WE DO WHAT WE DO
          </Eyebrow>

          <h2>

            {text.about_heading || (

              <>
                Good technology
                <br />
                <em>starts with people.</em>
              </>

            )}

          </h2>

        </AboutReveal>


        <AboutReveal delay={0.15}>

          <p className="lead">

            {text.about_text ||
              'A business doesn’t need technology for its own sake. It needs a clearer way to connect, serve and grow.'
            }

          </p>

          <p>
            That belief shapes our work.
            We help businesses turn their ideas
            into websites, mobile applications,
            POS systems and connected tools.

            We listen to the people who will
            use them, simplify the important
            steps and make room for the details
            that matter.
          </p>

          <p>
            Our team is based in Jaffna.
            We value direct conversations,
            clear responsibilities and an honest
            understanding of what a project needs.

            Every engagement begins with a shared
            scope and a practical plan.
          </p>


          <div className="signature">

            Xyphora Prime

            <span>
              INNOVATE. BUILD. ELEVATE.
            </span>

          </div>

        </AboutReveal>

      </section>


      {/* =================================
          04. NEW INTERACTIVE PRINCIPLES

          Old values-grid removed.
      ================================= */}

      <AboutPrinciples />


      {/* =================================
          05. DEVELOPMENT PROCESS
      ================================= */}

      <section
        className="section wrap editorial-grid xp-about-process"
        id="our-process"
      >

        <AboutReveal>

          <Eyebrow>
            A PROCESS WITH YOU IN IT
          </Eyebrow>

          <h2>
            From the first hello
            <br />
            <em>to what comes next.</em>
          </h2>

          <p className="measure">
            No mystery in the middle.
            We work through clear stages so
            you know what we’re building and why.
          </p>

          <Link
            to="/contact"
            className="text-link"
          >

            Discuss your project

            <ArrowUpRight size={18} />

          </Link>

        </AboutReveal>


        <AboutReveal delay={0.15}>

          <Process />

        </AboutReveal>

      </section>


      {/* =================================
          06. OUR TEAM
      ================================= */}

      <TeamSection full />


      {/* =================================
          07. FREQUENTLY ASKED QUESTIONS
      ================================= */}

      <section
        className="section wrap editorial-grid xp-about-faq"
        id="faq"
      >

        <AboutReveal>

          <Eyebrow>
            WORKING TOGETHER
          </Eyebrow>

          <h2>
            Good to know.
            <br />
            <em>Before we begin.</em>
          </h2>

          <p className="measure">
            Useful answers to help you understand
            how we work and what to expect when
            starting your next project.
          </p>

          <Link
            className="text-link"
            to="/contact"
          >

            Have another question?

            <ArrowUpRight size={18} />

          </Link>

        </AboutReveal>


        <AboutReveal delay={0.12}>

          <FAQ items={faqItems} />

        </AboutReveal>

      </section>
      <section className="xp-about-contact"><AboutReveal className="xp-about-shell"><div className="xp-about-contact-inner"><div><Eyebrow>YOUR NEXT CHAPTER</Eyebrow><h2>Great ideas start<br /><em>with a conversation.</em></h2></div><Link to="/contact" className="xp-about-contact-arrow" aria-label="Discuss your project"><ArrowUpRight size={40} /></Link></div></AboutReveal></section>
    </div>
  );
}
