import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import { Diet, Filters, Pager, Photo, Rating } from './Shared';
import { observeScene, smooth, useLight } from './motion';

const wrap = (n, length) => (n % length + length) % length;

function Ring({ dishes, selected }) {
  const { setSelectedDish } = useMenu();
  const stage = useRef();
  const simple = useLight();
  const controls = useRef({});
  const [current, setCurrent] = useState(0);
  const ids = dishes.map(d => d._id).join(',');
  const count = dishes.length;

  useLayoutEffect(() => {
    const el = stage.current;
    const keys = ids.split(',');
    const cards = Array.from(el.children);
    const step = Math.min(1, count - 1);
    let pos = Math.max(0, keys.indexOf(selected.current));
    let target = pos;
    let frame, settle, start, lastWheel = -Infinity, scrolled = null, suppressed = false;
    let base = pos;

    const render = () => {
      const index = wrap(Math.round(pos), count);
      selected.current = keys[index];
      setCurrent(index);
      const width = cards[0].offsetWidth;
      cards.forEach((card, i) => {
        const offset = wrap(i - pos + count / 2, count) - count / 2;
        const distance = Math.abs(offset);
        if (distance >= 2.5) {
          card.style.visibility = 'hidden';
          card.tabIndex = -1;
          card.removeAttribute('aria-current');
          return;
        }
        const angle = Math.min(distance, 3) * .48;
        const depth = 1 - Math.cos(angle);
        const x = simple ? offset : Math.sign(offset) * Math.sin(angle) * 2.18;
        const z = simple ? 0 : -depth * 2.15;
        card.style.transform = 'translate(-50%, -50%) translate3d(' + x * width + 'px,' +
          (simple ? 0 : depth * width * .41) + 'px,' + z * width + 'px) rotateY(' +
          (simple ? 0 : -offset * 19) + 'deg) rotateZ(' + (simple ? 0 : offset * 4) + 'deg)';
        card.style.zIndex = 100 - Math.round(distance * 10);
        const opacity =
          (count < 3 ? 1 : 1 - smooth((distance - Math.min(2.15, count / 2 - .34)) / .34));
        card.style.opacity = opacity;
        card.style.filter = 'brightness(' + (1 - .072 * distance) + ')';
        card.style.visibility = opacity < .03 ? 'hidden' : 'visible';
        card.tabIndex = i === index ? 0 : -1;
        card.dataset.offset = offset;
        if (i === index) card.setAttribute('aria-current', 'true');
        else card.removeAttribute('aria-current');
      });
    };
    const tick = () => {
      frame = 0;
      pos += (target - pos) * .16;
      if (simple || Math.abs(target - pos) < .002) pos = target;
      render();
      if (pos !== target) frame = requestAnimationFrame(tick);
    };
    const go = value => {
      target = value;
      frame ||= requestAnimationFrame(tick);
    };
    const move = delta => {
      go(Math.round(target) + delta);
      base = target - (scrolled ?? 0);
    };
    controls.current = {
      move,
      select(i) {
        if (suppressed) return;
        const offset = Number(cards[i].dataset.offset);
        if (Math.abs(offset) < .5) return true;
        go(Math.round(pos + offset));
        base = target - (scrolled ?? 0);
      },
      down(e) {
        suppressed = false;
        if (count > 1 && e.isPrimary) start = { x: e.clientX, y: e.clientY, pos };
      },
      drag(e) {
        if (!start) return;
        const dx = start.x - e.clientX;
        if (!suppressed && Math.abs(start.y - e.clientY) > 9) { start = null; return; }
        if (Math.abs(dx) < 7 && !suppressed) return;
        suppressed = true;
        el.setPointerCapture(e.pointerId);
        go(start.pos + dx / (cards[0].offsetWidth * .8));
      },
      up(e) {
        if (start && suppressed) {
          const dx = start.x - e.clientX;
          go(Math.round(target + Math.sign(dx) * (Math.abs(dx) > 32 ? .32 : 0)));
          base = target - (scrolled ?? 0);
        }
        start = null;
      },
      wheel(e) {
        if (Math.abs(e.deltaX) <= Math.max(6, Math.abs(e.deltaY))) return;
        if (e.timeStamp - lastWheel > 250) move(Math.sign(e.deltaX));
        lastWheel = e.timeStamp;
      },
    };
    render();
    const resize = new ResizeObserver(render);
    resize.observe(el);
    const release = observeScene(el, progress => {
      if (simple || !step) return;
      const value = smooth((progress - .23) / .27) - 1 + smooth((progress - .5) / .27);
      if (!start) {
        if (scrolled === null) {
          if (progress < .23 && pos === 0) pos = target = value;
          base = target - value;
        }
        go(base + value);
        clearTimeout(settle);
        settle = setTimeout(() => { if (!start) go(Math.round(target)); }, 150);
      }
      scrolled = value;
    });
    return () => { cancelAnimationFrame(frame); clearTimeout(settle); release(); resize.disconnect(); };
  }, [ids, count, simple, selected]);

  return <div className="q-ring" role="region" aria-roledescription="carousel" aria-label="Featured dishes"
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        controls.current.move(event.key === 'ArrowLeft' ? -1 : 1);
        stage.current.focus({ preventScroll: true });
      } else if (event.target === stage.current && event.key === 'Enter') setSelectedDish(dishes[current]);
    }}>
    <div className="q-track" ref={stage} tabIndex={-1}
      onWheel={e => controls.current.wheel(e)} onPointerDown={e => controls.current.down(e)}
      onPointerMove={e => controls.current.drag(e)} onPointerUp={e => controls.current.up(e)}
      onPointerCancel={e => controls.current.up(e)}>
      {dishes.map((dish, i) =>
        <button key={dish._id} className="q-float" data-id={dish._id}
          aria-label={(i === current ? 'View ' : 'Focus ') + dish.name}
          onClick={e => {
            if ((e.detail === 0 && i === current) || controls.current.select(i)) setSelectedDish(dish);
          }}>
          <Photo id={dish._id} src={dish.primaryImage} alt={dish.name} sizes="(max-width: 600px) 70vw, 360px"/>
          <span className="q-meta"><Diet dish={dish}/><Rating dish={dish} /></span>
          <strong>{dish.name}</strong><span lang="ar">{dish.arabicName}</span>
          <span className="q-price">₹{dish.price} <span>View Dish <ArrowUpRight size={16}/></span></span>
        </button>)}
    </div>
    <Pager index={current} length={count} label="dish" move={delta => controls.current.move(delta)} />
  </div>;
}

export default function Showcase({ offers, popular, lineup, mode, setMode }) {
  const specials = mode === 'specials' && offers.length > 0;
  const specialFocus = useRef(null);
  const popularFocus = useRef(null);
  const picks = popular.length ? popular : lineup;
  const list = specials ? offers : picks.slice(0, 12);
  // Keep the current card in the shortlist across reordering and replacement photos.
  if (!specials && picks.length > list.length) {
    const retained = picks.find(d => d._id === popularFocus.current);
    if (retained && !list.includes(retained)) list[list.length - 1] = retained;
  }

  return <section className="q-showcase">
    <span className="q-kicker">At the table</span>
    <h2>{specials ? <>Today’s <em>Specials</em></> : <>Popular <em>Dishes</em></>}</h2>
    <div className="q-switch">
      <Filters />
      {offers.length > 0 && <button className="q-link" onClick={() => setMode(specials ? 'popular' : 'specials')}>
        {specials ? 'Popular dishes' : 'Today’s specials'} <ArrowUpRight size={16} /></button>}
    </div>
    {list.length ? <Ring dishes={list} selected={specials ? specialFocus : popularFocus}/> : <p>No featured dishes available.</p>}
  </section>;
}
