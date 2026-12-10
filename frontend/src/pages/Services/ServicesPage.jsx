
import React, { useState } from 'react';

import {
  Link,
  useLocation
} from 'react-router-dom';

import {
  motion,
  useReducedMotion
} from 'framer-motion';

import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Globe,
  Smartphone,
  Cpu,
  Monitor,
  CalendarDays,
  Layers,
  Settings
} from 'lucide-react';

import { usePublic } from '../../data/content';
import { mergeServices } from '../../data/services';

import {
  Eyebrow,
  Heading,
  FAQ,
  PageMeta
} from '../../components/SiteUI';

import './Services.css';


/* =========================================
   SERVICE ICONS
========================================= */

const icons = {
  Globe,
  Smartphone,
  Cpu,
  Monitor,
  CalendarDays,
  Layers,
  Settings
};


/* =========================================
   FALLBACK IMAGES
========================================= */

const serviceImages = {
  'website-development': '/images/prime-web.webp',
  'mobile-applications': '/images/prime-mobile.webp',
  'mobile-app-development': '/images/prime-mobile.webp',
  'iot-solutions': '/images/prime-iot.webp',
  'pos-systems': '/images/prime-pos.webp',
  'booking-platforms': '/images/prime-booking.webp',
  'custom-software': '/images/prime-software.webp',
  'maintenance-support': '/images/prime-maintenance.webp'
};


/* =========================================
   SAFE SERVICE IMAGE
========================================= */

function ServiceImage({
  service,
  className = '',
  priority = false
}) {

  const Icon = icons[service.icon] || Layers;

  const source =
    service.image_url ||
    serviceImages[service.slug] ||
    '';

  const [failedSource, setFailedSource] = useState(null);

  return (

    <div className={`xp-service-picture ${className}`}>

      <div className="xp-service-picture-fallback">
        <Icon size={65} strokeWidth={1} />
      </div>

      {source && failedSource !== source && (

        <img
          src={source}
          alt={service.name}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailedSource(source)}
        />

      )}

    </div>

  );

}


/* =========================================
   SERVICE GRID
   USED IN HOME AND SERVICES PAGE
========================================= */

export function ServiceGrid({ limit }) {

  const { data } = usePublic();

  const reduced = useReducedMotion();

  const services = mergeServices(data?.services || []);

  const visibleServices =
    typeof limit === 'number'
      ? services.slice(0, limit)
      : services;

  return (

    <div className="service-grid xp-service-grid">

      {visibleServices.map((s, i) => {

        const Icon = icons[s.icon] || Layers;

        return (

          <motion.div

            key={s.id || s.slug}

            className="xp-service-item"

            initial={
              reduced
                ? false
                : { opacity: 0, y: 28 }
            }

            whileInView={{
              opacity: 1,
              y: 0
            }}

            viewport={{
              once: true,
              amount: 0.12
            }}

            transition={{
              duration: reduced ? 0 : 0.55,
              delay: reduced ? 0 : (i % 4) * 0.09
            }}

          >

            <Link
              to={`/services/${s.slug}`}
              className="service-card xp-service-card"
            >

              {/* SMALL SERVICE IMAGE */}

              <div className="xp-service-image">

                <ServiceImage service={s} />

                <div className="xp-service-image-overlay" />

                <span className="xp-service-number">
                  {String(i + 1).padStart(2, '0')}
                </span>

                <span className="xp-service-image-arrow">
                  <ArrowUpRight size={21} />
                </span>

              </div>


              {/* SERVICE CONTENT */}

              <div className="xp-service-content">

                <div className="xp-service-icon">
                  <Icon size={25} strokeWidth={1.6} />
                </div>

                <h3>{s.name}</h3>

                <p>{s.short_description}</p>

                <span className="service-link">

                  Explore service

                  <ArrowUpRight size={19} />

                </span>

              </div>

            </Link>

          </motion.div>

        );

      })}

    </div>

  );

}


/* =========================================
   SERVICES PAGE
========================================= */

