import './style.css';
import React,{useEffect,useState} from 'react';
import {Link,useLocation,Navigate} from 'react-router-dom';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {ArrowUpRight,ArrowRight,ArrowLeft,Pause,Play,Globe,MessageCircle,Plus,Compass,PenTool,Code2,Rocket} from 'lucide-react';
import Navbar from './components/Header/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import NewsPage from './pages/News/NewsPage';
import ServicesPage from './pages/Services/ServicesPage';
import WorkPage from './pages/Work/WorkPage';
import BlogPage from './pages/Blog/BlogPage';
import ContactPage from './pages/Contact/ContactPage';
import {Eyebrow,Closing,Cursor,PageMeta} from './components/SiteUI';
import {usePublic} from './data/content';
import {mergeServices} from './data/services';
import './page-heroes.css';
import './site-refresh.css';
const AdminWorkspace=React.lazy(()=>import('./AdminWorkspace'));
export default function App(){const loc=useLocation(),[dark,setDark]=useState(()=>{try{return localStorage.getItem('xy-theme')==='dark'}catch{return false}});const {data,errors,reload,demo}=usePublic(),services=mergeServices(data.services),page=loc.pathname.split('/')[1];
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('xy-theme',dark?'dark':'light')}catch{}},[dark]);
 useEffect(()=>{if(loc.hash){requestAnimationFrame(()=>document.getElementById(loc.hash.slice(1))?.scrollIntoView())}else window.scrollTo({top:0,behavior:'auto'})},[loc.pathname,loc.hash]);
 if(page==='admin')return <><PageMeta title="Admin workspace" description="Xyphora Prime administration"/><React.Suspense fallback={<div className="admin-boot">Opening your workspace…</div>}><AdminWorkspace dark={dark} setDark={setDark}/></React.Suspense></>;
 return <><Cursor/><a className="skip-link" href="#main">Skip to content</a><Navbar dark={dark} setDark={setDark} services={services}/>
 {demo&&<div className="demo-note">Design preview · Sample portfolio content · Enquiry sending is disabled</div>}
 <main id="main" className={"xp-page-"+(page||"home")}>{errors.length>0&&<div className="connection-note wrap" role="status">Live content is temporarily unavailable. <button onClick={reload}>Retry</button></div>}{!page?<Home/>:page==='services'?<ServicesPage/>:page==='work'?<WorkPage/>:page==='about'?<About/>:page==='team'?<Navigate to='/about#team' replace/>:page==='news'?<NewsPage/>:page==='blog'?<><PageMeta title="Journal" description="Ideas, practical guides and updates from Xyphora Prime."/><BlogPage/></>:page==='contact'?<ContactPage/>:<section className="wrap page-hero"><PageMeta title="Page not found" description="Explore Xyphora Prime’s services and projects."/><Eyebrow>404 / A DIFFERENT DIRECTION</Eyebrow><h1>This page isn’t here.</h1><Link className="button primary" to="/">Back to home <ArrowRight size={17}/></Link></section>}{page!=='contact'&&<Closing/>}</main><Footer services={services}/><a className="floating-chat" href="https://wa.me/94757233942" target="_blank" rel="noreferrer" aria-label="Chat with Xyphora Prime on WhatsApp"><MessageCircle size={23}/></a></>
}
