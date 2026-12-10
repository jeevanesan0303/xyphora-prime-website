import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ArrowLeft,ArrowRight,Pause,Play,Linkedin,Instagram,Github,Facebook} from 'lucide-react';
import {useReducedMotion} from 'framer-motion';
import {usePublic} from '../data/content';
import {Heading} from './SiteUI';
export default function TeamSection({full=false}){
 const {data,loading}=usePublic(),people=data.staff||[],track=useRef(null),reduce=useReducedMotion();const [paused,setPaused]=useState(false),[hover,setHover]=useState(false),[focus,setFocus]=useState(false);
 function move(direction=1){const el=track.current;if(!el)return;const card=el.firstElementChild;if(!card)return;const amount=card.getBoundingClientRect().width+24;const max=el.scrollWidth-el.clientWidth;el.scrollTo({left:direction>0&&el.scrollLeft>=max-8?0:direction<0&&el.scrollLeft<=8?max:el.scrollLeft+amount*direction,behavior:reduce?'auto':'smooth'})}
 useEffect(()=>{if(paused||hover||focus||reduce||full||people.length<2)return;const timer=setInterval(()=>move(),4500);return()=>clearInterval(timer)},[paused,hover,focus,reduce,full,people.length]);
 return <section className="team-section section" id="team"><div className="wrap"><Heading label="THE PEOPLE BEHIND THE POSSIBLE" title={<>Different minds.<br/><em>One shared ambition.</em></>} text="A team of developers and designers who care about the people on the other side of the screen." link={!full?'Meet the team':undefined} to="/about#team"/>
 {!full&&<div className="team-controls"><span>Meet your collaborators</span><button className="icon-button" onClick={()=>move(-1)} aria-label="Previous team member"><ArrowLeft size={17}/></button><button className="icon-button" onClick={()=>setPaused(!paused)} aria-pressed={paused} aria-label={paused?'Play team carousel':'Pause team carousel'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button><button className="icon-button" onClick={()=>move(1)} aria-label="Next team member"><ArrowRight size={17}/></button></div>}
 <div ref={track} className={full?'team-grid':'team-track'} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}} aria-label="Our team">{people.map((p,i)=><article className="person" key={p.id}><div className="person-photo">{p.image_url?<img src={p.image_url} alt={p.name} loading="lazy"/>:<span className="initial">{p.name?.charAt(0)}</span>}<span className="person-number">0{i+1}</span><div className="person-social">{[['linkedin_url',Linkedin,'LinkedIn'],['facebook_url',Facebook,'Facebook'],['instagram_url',Instagram,'Instagram'],['github_url',Github,'GitHub']].filter(([k])=>/^https?:\/\//i.test(p[k]||'')).map(([k,Icon,label])=><a key={k} href={p[k]} target="_blank" rel="noreferrer" aria-label={p.name+' on '+label}><Icon size={17}/></a>)}</div></div><div className="person-details"><h3>{p.name}</h3><p>{p.position||'Associate Software Engineer'}</p></div></article>)}</div>
 {!people.length&&<p className="empty-message">{loading?'Loading team profiles…':'Team profiles will appear here when published.'}</p>}
 </div></section>
}
