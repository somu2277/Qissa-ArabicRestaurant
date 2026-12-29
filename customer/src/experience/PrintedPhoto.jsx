import React from 'react';

// Coordinates in the supplied 648 x 1152 printed menu, in original orientation.
// These are image references only. Dish data and categories come from the API.
const pages = import.meta.glob('../../../assets/images/menu-*.jpg', { eager: true, import: 'default' });
const windows = {
  '6af6dfd55fb873fbda4451c9': ['soups', 412, 194, 150, 112],
  '6af6dfd55fb873fbda4451ca': ['soups', 222, 335, 164, 108],
  '6af6dfd55fb873fbda4451cb': ['soups', 97, 506, 158, 157],
  '6af6dfd55fb873fbda4451cc': ['soups', 516, 480, 110, 68],
  '6af6dfd55fb873fbda4451ce': ['soups', 525, 605, 129, 120],
  '6af6dfd55fb873fbda4451cf': ['soups', 368, 757, 116, 119],
  '6af6dfd55fb873fbda4451d1': ['bowls', 315, 146, 127, 143],
  '6af6dfd55fb873fbda4451d3': ['bowls', 113, 277, 149, 162],
  '6af6dfd55fb873fbda4451d5': ['meze', 366, 126, 74, 76],
  '6af6dfd55fb873fbda4451d9': ['meze', 364, 348, 80, 83],
  '6af6dfd55fb873fbda4451dd': ['meze', 176, 704, 124, 95],
  '6af6dfd55fb873fbda4451df': ['meze', 389, 716, 115, 105],
  '6af6dfd55fb873fbda4451e0': ['kebabs', 383, 390, 86, 84],
  '6af6dfd55fb873fbda4451e2': ['kebabs', 186, 410, 78, 62],
  '6af6dfd55fb873fbda4451e3': ['kebabs', 580, 394, 80, 81],
  '6af6dfd55fb873fbda4451e5': ['shawarma', 553, 314, 137, 98],
  '6af6dfd55fb873fbda4451e9': ['shawarma', 348, 110, 83, 81],
  '6af6dfd55fb873fbda4451ea': ['grills', 554, 803, 168, 112],
  '6af6dfd55fb873fbda4451ec': ['shawarma', 189, 578, 151, 98],
  '6af6f7fd85aba877929aa5b9': ['shawarma', 582, 591, 153, 98],
  '6af6dfd55fb873fbda4451f3': ['desserts', 81, 866, 178, 120],
};

export function PrintedPhoto({ id, alt, className }) {
  const frame = windows[id];
  if (!frame) return null;
  const [page,x,y,width,height] = frame;
  const upright = page === 'soups';
  const cx = upright ? x : y;
  const cy = upright ? y : -x;
  return <svg viewBox={[cx-width/2, cy-height/2, width, height].join(' ')} preserveAspectRatio="xMidYMid slice"
    aria-label={alt} role="img" className={'q-print ' + (className || '')}>
    <image href={pages['../../../assets/images/menu-' + page + '.jpg']} width="648" height="1152"
      transform={upright ? undefined : 'rotate(-90)'} />
  </svg>;
}
export const hasPrint = id => Object.hasOwn(windows, id);