export default function ServicesPage() {

  const location = useLocation();

  const { data } = usePublic();

  const reduced = useReducedMotion();

  const services = mergeServices(data?.services || []);

  const slug =
    location.pathname.split('/')[2] ||
    location.hash.slice(1);

  const s = services.find(
    service => service.slug === slug
  );


  /* =======================================
     SERVICE NOT FOUND
  ======================================= */

  if (slug && !s) {

    return (

      <section className="wrap section">

        <h1>Service not found.</h1>

        <Link
          className="button primary"
          to="/services"
        >
          Explore our services
          <ArrowRight size={18} />
        </Link>

      </section>

    );

  }


  /* =======================================
     ALL SERVICES PAGE
  ======================================= */

  if (!s) {

    return (

      <div className="xp-services-page">

        <PageMeta
          title="Digital services"
          description="Website development, mobile applications, IoT, POS and business software from Xyphora Prime in Jaffna, Sri Lanka."
        />


        {/* HERO SECTION */}

        <section className="xp-expertise-hero">
          <img className="xp-expertise-bg" src={`${import.meta.env.BASE_URL}images/prime-iot.webp`} alt="" fetchPriority="high" />
          <div className="xp-expertise-inner">
            <motion.div className="xp-expertise-copy" initial={reduced ? false : {opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.7}}>
              <Eyebrow>OUR EXPERTISE / SOFTWARE ENGINEERING</Eyebrow>
              <h1>Connected thinking.<br/><em>Practical possibilities.</em></h1>
              <p>From websites and mobile applications to POS, IoT and custom software, we build digital solutions around your business.</p>
              <div className="xp-expertise-actions">
                <a href="#expertise-services">Explore services <ArrowRight size={19}/></a>
                <Link to="/contact">Discuss your project <ArrowUpRight size={19}/></Link>
              </div>
            </motion.div>
            <span className="xp-expertise-count"><Layers size={22}/> {String(services.length).padStart(2,'0')} / DIGITAL SERVICES</span>
          </div>
        </section>

        {/* SERVICE CARDS */}

        <section className="wrap section xp-services-list" id="expertise-services">

          <div className="xp-services-list-heading">

            <div>

              <Eyebrow>
                SOLUTIONS FOR YOUR BUSINESS
              </Eyebrow>

              <h2>
                Built around
                <em> your ambitions.</em>
              </h2>

            </div>

            <span className="xp-services-count">

              {String(services.length).padStart(2, '0')}

              <small>Digital services</small>

            </span>

          </div>

          <ServiceGrid />

        </section>


        {/* CONTACT CTA */}

        <section className="xp-services-cta section">

          <div className="wrap xp-services-cta-inner">

            <motion.div

              initial={
                reduced
                  ? false
                  : { opacity: 0, y: 20 }
              }

              whileInView={{
                opacity: 1,
                y: 0
              }}

              viewport={{ once: true }}

              transition={{
                duration: reduced ? 0 : 0.6
              }}

            >

              <Eyebrow>
                NOT SURE WHERE TO START?
              </Eyebrow>

              <h2>

                Start with the challenge.

                <br />

                <em>
                  We’ll work out the technology.
                </em>

              </h2>

              <p>
                Tell us what your business needs to do
                better. We can help define the right
                first step.
              </p>

              <Link
                to="/contact"
                className="xp-service-cta-button"
              >

                Talk through your idea

                <ArrowUpRight size={21} />

              </Link>

            </motion.div>

            <div
              className="xp-services-cta-art"
              aria-hidden="true"
            >

              <div className="xp-cta-orbit orbit-one" />

              <div className="xp-cta-orbit orbit-two" />

              <div className="xp-cta-orbit orbit-three" />

              <span>✳</span>

            </div>

          </div>

        </section>

      </div>

    );

  }


  /* =======================================
     INDIVIDUAL SERVICE DETAILS
  ======================================= */

  return (

    <div className="xp-service-detail">

      <PageMeta
        title={s.seo_title || s.name}
        description={
          s.seo_description ||
          s.short_description
        }
        image={s.image_url}
      />


      {/* DETAIL HERO */}

      <section className="service-hero wrap">

        <Link
          className="back-link"
          to="/services"
        >
          ← All services
        </Link>

        <div className="service-hero-layout">

          <motion.div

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
              duration: reduced ? 0 : 0.65
            }}

          >

            <Eyebrow>
              {s.eyebrow || 'DIGITAL SERVICES'}
            </Eyebrow>

            <h1>
              {s.name}
              <span className="accent-dot">.</span>
            </h1>

            <p>{s.short_description}</p>

            <Link
              className="button primary"
              to={`/contact?service=${encodeURIComponent(s.slug)}`}
            >

              Discuss your project

              <ArrowUpRight size={18} />

            </Link>

          </motion.div>


          <motion.div

            className="service-hero-art"

            initial={
              reduced
                ? false
                : { opacity: 0, scale: 0.96 }
            }

            animate={{
              opacity: 1,
              scale: 1
            }}

            transition={{
              duration: reduced ? 0 : 0.75
            }}

          >

            <ServiceImage
              service={s}
              priority
            />

            <span>
              BUILT AROUND YOUR BUSINESS ↗
            </span>

          </motion.div>

        </div>

      </section>


      {/* SECTION NAVIGATION */}

      <div className="detail-anchor-bar">

        <div className="wrap">

          <a href="#overview">Overview</a>

          <a href="#capabilities">Capabilities</a>

          <a href="#delivery">Delivery</a>

          <a href="#questions">FAQs</a>

        </div>

      </div>


      {/* OVERVIEW */}

      <section
        className="section wrap editorial-grid"
        id="overview"
      >

        <div>

          <Eyebrow>THE BIG PICTURE</Eyebrow>

          <h2>
            A clear purpose.
            <br />
            <em>A better experience.</em>
          </h2>

        </div>

        <div>

          <p className="lead">
            {s.full_description}
          </p>

          {s.paragraphs?.map((p, i) => (

            <p key={i}>{p}</p>

          ))}

        </div>

      </section>


      {/* CAPABILITIES */}

      <section
        className="soft-section section xp-capabilities"
        id="capabilities"
      >

        <div className="wrap">

          <Heading

            label="WHAT WE CAN BUILD"

            title={
              <>
                The details that
                <br />
                <em>make the difference.</em>
              </>
            }

            text="Your final scope is shaped around your requirements. These are the capabilities we can discuss together."

          />

          <div className="capability-grid">

            {(s.features || []).map(([title, text], i) => (

              <motion.article

                key={title}

                initial={
                  reduced
                    ? false
                    : { opacity: 0, y: 20 }
                }

                whileInView={{
                  opacity: 1,
                  y: 0
                }}

                viewport={{ once: true }}

                transition={{
                  duration: reduced ? 0 : 0.45,
                  delay: reduced ? 0 : (i % 3) * 0.08
                }}

              >

                <div className="xp-capability-top">

                  <span className="xp-capability-icon">
                    <Check size={22} />
                  </span>

                  <span className="small-number">
                    {String(i + 1).padStart(2, '0')}
                  </span>

                </div>

                <h3>{title}</h3>

                <p>{text}</p>

              </motion.article>

            ))}

          </div>

        </div>

      </section>


      {/* DELIVERY */}

      <section
        className="section wrap editorial-grid"
        id="delivery"
      >

        <div>

          <Eyebrow>
            FROM IDEA TO HANDOVER
          </Eyebrow>

          <h2>
            A shared plan.
            <br />
            <em>A clear way forward.</em>
          </h2>

          <p className="measure">
            Useful for
          </p>

          <div className="tag-row">

            {s.useCases?.map(t => (

              <span key={t}>{t}</span>

            ))}

          </div>

        </div>

        <div className="deliverable-list">

          {s.deliverables?.map((d, i) => (

            <motion.div

              key={d}

              initial={
                reduced
                  ? false
                  : { opacity: 0, y: 12 }
              }

              whileInView={{
                opacity: 1,
                y: 0
              }}

              viewport={{ once: true }}

              transition={{
                duration: reduced ? 0 : 0.4,
                delay: reduced ? 0 : Math.min(i, 5) * 0.06
              }}

            >

              <span>
                {String(i + 1).padStart(2, '0')}
              </span>

              <h3>{d}</h3>

              <Check size={19} />

            </motion.div>

          ))}

        </div>

      </section>


      {/* FAQ */}

      <section
        className="section wrap editorial-grid faq-section"
        id="questions"
      >

        <div>

          <Eyebrow>
            A LITTLE MORE CLARITY
          </Eyebrow>

          <h2>
            Good questions.
            <br />
            <em>Straight answers.</em>
          </h2>

        </div>

        <FAQ items={s.faq || []} />

      </section>


      {/* REFERENCE */}

      {s.reference && (

        <div className="wrap further-reading">

          <span>
            Explore the technology
          </span>

          <a
            href={s.reference[1]}
            target="_blank"
            rel="noopener noreferrer"
          >

            {s.reference[0]}

            <ArrowUpRight size={14} />

          </a>

        </div>

      )}


      {/* RELATED SERVICES */}

      <section className="wrap related-services">

        <Eyebrow>
          MORE POSSIBILITIES
        </Eyebrow>

        <h3>Keep exploring.</h3>

        <div className="xp-related-grid">

          {services
            .filter(x => x.slug !== s.slug)
            .slice(0, 3)
            .map(x => (

              <Link
                key={x.slug}
                to={`/services/${x.slug}`}
                className="xp-related-card"
              >

                <ServiceImage service={x} />

                <div className="xp-related-content">

                  <span>{x.name}</span>

                  <ArrowUpRight size={21} />

                </div>

              </Link>

            ))}

        </div>

      </section>

    </div>

  );

}
