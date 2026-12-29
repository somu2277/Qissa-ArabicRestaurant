import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import { categoryIdOf } from './menu';
import { light } from './motion';
import { Filters, Photo } from './Shared';

export default function Categories() {
  const { categories, activeCategory, setActiveCategory, isNavigatingRef, scrollToCategory,
    dishCountsByCategory, filteredItems, searchQuery } = useMenu();
  const row = useRef();
  const bar = useRef();
  const all = [{_id:'all', name:'All Categories'}, ...categories];
  useEffect(() => {
    const sections = [...document.querySelectorAll('section[data-category-id]')];
    let observer;
    function watch() {
      observer?.disconnect();
      const top = bar.current.offsetHeight + document.getElementById('q-nav').offsetHeight + 46;
      observer = new IntersectionObserver(() => {
        if (isNavigatingRef.current) return;
        const visible = sections.findLast(el => el.getBoundingClientRect().top <= top + 1);
        setActiveCategory(visible?.dataset.categoryId || 'all');
      }, {rootMargin: '-' + top + 'px 0px -' + Math.max(0, innerHeight - top - 2) + 'px 0px'});
      sections.forEach(el => observer.observe(el));
      observer.observe(row.current);
    }
    watch();
    addEventListener('resize', watch);
    return () => { observer.disconnect(); removeEventListener('resize', watch); };
  }, [categories, searchQuery, isNavigatingRef, setActiveCategory]);
  useEffect(() => {
    const tab = bar.current.querySelector('[aria-current]');
    if (!tab) return;
    const strip = tab.parentNode;
    strip.scrollTo({left:tab.offsetLeft - (strip.clientWidth - tab.offsetWidth)/2, behavior:light()?'instant':'smooth'});
  }, [activeCategory, categories]);
  const pan = step => row.current.scrollBy({left:row.current.clientWidth * .72 * step,behavior:light()?'instant':'smooth'});
  return <>
    <div className="q-wrap q-categories">
      <div className="q-category-title"><h2>Explore by <em>Category</em></h2>
        <div className="q-pager">
          <button aria-label="Previous categories" onClick={() => pan(-1)}><ChevronLeft/></button>
          <button aria-label="Next categories" onClick={() => pan(1)}><ChevronRight/></button>
        </div>
      </div>
      <div className="q-tiles no-scrollbar" ref={row}>
        {all.map(cat => {
          const candidates = filteredItems.filter(d => cat._id === 'all' || categoryIdOf(d) === cat._id);
          const photo = candidates.find(d => d.primaryImage?.includes('/uploads/')) || candidates[0];
          const usePhoto = !cat.image || cat.image.includes('images.unsplash.com');
          return <button key={cat._id} aria-pressed={activeCategory === cat._id} onClick={() => scrollToCategory(cat._id)}>
            <Photo id={usePhoto ? photo?._id : undefined} src={(usePhoto && photo?.primaryImage) || cat.image} sizes="145px"/>
            <b>{cat.name}</b><small>{dishCountsByCategory[cat._id] ?? 0} dishes</small>
          </button>;
        })}
      </div>
    </div>
    <div id="sticky-category-bar" ref={bar}>
      <div className="q-wrap">
        <div className="q-tabs no-scrollbar">
          {all.map(cat => <button key={cat._id} aria-current={activeCategory === cat._id ? 'true' : undefined}
            onClick={() => scrollToCategory(cat._id)}>{cat.name}</button>)}
        </div>
        <Filters/>
      </div>
    </div>
  </>;
}
