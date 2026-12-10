import React,{useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {ArrowUpRight,ArrowRight,ArrowLeft,Pause,Play,Globe,MessageCircle,Plus,Compass,PenTool,Code2,Rocket} from 'lucide-react';
const steps=[['Discover','We listen, ask questions and map the problem before choosing a solution.',Compass],['Design','We shape journeys and interfaces, then review the experience together.',PenTool],['Develop','We turn the agreed design into working software in reviewable stages.',Code2],['Deliver & evolve','We test, hand over and plan what comes after launch.',Rocket]];
export default function Process(){const [active,setActive]=useState(0);return <div className="process-list">{steps.map(([title,text,Icon],i)=><div key={title} className={active===i?'active':''}><button aria-expanded={active===i} onClick={()=>setActive(i)}><span>0{i+1}</span><Icon size={20}/><h3>{title}</h3><Plus size={18}/></button>{active===i&&<p>{text}</p>}</div>)}</div>}
