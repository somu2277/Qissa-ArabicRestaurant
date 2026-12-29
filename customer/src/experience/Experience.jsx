import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Bot, Clock3, MapPin, Menu, Phone, Search, Sparkles, X } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import { AnnouncementStrip } from '../components/layout/AnnouncementStrip';
import { FoodGrid } from '../components/menu/FoodGrid';
import { SearchBar } from '../components/menu/SearchBar';

import { features } from './menu';
import { jump } from './motion';
import { Brand, Photo } from './Shared';
import Hero from './Hero';
import Categories from './Categories';
import './experience.css';

const Assistant = lazy(() => import('../components/chatbot/FoodAssistant').then(m => ({ default:m.FoodAssistant })));
const Story = lazy(() => import('./Story'));
const Showcase = lazy(() => import('./Showcase'));
const Detail = lazy(() => import('../components/menu/FoodDetailModal').then(m => ({default:m.FoodDetailModal})));

function Navigation({ specials, story, onSpecials }) {
  const { currentTable, openAssistant, restaurant } = useMenu();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('welcome');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, {rootMargin: '-15% 0px -25% 0px'});
    const sections = Array.from(document.querySelectorAll('.q-page > section, .q-page > main, .q-page > footer'));
    sections.forEach(el => observer.observe(el));
    const close = event => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => { observer.disconnect(); window.removeEventListener('keydown', close); };
  }, [story, specials]);
  function go(id) {
    setOpen(false);
    if (id === 'specials-section') onSpecials();
    else jump(id);
    if (id === 'search-anchor') document.querySelector('#search-anchor input')?.focus({preventScroll:true});
  }
  return <header id="q-nav">
    <div className="q-wrap">
      <button onClick={() => go('welcome')} aria-label="Qissa home"><Brand /></button>
      <nav className={open ? 'expanded' : ''}>
        {[['welcome','Home'], ['explore-categories','Menu'], ['specials-section', specials ? "Today’s Specials" : 'Popular'], ['visit','Visit Us']].map(([id,name]) =>
          <button key={id} onClick={() => go(id)} aria-current={active === id || (active === 'story' && id === 'welcome') ? 'location' : undefined}>{name}</button>)}
      </nav>
      <div className="q-tools">
        {currentTable && <span className="q-table">Table {currentTable.label}</span>}
        <button aria-label="Search" className="q-round" onClick={() => go('search-anchor')}><Search size={20}/></button>
        {restaurant?.chatbotSettings?.isEnabled !== false && <button className="q-ask" onClick={() => { setOpen(false); openAssistant(); }}><Sparkles size={17}/> Ask Qissa</button>}
        <button className="q-toggle" aria-label="Navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>;
}

function Visit({ lineup }) {
  const { restaurant, setSelectedDish } = useMenu();
  const {address, phone, openingHours, socialLinks} = restaurant || {};
  return <footer id="visit">
    <div className="q-wrap">
      <div className="q-gallery">{lineup.slice(0,5).map(d =>
        <button key={d._id} onClick={() => setSelectedDish(d)}><Photo id={d._id} src={d.primaryImage} alt={d.name} sizes="240px"/></button>)}
      </div>
      <div className="q-info">
        <div><Brand /><p lang="ar">{restaurant?.arabicName}</p></div>
        <div>{address && <p><MapPin/>{address}</p>}{openingHours && <p><Clock3/>{openingHours}</p>}
          {phone && <a href={'tel:' + phone}><Phone/>{phone}</a>}
        </div>
        <div>
          {socialLinks?.instagram && <a href={socialLinks.instagram}>Instagram</a>}
          {socialLinks?.facebook && <a href={socialLinks.facebook}>Facebook</a>}
          {socialLinks?.whatsapp && <a href={'https://wa.me/' + socialLinks.whatsapp.replace(/\D/g,'')}>WhatsApp</a>}
          <a href="/?view=classic">Classic menu</a>
        </div>
      </div>
    </div>
  </footer>;
}

function AssistantLauncher() {
  const { assistantOpen, openAssistant } = useMenu();
  // Defer the conversation UI, then keep it mounted to retain chat history.
  const [started, setStarted] = useState(false);
  useEffect(() => { if (assistantOpen) setStarted(true); }, [assistantOpen]);
  const launch = <button className="q-assistant fixed z-30 grid place-items-center w-12 h-12 sm:w-14 sm:h-14 rounded-full text-white"
    aria-label="Food Assistant" onClick={() => openAssistant()}><Bot size={25}/></button>;
  if (!started && !assistantOpen) return launch;
  return <Suspense fallback={launch}><Assistant isOpenExternal={assistantOpen}/></Suspense>;
}

export function Experience() {
  const { available, popularDishes, specials, selectedDish, restaurant } = useMenu();
  const picks = useMemo(() => features(available, specials, popularDishes), [available, specials, popularDishes]);
  const [mode, setMode] = useState('popular');
  const onSpecials = () => {
    setMode('specials');
    jump('specials-section');
  };
  const hasSpecials = !!picks.offers.length;
  return <div className="q-page">
    <AnnouncementStrip />
    <Navigation onSpecials={onSpecials} specials={hasSpecials} story={!!picks.stories.length}/>
    <Hero onSpecials={onSpecials} dish={picks.hero} hasSpecials={hasSpecials}/>
    <section id="story" hidden={!picks.stories.length}>
      <Suspense fallback={<div className="q-story"/>}><Story dishes={picks.stories}/></Suspense>
    </section>
    <section id="specials-section">
      <Suspense fallback={<div className="q-showcase"/>}><Showcase {...picks} mode={mode} setMode={setMode}/></Suspense>
    </section>
    <main id="explore-categories">
      <Categories/>
      <div className="q-wrap">
        <div id="search-anchor"><SearchBar/></div>
        <FoodGrid/>
      </div>
    </main>
    <Visit lineup={picks.lineup}/>
    {restaurant?.chatbotSettings?.isEnabled !== false && <AssistantLauncher/>}
    {selectedDish && <Suspense fallback={null}><Detail key={selectedDish._id}/></Suspense>}
  </div>;
}
