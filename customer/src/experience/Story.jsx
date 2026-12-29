import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import { ingredients, tray } from './menu';
import { observeScene, smooth, useLight } from './motion';
import { Diet, Ingredient, Pager, Photo, Rating } from './Shared';

function Assembly({ dish }) {
  const root = useRef();
  const canvas = useRef();
  const simple = useLight();
  const parts = ingredients(dish);
  const isDrink = dish.mealRole === 'drink' || dish.categoryId?.slug === 'drinks-beverages';
  const isRice = parts.some(p => p.sprite === 6);
  useEffect(() => {
    if (simple) {
      root.current.style.setProperty('--finish', 1);
      return;
    }
    const layer = root.current;
    const surface = canvas.current;
    const elements = layer.querySelectorAll('.q-ingredient');
    let model, pending = false, closed = false;
    let progress = 0;
    function fallback() { layer.classList.remove('modeled'); }
    surface.addEventListener('webglcontextlost', fallback);
    const stop = observeScene(layer, value => {
      progress = smooth((value - .08) / .41);
      const finish = smooth((progress - .7) / .29);
      layer.style.setProperty('--finish', finish);
      layer.style.setProperty('--enter', smooth(progress * 5));
      if (!isDrink && !pending && progress < 1) {
        pending = true;
        import('./plate').then(({createPlate}) => {
          if (closed) return;
          model = createPlate(surface);
          if (model) {
            layer.classList.add('modeled');
            model.draw(progress);
          }
        }).catch(fallback);
      }
      if (finish < 1) model?.draw(progress);
      elements.forEach((piece, i) => {
        const t = smooth((progress - i * .075) / .79);
        const angle = i * 2.4 + t * (isDrink ? 4.8 : isRice ? .7 : 1.9);
        const distance = (1 - .84*t) * (isDrink ? 110 : 144);
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance * .74;
        const y = (isDrink ? -92 + 170*t : -109 + 165*t*t) + (i%3)*25 + z*.17;
        piece.style.transform = 'translate3d(' + x + '%, ' + y + '%, ' + z + 'px) rotateX(' +
          (t * (isRice ? 56 : 33)) + 'deg) rotateZ(' + (angle*42) + 'deg) scale(' + (1-.38*t) + ')';
      });
    });
    return () => {
      closed = true;
      surface.removeEventListener('webglcontextlost', fallback);
      model?.dispose();
      fallback();
      stop();
    };
  }, [dish._id, parts.length, isDrink, isRice, simple]);
  return <div className={'q-assembly' + (isDrink ? ' drink' : '')} ref={root} aria-hidden="true">
    <div className="q-prep">
      <canvas ref={canvas} />
      {parts.map(({sprite}, i) => <Ingredient key={i} sprite={sprite} />)}
    </div>
    <div className={'q-finish' + (tray(dish) ? ' brass' : '')}>
      <Photo id={dish._id} src={dish.primaryImage} sizes="(max-width: 700px) 85vw, 540px"/>
    </div>
  </div>;
}

export default function Story({ dishes }) {
  const [id, select] = useState(null);
  const { setSelectedDish } = useMenu();
  const index = Math.max(0, dishes.findIndex(d => d._id === id));
  const dish = dishes[index];
  if (!dish) return null;
  return <section className="q-story">
    <div className="q-wrap">
      <Assembly dish={dish}/>
      <div className="q-narrative">
        <span className="q-kicker">From the kitchen</span>
        <h2>{dish.name}</h2>
        <span lang="ar">{dish.arabicName}</span>
        <div className="q-meta"><Diet dish={dish} /><Rating dish={dish}/></div>
        <p>{dish.description}</p>
        <div className="q-actions">
          <button className="q-primary" onClick={() => setSelectedDish(dish)}>View Dish · ₹{dish.price} <ArrowUpRight size={17} /></button>
          <Pager length={dishes.length} index={index} label="story"
            move={step => select(dishes[(index + step + dishes.length) % dishes.length]._id)}/>
        </div>
      </div>
    </div>
  </section>;
}
