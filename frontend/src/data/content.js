import React,{createContext,useContext,useEffect,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {demoData} from './demo';
const ctx=createContext({data:{},loading:true,errors:[],reload:()=>{},demo:false});
const names=['staff','projects','blog','news','website','services','testimonials','project-images','categories'];
const demo=import.meta.env.VITE_DEMO_MODE==='true';
export function PublicProvider({children}){
 const location=useLocation();const [tick,setTick]=useState(0),[state,setState]=useState({data:demo?demoData:{},loading:!demo,errors:[]});
 useEffect(()=>{if(demo||location.pathname.startsWith('/admin'))return;const refresh=()=>setTick(t=>t+1);const timer=setInterval(()=>{if(!document.hidden)refresh()},60000);window.addEventListener('focus',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}},[location.pathname]);
 useEffect(()=>{if(demo||location.pathname.startsWith('/admin'))return;let alive=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000),base=(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
 Promise.all(names.map(async name=>{try{const r=await fetch(base+'/api/public/'+name,{signal:controller.signal});if(!r.ok)throw Error();const result=await r.json();if(!Array.isArray(result.data))throw Error();return {name,data:result.data}}catch{return {name,error:true}}})).then(results=>{clearTimeout(timer);if(alive)setState({data:Object.fromEntries(results.filter(x=>!x.error).map(x=>[x.name,x.data])),errors:results.filter(x=>x.error).map(x=>x.name),loading:false})});return()=>{alive=false;clearTimeout(timer);controller.abort()}
 },[location.pathname,tick]);
 return React.createElement(ctx.Provider,{value:{...state,demo,reload:()=>setTick(t=>t+1)}},children);
}
export const usePublic=()=>useContext(ctx);
