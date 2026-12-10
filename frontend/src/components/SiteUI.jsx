import React,{useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {ArrowUpRight,Plus,Minus} from 'lucide-react';
export function Eyebrow({children}){return <span className="eyebrow"><i/>{children}</span>}
export function Heading({label,title,text,link,to='/contact'}){return <div className="section-heading"><div><Eyebrow>{label}</Eyebrow><h2>{title}</h2></div><div>{text&&<p>{text}</p>}{link&&<Link className="text-link" to={to}>{link}<ArrowUpRight size={18}/></Link>}</div></div>}
export function FAQ({items=[]}){return <div className="faq-list">{items.map(([q,a],i)=><details key={q}><summary><span className="faq-number">0{i+1}</span>{q}<Plus size={18}/></summary><p>{a}</p></details>)}</div>}
export function Cursor(){const ref=useRef(null);useEffect(()=>{if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;let frame;const move=e=>{cancelAnimationFrame(frame);const {clientX:x,clientY:y}=e;const hover=!!e.target.closest('a,button,summary');frame=requestAnimationFrame(()=>{if(ref.current){ref.current.style.transform=`translate3d(${x}px,${y}px,0)`;ref.current.dataset.hover=hover;ref.current.style.opacity='1'}})};const leave=()=>{if(ref.current)ref.current.style.opacity='0'};window.addEventListener('pointermove',move);document.addEventListener('mouseleave',leave);return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);document.removeEventListener('mouseleave',leave)}},[]);return <div ref={ref} className="cursor-halo" aria-hidden="true"/>}
export function PageMeta({
  title,
  description,
  image = "/images/prime-office.webp",
  noindex = false
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    const domain = "https://www.xyphoraprime.com";
    const canonical = domain + pathname;
    const fullTitle = title
      ? `${title} | Xyphora Prime`
      : "IT Company in Jaffna, Sri Lanka | Xyphora Prime";

    const desc = description ||
      "Xyphora Prime provides professional IT solutions, website development, mobile apps, POS and software development in Sri Lanka.";

    const imageUrl = new URL(image, domain).href;

    document.title = fullTitle;

    function setMeta(key, value, type = "name") {
      let element = document.head.querySelector(
        `meta[${type}="${key}"]`
      );

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(type, key);
        document.head.appendChild(element);
      }

      element.setAttribute("content", value);
    }

    setMeta("description", desc);
    setMeta("robots", noindex
      ? "noindex, follow"
      : "index, follow, max-image-preview:large"
    );

    setMeta("og:title", fullTitle, "property");
    setMeta("og:description", desc, "property");
    setMeta("og:url", canonical, "property");
    setMeta("og:image", imageUrl, "property");

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", desc);
    setMeta("twitter:image", imageUrl);

    let link = document.head.querySelector(
      'link[rel="canonical"]'
    );

    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }

    link.href = canonical;

  }, [title, description, image, pathname, noindex]);

  return null;
}
export function Closing(){
 const ref=useRef(null), video=useRef(null);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)'); const sync=()=>{if(m.matches)video.current?.pause();else video.current?.play().catch(()=>{});};sync();m.addEventListener('change',sync);return()=>m.removeEventListener('change',sync)},[]);
 function move(e){if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=e.currentTarget.getBoundingClientRect();ref.current.style.setProperty('--mx',`${(e.clientX-r.left-r.width/2)/25}px`);ref.current.style.setProperty('--my',`${(e.clientY-r.top-r.height/2)/25}px`);}
 return <section className="closing xp-closing" ref={ref} onPointerMove={move} onPointerLeave={()=>{ref.current.style.setProperty('--mx','0px');ref.current.style.setProperty('--my','0px')}}><div className="wrap xp-closing-layout"><div className="xp-closing-copy"><Eyebrow>GOOD WORK STARTS WITH A CONVERSATION</Eyebrow><h2>Your next chapter.<br/><em>Let’s build it together.</em></h2><p>From your first idea to your next breakthrough.</p><Link className="xp-footer-cta" to="/contact">Start your project <ArrowUpRight size={21}/></Link></div><div className="xp-closing-media" aria-hidden="true"><video ref={video} muted loop playsInline preload="metadata" poster="/images/footer-logo-poster.webp" src="/images/footer-logo-loop.mp4"/></div></div></section>
}
