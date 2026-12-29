# Qissa customer menu

The new experience opens at `/`. The footer links to the original layout at `/?view=classic`. Both routes share the customer data provider, card, ratings, search and assistant components. The existing table URL stays at `/menu/:qrToken`. The Explore Menu button skips both animated sections.

[Desktop walkthrough](tour.webm) · [Phone walkthrough](phone.webm) · [Full desktop page](full-1360.jpg) · [Full phone page](full-390.jpg)

| Scene | Desktop | Phone |
| --- | --- | --- |
| Welcome | [Hero](desktop.jpg) | [Hero](phone-home.jpg) |
| Kitchen | [Ingredients](assembly.jpg) and [finished dish](reveal.jpg) | [Finished dish](phone-story.jpg) |
| Curved menu | [Carousel](carousel.jpg) | [Swipe view](phone-carousel.jpg) |
| Navigation | [Categories](categories.jpg) and [grills](grills.jpg) | [Categories](phone-categories.jpg) and [salads](phone-menu.jpg) |
| Dish | [Details](details.jpg) | [Sheet](phone-dish.jpg) |
| Chat | [Recommendation](assistant.jpg) | [Recommendation](phone-assistant.jpg) |

The previews use an isolated MongoDB with Qissa's saved 54-dish catalog, including test ratings. The full-page captures use reduced motion so every section is visible at once. The recordings use normal motion.

## Integration

The destination branch starts at `131052e`. The workspace originally pointed at a different remote whose main was one commit ahead. Commit `ae35002` carries over the customer changes from that local commit only. It adds the public snapshot in `customer/src/data/fallbackMenu.json`, customer request timeouts, QR retry, cached menu startup and recovery UI. The admin, server, environment, database schema, and production QR links are unchanged.

New modules live in `customer/src/experience/`.

- `Experience.jsx` connects navigation, menu shortcuts, gallery and contact links. The customer data context supplies the table and restaurant details.
- `Hero.jsx` applies perspective and a custom clip for the photographed brass tray. Other uploaded photos use a round frame.
- `Story.jsx`, `plate.js` and `motion.js` implement scroll-driven assembly, a WebGL2 lathed ceramic plate, a CSS fallback, motion preferences, viewport tracking and cleanup. Rice, drink and savoury sequences use different paths. The ingredient artwork is decorative. Only ingredients explicitly listed on a dish can appear. The transition into a finished photo illustrates presentation, not a recipe.
- `Showcase.jsx` uses angular offsets and depth to position live popular dishes and specials. Horizontal swipes and wheel gestures, selection, previous and next buttons and arrow keys move the cards. Native vertical scroll remains available.
- `Categories.jsx` separates clicks from an indicator-only observer. The sticky bar holds text tabs and dietary controls.
- `menu.js` joins current data by MongoDB ID, applies active special prices, rejects unknown dietary classifications when filtered and resolves recommendations to available items.
- `Shared.jsx` and `PrintedPhoto.jsx` render common controls, dish metadata, responsive images and printed menu excerpts. Styles are split across `experience.css`, `scenes.css` and `menu.css`.
- `customer/public/` includes two WebP sizes of original Qissa uploads, the Qissa mark, a repeating geometric tile and two decorative illustrations. [Artwork prompts](artwork.md) document the generated assets.

Other changes under `customer/` are scoped to the following integration points.

