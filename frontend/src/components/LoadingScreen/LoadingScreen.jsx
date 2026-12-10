import React,{useEffect,useState} from 'react';
import './LoadingScreen.css';
export default function LoadingScreen(){
 const [progress,setProgress]=useState(1),[done,setDone]=useState(false),[visible,setVisible]=useState(true);
 useEffect(()=>{let frame,finish,hide;const start=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const duration=reduced?350:2800;const tick=now=>{const p=Math.min(100,1+Math.floor((now-start)/duration*99));setProgress(p);if(p<100)frame=requestAnimationFrame(tick);else finish=setTimeout(()=>{setDone(true);hide=setTimeout(()=>setVisible(false),reduced?0:550)},200)};frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);clearTimeout(finish);clearTimeout(hide)}},[]);
 useEffect(()=>{if(!visible)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[visible]);
 if(!visible)return null;
 return <div className={'prime-loader '+(done?'prime-loader-out':'')} role="status" aria-label="Loading Xyphora Prime"><div className="prime-loader-scene"/><div className="prime-loader-grid"/><div className="prime-loader-content"><div className="prime-loader-orbit"><img src="/images/logo1.png" alt=""/></div><h1>XYPHORA<span>PRIME</span></h1><p>INNOVATE · BUILD · ELEVATE</p><div className="prime-loader-number" aria-hidden="true">{String(progress).padStart(2,'0')}<small>%</small></div><div className="prime-loader-track"><i style={{width:progress+'%'}}/></div><div className="prime-loader-caption">INITIALIZING DIGITAL EXPERIENCE</div></div></div>
}
