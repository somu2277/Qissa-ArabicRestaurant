import React from 'react';
import { ArrowLeft, ArrowRight, Star, Utensils } from 'lucide-react';
import { PrintedPhoto, hasPrint } from './PrintedPhoto';
import snapshot from '../data/fallbackMenu.json';
import { useMenu } from '../context/MenuContext';
import { resolveDishImage } from '../utils/imageHelper';

const catalog = new Map(snapshot.menuItems.map(d => [d._id, d]));
export function Photo({ id, src, alt = '', sizes = '(max-width: 639px) 48vw, 320px', eager, className }) {
  const [failed, setFailed] = React.useState(null);
  const original = catalog.get(id);
  const stock = src?.includes('images.unsplash.com') && original?.primaryImage === src;
  if (stock && hasPrint(id)) return <PrintedPhoto id={id} alt={alt} className={className} />;
  if (stock || !src || failed === src) return <span className="q-missing" role="img" aria-label={alt ? alt + ' · Photo unavailable' : 'Photo unavailable'}><Utensils /></span>;
  const url = resolveDishImage(src);
  const small = resolveDishImage(src, 440);
  return <img className={className} src={url} alt={alt} draggable="false"
    srcSet={url !== small ? small + ' 440w, ' + url + ' 1200w' : undefined}
    sizes={sizes} decoding="async" loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(src)} />;
}

export function Brand() {
  return <span className="q-brand"><img src="/qissa.svg" width="44" height="48" alt="" />
    <span>Qissa<small>Arabic Restaurant</small></span></span>;
}

export function Rating({ dish }) {
  if (!(dish.totalRatings > 0 && dish.averageRating)) return null;
  return <span className="q-rating"><Star size={14} fill="currentColor" /> {dish.averageRating.toFixed(1)} ({dish.totalRatings})</span>;
}

export function Diet({ dish }) {
  if (typeof dish.isVeg !== 'boolean') return null;
  return <span className="q-diet" data-veg={dish.isVeg}><i />{dish.isVeg ? 'Veg' : 'Non-Veg'}</span>;
}

export function Filters() {
  const { dietaryFilter, setDietaryFilter } = useMenu();
  return <div className="q-filters" role="group" aria-label="Dietary filter">
    {['all','veg','non-veg'].map((value, i) => <button key={value} aria-pressed={dietaryFilter === value}
      onClick={() => setDietaryFilter(value)}>{i === 0 ? 'All' : <Diet dish={{ isVeg: i === 1 }} />}</button>)}
  </div>;
}

export function Pager({ index, length, move, label }) {
  if (length < 2) return null;
  return <div className="q-pager">
    <button aria-label={'Previous ' + label} onClick={() => move(-1)}><ArrowLeft size={19} /></button>
    <span aria-live="polite">{String(index + 1).padStart(2, '0')} <i /> {String(length).padStart(2, '0')}</span>
    <button aria-label={'Next ' + label} onClick={() => move(1)}><ArrowRight size={19} /></button>
  </div>;
}

export function Ingredient({ sprite, style }) {
  return <i aria-hidden="true" className="q-ingredient" style={{...style,
    backgroundPosition: (sprite % 3 * 50) + '% ' + (Math.floor(sprite / 3) * 50) + '%' }} />;
}

export function Suggestion({ dish, onSelect }) {
  return <button className="q-suggestion" onClick={() => onSelect(dish)}>
    <Photo id={dish._id} src={dish.primaryImage} sizes="175px" />
    <span><b>{dish.name}</b><small lang="ar">{dish.arabicName}</small>
    <Diet dish={dish} /> <Rating dish={dish} />
    {dish.matchReason && <small>{dish.matchReason}</small>}
    <strong>₹{dish.price} <ArrowRight size={16} /></strong></span>
  </button>;
}
