import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { NavLink, Link, useLocation } from 'react-router-dom';

import {
  motion,
  AnimatePresence,
  useReducedMotion
} from 'framer-motion';

import {
  Home,
  Layers3,
  BriefcaseBusiness,
  Building2,
  UsersRound,
  BookOpen,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  Sun,
  Moon,
  Menu,
  X,
  Globe2,
  MapPin,
  Mail,
  Code2,
  Smartphone,
  Monitor,
  Cpu,
  ShoppingCart,
  Sparkles, CalendarDays, Settings, Database
} from 'lucide-react';

import './Navbar.css';

const links = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Our work', path: '/work', icon: BriefcaseBusiness },
  { name: 'About us', path: '/about', icon: Building2 },
  { name: 'News', path: '/news', icon: BookOpen },
  { name: 'Journal', path: '/blog', icon: BookOpen }
];

const serviceIcons = {
  'website-development': Code2,
  'mobile-applications': Smartphone,
  'pos-systems': ShoppingCart,
  'iot-solutions': Cpu,
  'ui-ux-design': Monitor,
  'booking-platforms': CalendarDays,
  'business-software': Database,
  'custom-software': Database,
  'maintenance-support': Settings
};

export default function Navbar({
  dark,
  setDark,
  services = []
}) {
  const location = useLocation();
  const reduced = useReducedMotion();
  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(100);
  useLayoutEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    const measure = () => setHeaderHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdown(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setDropdown(false);
        setMenuOpen(false);
      }
    };

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setDropdown(false);
        setMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleClick);
    document.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('pointerdown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const renderLink = ({ name, path, icon: Icon }) => (
    <NavLink
      key={path}
      to={path}
      end={path === '/'}
      onClick={() => { setMenuOpen(false); setDropdown(false); }}
      className={({ isActive }) =>
        `xp-nav-link ${isActive ? 'xp-active' : ''}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={16} strokeWidth={1.7} />

          <span>{name}</span>

          {isActive && (
            <motion.span
              layoutId="xp-active-indicator"
              className="xp-active-indicator"
              transition={{
                duration: reduced ? 0 : 0.35
              }}
            />
          )}
        </>
      )}
    </NavLink>
  );

  return (
    <>
    <div className="xp-navbar-spacer" style={{ height: headerHeight }} aria-hidden="true" />
    <div style={{ "--xp-header-height": `${headerHeight}px` }} className={`xp-navbar-wrapper ${scrolled ? 'xp-hide-topbar' : ''}`} ref={headerRef}>

      {/* TOP BAR */}
      <div className="xp-topbar">
        <div className="xp-topbar-inner">

          <div className="xp-topbar-left">
            <span className="xp-online-dot" />

            <span>INDEPENDENT DIGITAL STUDIO</span>

            <span className="xp-topbar-separator" />

            <span className="xp-location">
              <MapPin size={12} />
              Jaffna,Sri Lanka
            </span>
          </div>

          <div className="xp-topbar-right">
            <a href="mailto:info@xyphoraprime.com">
              <Mail size={13} />
              info@xyphoraprime.com
            </a>

            <span className="xp-global">
              <Globe2 size={13} />
              Global Digital Solutions
            </span>
          </div>

        </div>
      </div>

      {/* MAIN NAVBAR */}
      <motion.header
        className={`xp-header ${scrolled ? 'xp-scrolled' : ''}`}
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.6 }}
      >
        <div className="xp-navbar">

          {/* LOGO */}
          <Link to="/" className="xp-brand">

            <motion.div
              className="xp-logo-box"
              whileHover={reduced ? {} : {
                rotate: -8,
                scale: 1.08
              }}
            >
              <img
                src={`${import.meta.env.BASE_URL}images/logo.webp`}
                alt="Xyphora Prime"
              />
            </motion.div>

            <div className="xp-brand-text">
              <strong>
                XYPHORA <span>PRIME</span>
              </strong>

              <small>INNOVATE · BUILD · ELEVATE</small>
            </div>

          </Link>

          {/* NAVIGATION */}
          <nav
            className={`xp-nav-menu ${menuOpen ? 'xp-menu-open' : ''}`}
            aria-label="Main navigation"
          >

            {renderLink(links[0])}

            {/* EXPERTISE DROPDOWN */}
            <div className="xp-dropdown">

              <button
                type="button"
                className={`xp-nav-link xp-dropdown-trigger ${
                  location.pathname.startsWith('/services')
                    ? 'xp-active'
                    : ''
                }`}
                aria-expanded={dropdown}
                aria-controls="xp-services-panel"
                onClick={() => setDropdown(value => !value)}
              >
                <Layers3 size={17} />

                <span>Expertise</span>

                <ChevronDown
                  size={14}
                  className={dropdown ? 'xp-chevron-open' : ''}
                />
              </button>

              <AnimatePresence>
                {dropdown && (
                  <motion.div
                    id="xp-services-panel"
                    className="xp-dropdown-panel"
                    initial={{
                      opacity: 0,
                      y: reduced ? 0 : 14,
                      scale: reduced ? 1 : 0.97
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1
                    }}
                    exit={{
                      opacity: 0,
                      y: reduced ? 0 : 10
                    }}
                    transition={{
                      duration: reduced ? 0 : 0.23
                    }}
                  >

                    <div className="xp-dropdown-heading">
                      <Sparkles size={16} />

                      <span>OUR EXPERTISE</span>
                    </div>

                    <div className="xp-services-grid">
                    {services.map((service, index) => {
                      const Icon =
                        serviceIcons[service.slug] || Layers3;

                      return (
                        <motion.div
                          key={service.slug}
                          initial={{ opacity: 0, x: reduced ? 0 : -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: reduced ? 0 : index * 0.035
                          }}
                        >
                          <Link
                            to={`/services/${service.slug}`}
                            className="xp-service-link"
                            onClick={() => setDropdown(false)}
                          >
                            <div className="xp-service-icon">
                              <Icon size={19} />
                            </div>

                            <span>{service.name}</span>

                            <ArrowUpRight
                              size={15}
                              className="xp-service-arrow"
                            />
                          </Link>
                        </motion.div>
                      );
                    })}

                    </div>
                    <Link
                      to="/services"
                      className="xp-all-services"
                      onClick={() => setDropdown(false)}
                    >
                      Explore all services
                      <ArrowRight size={17} />
                    </Link>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {links.slice(1).map(renderLink)}

          </nav>

          {/* RIGHT ACTIONS */}
          <div className="xp-nav-actions">

            <button
              type="button"
              className="xp-theme-button"
              onClick={() => setDark(value => !value)}
              aria-label={
                dark ? 'Switch to light mode' : 'Switch to dark mode'
              }
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={dark ? 'sun' : 'moon'}
                  initial={{
                    opacity: 0,
                    rotate: reduced ? 0 : -90
                  }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{
                    opacity: 0,
                    rotate: reduced ? 0 : 90
                  }}
                  transition={{
                    duration: reduced ? 0 : 0.2
                  }}
                >
                  {dark ? <Sun size={20} /> : <Moon size={20} />}
                </motion.span>
              </AnimatePresence>
            </button>

            <Link to="/contact" className="xp-contact-button">
              <span>Let's talk</span>
              <ArrowUpRight size={19} />
            </Link>

            <button
              type="button"
              className="xp-mobile-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => { if (menuOpen) setDropdown(false); setMenuOpen(value => !value); }}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

          </div>
        </div>

        <div className="xp-header-line" />

      </motion.header>
    </div>
    </>
  );
}