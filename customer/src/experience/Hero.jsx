import React, { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Flame } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import { ingredients, tray } from './menu';
import { jump, observeScene, resetTilt, tilt, useLight } from './motion';
import { Ingredient, Photo } from './Shared';

// The outline follows the original brass tray and its two open handles.
function TrayClip() {
  return <svg width="0" height="0" aria-hidden="true" style={{ position:'absolute' }}>
    <defs><clipPath id="brass" clipPathUnits="objectBoundingBox">
      <path transform="scale(.000833333 .00124844)" clipRule="evenodd" d="M122 282 113 178Q116 141 163 137L349 120Q348 52 364 88L391 116L407 115Q372 78 450 79L446 54Q448 48 526 62Q516 32 584 46Q582 17 596 21Q651 28 683 46Q684 28 790 91Q861 84 881 126L917 216C1025 204 1117 361 1007 437L1066 580Q1088 644 1016 652L247 716Q166 721 163 667L145 506C6 459 9 285 122 282ZM127 317C54 265 65 475 142 468ZM934 248C997 205 1067 410 991 398Z" />
    </clipPath></defs>
  </svg>;
}

export default function Hero({ dish, hasSpecials, onSpecials }) {
  const { restaurant, setSelectedDish } = useMenu();
  const root = useRef();
  const simple = useLight();
  useEffect(() => {
    if (!simple) return observeScene(root.current, (_, rect) => {
      root.current.style.setProperty('--push', Math.max(0, -rect.top / rect.height));
    });
  }, [simple]);
  const tagline = restaurant?.tagline || 'Every Dish Tells a Story';
  const split = tagline.lastIndexOf(' ') + 1;
  return <section id="welcome" ref={root} className="q-hero" onPointerMove={tilt} onPointerLeave={resetTilt}>
    <div className="q-wrap">
      <div className="q-copy">
        <div className="q-arabic" lang="ar" dir="rtl">{restaurant?.arabicName}</div>
        <h1>{tagline.slice(0, split)}<em>{tagline.slice(split)}{/[.!?]$/.test(tagline) ? '' : '.'}</em></h1>
        <p>{restaurant?.subtitle}</p>
        <div className="q-actions">
          <button className="q-primary" onClick={() => jump('explore-categories')}>Explore Menu <ArrowRight size={19} /></button>
          <button className="q-link" onClick={onSpecials}><Flame size={19} />{hasSpecials ? "Today's Specials" : 'Popular Dishes'}</button>
        </div>
      </div>
      {dish && <div className="q-stage">
        <div className="q-orbit" />
        <TrayClip />
        <button className={'q-platter' + (tray(dish) ? ' brass' : '')} onClick={() => setSelectedDish(dish)}
          aria-label={'View ' + dish.name}>
          <Photo id={dish._id} eager src={dish.primaryImage} alt={dish.name} sizes="(max-width: 760px) 90vw, 55vw" />
          {dish.preparationMethods?.includes('grilled') && <span className="q-steam"><i/><i/><i/></span>}
        </button>
        {ingredients(dish).slice(0,3).map(({sprite}, i) => <Ingredient key={i} sprite={sprite}
          style={{'--i': i}} />)}
        <button className="q-caption" onClick={() => setSelectedDish(dish)}>{dish.name} <ArrowUpRight size={17}/></button>
      </div>}
    </div>
  </section>;
}