| File | Purpose |
| --- | --- |
| `index.html`, `package.json`, `package-lock.json` | Permit zoom, use the restaurant favicon and self-host DM Sans, Playfair Display and Amiri. |
| `src/App.jsx` | Route the default view to the new homepage, with the classic homepage loaded on request. |
| `src/context/MenuContext.jsx` | Share active IDs, prices and availability, refetch on reconnect, group related socket events, protect against out-of-order responses, count filtered dishes and measure sticky navigation. |
| `src/services/api.js`, `src/pages/TableQRPage.jsx` | Retain cold-start recovery and the table session. Retry reads only to avoid repeating a message or rating. |
| `src/components/menu/FoodCard.jsx`, `FoodGrid.jsx`, `FoodFilters.jsx`, `SearchBar.jsx` | Preserve individual favorites and sections, add verified ratings and Arabic labels, support narrow headings, and label search and availability controls. |
| `src/components/menu/FoodDetailModal.jsx` | Retain rating submission and portions. Add a responsive gallery, current prices, availability, verified dietary information and recommendations. Remove simulated nutrition, ratings and badges. |
| `src/components/chatbot/FoodAssistant.jsx` | Keep assistant session and API. Apply current filters, resolve returned IDs, allow keyboard dismissal and keep chat scrolling inside the feed. |
| `src/utils/imageHelper.js` | Resolve optimized uploads by immutable filename, size Cloudinary requests and avoid a generic food image on failure. |

## Validation

Run `npm run build:all` and `node --test customer/tests/experience.test.js` from the repository root. The backend's existing scripts assume a server on port 5000 and some modify data. Run them only with a disposable test database and the same test URI in the server and test processes.

| Check | Result |
| --- | --- |
| Production builds | Customer and admin built successfully. New customer unit tests passed 5/5. |
| Responsive Chromium | No horizontal page overflow at 320, 360, 375, 390, 414, 430, 768, 1024, 1440 and 1920 px. One column at 320 px, two at 360–430 px. |
| Scroll and controls | Inspected WebGL assembly and reveal, CSS fallback with WebGL disabled and reduced-motion view. Tested horizontal touch, horizontal wheel, keyboard, previous or next navigation, focused-card opening, and vertical touch scrolling through the ring. |
| Discovery | All Categories was selected initially. Clicking On the Grills selected the correct section and sticky tab. Veg and Non-Veg showed only the matching classification in cards and carousel. Searching Mandi returned Chicken Mandi. The classic view loaded with all 54 dishes. |
| Table and detail | Local QR route and refresh retained T02. An unverified visitor saw the QR requirement. A verified submission returned HTTP 200. Tested gallery selection, six related matches and an actual assistant message through the customer UI. |
| Real-time updates | A local admin edit changed price and primary image, preserving the focused ID and scroll position. Restored the image, toggled availability, disconnected, edited again and verified recovery on reconnect. Restored the test item. |
| Existing scripts on seed data | Ratings, real-time category sync and upload/translation scripts exited successfully. The mapping script passed 132/132 after the category suite had removed an empty seed category. Category suite passed 11/15 because Rolls & Pockets was empty. Assistant passed 7/9 with missing spicy and grilled metadata. |
| Existing scripts on saved catalog | Assistant passed 9/9. Category suite passed 13/15. Both failures require eight Rolls & Pockets records. This catalog has seven, which agree across public and admin APIs. |

### Performance

Compared with the workspace customer build including its existing cold-start cache, the compressed entry script changed from 143.68 to 136.58 kB and CSS from 7.38 to 14.30 kB. The story and ring load separately at 1.36 and 2.19 kB gzipped. The optional plate renderer adds 1.29 kB. The assistant and details load on demand. These are bundle figures, excluding photography and fonts.

In one local Chromium production-preview run, first contentful paint was 1.50 s at 390 px and 1.25 s at 1360 px. These measurements used reduced motion and a local API on a shared test machine. Physical device frame rates, real mobile networks and production latency remain unmeasured.

### Limits

The saved catalog includes 28 original uploads. Another 21 records with default stock URLs can be matched to low-resolution photos in the repository's printed menu. Five still need photos — Hummus Shawarma Roll, Shish Taouk Roll, Turkish Durum Roll, Fresh Pita Bread (Kubz) and Qissa Special Tea. These show neutral placeholders until an admin supplies an image. Newly uploaded URLs take precedence. The printed pages are imported from the repository's `assets/images/` directory, so builds need the full checkout.

Testing covered the customer QR route in a browser, not a physical camera scan. Live Cloudinary, production email or OTP, external translation accuracy and a full interactive admin regression were outside the isolated checks. No production database writes, merge or deployment were performed.
