import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import {
  ArrowUpRight,
  ArrowDown,
  Users,
  Code2,
  Sparkles,
  Layers
} from 'lucide-react';

import {
  Eyebrow,
  PageMeta
} from '../../components/SiteUI';

import TeamSection from '../../components/TeamSection';

import './Team.css';

const values = [
  {
    icon: Code2,
    title: 'Creative engineering',
    text: 'Turning complex challenges into meaningful digital solutions.'
  },
  {
    icon: Users,
    title: 'Better together',
    text: 'Different perspectives working towards one shared purpose.'
  },
  {
    icon: Sparkles,
    title: 'Built with care',
    text: 'Thoughtful experiences with attention to every detail.'
  }
];

export default function Team() {

  const reduced = useReducedMotion();

  function handleMouseMove(event) {
    if (reduced) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    event.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    event.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  }

  return (
    <main className="xp-people-page">

      <PageMeta
        title="Our people"
        description="Meet the developers, designers and creative thinkers behind Xyphora Prime in Jaffna, Sri Lanka."
      />

      {/* HERO SECTION */}

      <section
        className="xp-people-hero"
        onMouseMove={handleMouseMove}
      >

        <div className="xp-people-background" />

        <div className="xp-people-glow" />

        <div className="xp-people-decoration">
          <span />
          <span />
          <span />
        </div>

        <div className="wrap xp-people-hero-inner">

          <motion.div
            className="xp-people-hero-content"
            initial={reduced ? false : { opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.8 }}
          >

            <div className="xp-people-eyebrow">
              <span />
              THE PEOPLE BEHIND THE POSSIBLE
            </div>

            <h1>
              Thoughtful
              <br />
              by nature.
              <br />
              <em>Collaborative by choice.</em>
            </h1>

            <p>
              Different perspectives. One shared ambition.
              Meet the creative minds building meaningful
              digital experiences at Xyphora Prime.
            </p>

            <div className="xp-people-actions">

              <a
                href="#xp-team-members"
                className="xp-people-primary"
              >
                Meet our people
                <ArrowDown size={19} />
              </a>

              <Link
                to="/contact"
                className="xp-people-secondary"
              >
                Work with us
                <ArrowUpRight size={19} />
              </Link>

            </div>

          </motion.div>

          <motion.div
            className="xp-people-hero-caption"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduced ? 0 : 0.5 }}
          >
            <Layers size={25} />

            <div>
              <strong>Different minds.</strong>
              <span>One shared purpose.</span>
            </div>
          </motion.div>

        </div>

        <div className="xp-people-hero-bottom">
          <span>XYPHORA PRIME / OUR PEOPLE</span>
          <span>INNOVATE. BUILD. ELEVATE.</span>
        </div>

      </section>

      {/* TEAM MEMBERS */}

      <section
        className="xp-people-members"
        id="xp-team-members"
      >
        <TeamSection full />
      </section>

      {/* TEAM CULTURE */}

      <section className="xp-people-culture">

        <div className="wrap xp-culture-layout">

          <motion.div
            className="xp-culture-intro"
            initial={reduced ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduced ? 0 : 0.6 }}
          >

            <Eyebrow>WHAT BRINGS US TOGETHER</Eyebrow>

            <h2>
              More than a team.
              <br />
              <em>A shared vision.</em>
            </h2>

            <p>
              We believe great technology begins with
              great collaboration. Together, we design,
              develop and deliver experiences that make
              a difference.
            </p>

            <Link
              to="/about"
              className="xp-culture-link"
            >
              Discover our studio
              <ArrowUpRight size={20} />
            </Link>

          </motion.div>

          <div className="xp-culture-values">

            {values.map(({ icon: Icon, title, text }, index) => (

              <motion.article
                key={title}
                className="xp-culture-item"
                initial={reduced ? false : {
                  opacity: 0,
                  y: 25
                }}
                whileInView={{
                  opacity: 1,
                  y: 0
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduced ? 0 : 0.5,
                  delay: reduced ? 0 : index * 0.12
                }}
              >

                <div className="xp-culture-icon">
                  <Icon size={28} strokeWidth={1.5} />
                </div>

                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>

                <ArrowUpRight
                  className="xp-culture-arrow"
                  size={21}
                />

              </motion.article>

            ))}

          </div>

        </div>

      </section>

    </main>
  );
}