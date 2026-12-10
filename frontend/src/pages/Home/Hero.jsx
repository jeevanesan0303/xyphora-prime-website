
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  AnimatePresence,
  motion,
  useReducedMotion
} from 'framer-motion';

import {
  ArrowUpRight,
  ArrowRight
} from 'lucide-react';

export const asset = name =>
  `${import.meta.env.BASE_URL}images/${name}`;

// Desktop and mobile carousel images

const slides = [
  {
    image: 'prime-office.webp',
    mobile: 'mobile/prime-office-mobile.png',
    heading: 'Software engineered for',
    highlight: 'a better tomorrow.',
    description: 'Custom digital solutions built around your business.',
    link: '/services'
  },
  {
    image: 'prime-web.webp',
    mobile: 'mobile/prime-web-mobile.png',
    heading: 'Make your first impression',
    highlight: 'impossible to ignore.',
    description: 'Modern websites that connect businesses and customers.',
    link: '/services/website-development'
  },
  {
    image: 'prime-mobile.webp',
    mobile: 'mobile/prime-app-mobile.png',
    heading: 'Bold ideas.',
    highlight: 'Everyday impact.',
    description: 'Intuitive mobile experiences built with purpose.',
    link: '/services/mobile-applications'
  },
  {
    image: 'prime-iot.webp',
    mobile: 'mobile/prime-iot-mobile.png',
    heading: 'Smarter connections.',
    highlight: 'Clearer decisions.',
    description: 'Connected technologies that simplify operations.',
    link: '/services/iot-solutions'
  },
  {
    image: 'prime-pos.png',
    mobile: null,
    heading: 'Simplify every sale.',
    highlight: 'Grow with confidence.',
    description: 'Intelligent POS and retail management solutions.',
    link: '/services/pos-systems'
  }
];

// Responsive image with desktop fallback

function HeroImage({ slide, index }) {

  const [mobileFailed, setMobileFailed] = useState(false);

  return (
    <picture>

      {slide.mobile && !mobileFailed && (
        <source
          media="(max-width: 767px)"
          srcSet={asset(slide.mobile)}
          type="image/png"
        />
      )}

      <img
        src={asset(slide.image)}
        alt=""
        fetchPriority={index === 0 ? 'high' : 'auto'}
        decoding="async"
        onError={() => {
          if (slide.mobile && !mobileFailed) {
            setMobileFailed(true);
          }
        }}
      />

    </picture>
  );
}

export default function Hero() {

  const [index, setIndex] = useState(0);
  const [focus, setFocus] = useState(false);

  const reduced = useReducedMotion();
  const slide = slides[index];

  // Automatic carousel - every 3 seconds

  useEffect(() => {

    if (focus || reduced) return;

    const timer = setInterval(() => {

      if (!document.hidden) {

        setIndex(current =>
          (current + 1) % slides.length
        );

      }

    }, 3000);

    return () => clearInterval(timer);

  }, [index, focus, reduced]);

  return (

    <section
      className="xp-hero"
      aria-label="Featured services"
      aria-roledescription="carousel"
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocus(false);
        }
      }}
    >

      {/* RESPONSIVE BACKGROUND IMAGE */}

      <AnimatePresence initial={false}>

        <motion.div
          className="xp-hero-media"
          key={slide.image}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduced ? 0 : 0.7
          }}
        >

          <HeroImage
            slide={slide}
            index={index}
          />

        </motion.div>

      </AnimatePresence>

      {/* GRADIENT OVERLAY */}

      <div className="xp-hero-shade" />

      {/* HERO CONTENT */}

      <div className="xp-hero-inner wrap">

        <AnimatePresence mode="wait" initial={false}>

          <motion.div
            className="xp-hero-copy"
            key={index}
            initial={{
              opacity: 0,
              y: reduced ? 0 : 24
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            exit={{
              opacity: 0,
              y: reduced ? 0 : -12
            }}
            transition={{
              duration: reduced ? 0 : 0.4
            }}
          >

            <span className="xp-kicker">
              XYPHORA PRIME / SOFTWARE ENGINEERING
            </span>

            <h1>
              {slide.heading}
              <br />
              <em>{slide.highlight}</em>
            </h1>

            <p>{slide.description}</p>

            <div className="xp-actions">

              <Link to="/contact">
                Start a project
                <ArrowUpRight size={20} />
              </Link>

              <Link to={slide.link}>
                Explore solutions
                <ArrowRight size={20} />
              </Link>

            </div>

          </motion.div>

        </AnimatePresence>

        {/* CAROUSEL DOTS ONLY */}

        <div className="xp-hero-controls">

          <div className="xp-dots">

            {slides.map((item, i) => (

              <button
                type="button"
                key={item.image}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => setIndex(i)}
              />

            ))}

          </div>

        </div>

      </div>

    </section>

  );
}
