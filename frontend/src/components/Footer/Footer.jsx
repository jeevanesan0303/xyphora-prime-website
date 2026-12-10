
import React from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion
} from "framer-motion";

import {
  ArrowUpRight,
  ArrowUp,
  Instagram,
  Facebook,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  MessageCircle
} from "lucide-react";

import "./Footer.css";

const BASE = import.meta.env.BASE_URL;

/* =========================================
   TIKTOK ICON
========================================= */

function TikTokIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 1 1-2-2.76V9.4a6.34 6.34 0 1 0 5.45 6.27V8.74a8.16 8.16 0 0 0 4.77 1.52V6.81a4.85 4.85 0 0 1-1-.12z" />
    </svg>
  );
}

/* =========================================
   SOCIAL MEDIA LINKS
========================================= */

const socialLinks = [
  {
    name: "Instagram",
    icon: Instagram,
    className: "instagram",
    url: "https://www.instagram.com/xyphoraprime/"
  },
  {
    name: "Facebook",
    icon: Facebook,
    className: "facebook",
    url: "https://www.facebook.com/share/1SkdTAiy7S/"
  },
  {
    name: "TikTok",
    icon: TikTokIcon,
    className: "tiktok",
    url: "https://www.tiktok.com/@xyphora_prime06?_r=1&_t=ZS-9BtLgIgRJLe"
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    className: "linkedin",
    url: "https://www.linkedin.com/company/xyphora-prime-pvt-ltd/"
  }
];

const exploreLinks = [
  ["Home", "/"],
  ["About us", "/about"],
  ["Our News", "/news"],
  ["Our team", "/about#team"],
  ["Journal", "/blog"],
  ["Let's talk", "/contact"]
];

const defaultServices = [
  {
    name: "Website development",
    slug: "website-development"
  },
  {
    name: "Mobile applications",
    slug: "mobile-applications"
  },
  {
    name: "IoT & connected systems",
    slug: "iot-solutions"
  },
  {
    name: "POS & retail systems",
    slug: "pos-systems"
  }
];

/* =========================================
   BRAND
========================================= */

function Brand() {
  return (
    <Link
      to="/"
      className="xp-footer-brand"
      aria-label="Xyphora Prime home"
    >
      <div className="xp-footer-logo">
        <img
          src={`${BASE}images/logo.webp`}
          alt="Xyphora Prime logo"
          loading="lazy"
        />
      </div>

      <div className="xp-footer-brand-text">
        <strong>
          XYPHORA <span>PRIME</span>
        </strong>

        <small>
          INNOVATE · BUILD · ELEVATE
        </small>
      </div>
    </Link>
  );
}

/* =========================================
   MAIN FOOTER
========================================= */

export default function Footer({ services }) {
  const reduced = useReducedMotion();

  const serviceList =
    Array.isArray(services) && services.length
      ? services.slice(0, 4)
      : defaultServices;

  const animation = (delay = 0) => ({
    initial: reduced
      ? false
      : { opacity: 0, y: 20 },

    whileInView: {
      opacity: 1,
      y: 0
    },

    viewport: {
      once: true,
      amount: 0.1
    },

    transition: {
      duration: reduced ? 0 : 0.5,
      delay: reduced ? 0 : delay
    }
  });

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reduced ? "instant" : "smooth"
    });
  }

  return (
    <footer className="site-footer xp-premium-footer">

      <div
        className="xp-footer-glow"
        aria-hidden="true"
      />

      <div
        className="xp-footer-decoration"
        aria-hidden="true"
      />

      <div className="xp-footer-container">

        <div className="xp-footer-grid">

          {/* COMPANY DETAILS */}

          <motion.div
            className="xp-footer-company"
            {...animation(0)}
          >
            <Brand />

            <p className="xp-footer-description">
              Building digital experiences that
              connect people, empower businesses
              and create lasting value.
            </p>

            <a
              className="xp-footer-email"
              href="mailto:info@xyphoraprime.com"
            >
              <Mail size={19} />

              <span>
                info@xyphoraprime.com
              </span>

              <ArrowUpRight size={16} />
            </a>

            <div className="xp-footer-follow">
              Connect with us
            </div>

            <div className="xp-footer-socials">

              {socialLinks.map(
                ({ name, icon: Icon, url, className }) => (
                  <a
                    key={name}
                    href={url}
                    className={`xp-footer-social ${className}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    title={name}
                  >
                    <Icon size={22} />
                  </a>
                )
              )}

            </div>
          </motion.div>

          {/* EXPLORE */}

          <motion.div
            className="xp-footer-column"
            {...animation(0.1)}
          >
            <h3>Explore</h3>

            <div className="xp-footer-heading-line" />

            <nav
              className="xp-footer-links"
              aria-label="Explore"
            >
              {exploreLinks.map(([title, path]) => (
                <Link key={path} to={path}>
                  <span>{title}</span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </nav>
          </motion.div>

          {/* EXPERTISE */}

          <motion.div
            className="xp-footer-column"
            {...animation(0.2)}
          >
            <h3>Our expertise</h3>

            <div className="xp-footer-heading-line" />

            <nav
              className="xp-footer-links"
              aria-label="Our expertise"
            >
              {serviceList.map(service => (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                >
                  <span>{service.name}</span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}

              <Link
                to="/services"
                className="xp-footer-all-services"
              >
                <span>View all services</span>
                <ArrowUpRight size={16} />
              </Link>
            </nav>
          </motion.div>

          {/* CONTACT */}

          <motion.div
            className="xp-footer-column xp-footer-contact"
            {...animation(0.3)}
          >
            <h3>Get in touch</h3>

            <div className="xp-footer-heading-line" />

            <a
              href="tel:+94757233942"
              className="xp-footer-contact-item"
            >
              <span className="xp-contact-icon">
                <Phone size={19} />
              </span>

              <span>
                <small>Call us</small>
                +94 75 723 3942
              </span>
            </a>

            <div className="xp-footer-contact-item">
              <span className="xp-contact-icon">
                <MapPin size={21} />
              </span>

              <address>
                <small>Our office</small>
                Jaffna,Sri Lanka.
              </address>
            </div>

            <a
              href="https://wa.me/94757233942"
              target="_blank"
              rel="noopener noreferrer"
              className="xp-footer-whatsapp"
            >
              <MessageCircle size={20} />
              Chat on WhatsApp
              <ArrowUpRight size={17} />
            </a>
          </motion.div>

        </div>

        {/* FOOTER BOTTOM */}

        <div className="xp-footer-bottom">

          <span>
            © {new Date().getFullYear()} Xyphora Prime
            (Pvt) Ltd. All rights reserved.
          </span>

          <span className="xp-footer-credit">
            Designed & developed by
            <Link to="/"> Xyphora Prime</Link>
          </span>

          <button
            type="button"
            className="xp-footer-top"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            Back to top

            <span>
              <ArrowUp size={18} />
            </span>
          </button>

        </div>

      </div>

    </footer>
  );
}
