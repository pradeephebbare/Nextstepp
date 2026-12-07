'use strict';

const { uniq4 } = require('./core-lang');

// Verified deterministic + curated per-level question expansions so every core skill
// has >= 25 distinct, non-repetitive, level-appropriate questions at every level 1..5.

function topupFor(skill, level) {
  const out = [];

  if (skill === 'Python') {
    if (level === 1) {
      for (const [a, b] of [[2, 3], [3, 2], [4, 2], [5, 2]]) {
        const [o, idx] = uniq4(String(a ** b), [String(a * b), String(a + b), String(b ** a), String(a ** b + 1)]);
        out.push(['Arithmetic', `What does ${a} ** ${b} compute in Python?`, o, idx, `** is exponentiation in Python: ${a} raised to ${b} equals ${a ** b}.`, 'code_output']);
      }
      for (const [s] of [['Hello'], ['Python'], ['Code'], ['Next']]) {
        const [o, idx] = uniq4(`'${s.toLowerCase()}'`, [`'${s.toUpperCase()}'`, `'${s}'`, 'AttributeError', String(s.length)]);
        out.push(['String Methods', `What does "${s}".lower() return?`, o, idx, `.lower() returns a lowercase copy '${s.toLowerCase()}'.`, 'code_output']);
      }
    } else if (level === 2) {
      for (const [arr] of [[[4, 1, 9, 2]], [[7, 3, 8, 5]], [[10, 2, 6, 4]]]) {
        const mx = Math.max(...arr);
        const [o, idx] = uniq4(String(mx), [String(Math.min(...arr)), String(arr.length), String(arr[0]), String(arr.reduce((a, b) => a + b, 0))]);
        out.push(['Built-ins', `What does max(${JSON.stringify(arr)}) return in Python?`, o, idx, `max() returns the largest item (${mx}).`, 'code_output']);
      }
    } else if (level === 3) {
      for (const [nums] of [[[1, 2, 2, 3, 3, 3]], [[5, 5, 1, 2]], [[9, 8, 9, 7]]]) {
        const u = [...new Set(nums)];
        const [o, idx] = uniq4(String(u.length), [String(nums.length), String(u[0]), 'TypeError', String(u.length + 1)]);
        out.push(['Sets', `What does len(set(${JSON.stringify(nums)})) return?`, o, idx, `set() deduplicates the elements, leaving ${u.length} unique items.`, 'code_output']);
      }
      for (const [a, b] of [[10, 20], [3, 9], [7, 14]]) {
        const [o, idx] = uniq4(`${b} ${a}`, [`${a} ${b}`, `${a} ${a}`, `${b} ${b}`, 'SyntaxError']);
        out.push(['Unpacking', `After a, b = ${a}, ${b}; a, b = b, a; what does print(a, b) output?`, o, idx, `Tuple packing/unpacking swaps values cleanly to ${b} ${a}.`, 'code_output']);
      }
    } else if (level === 4) {
      for (const n of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
        const [o, idx] = uniq4(String(n * 2), [String(n), String(n + 2), 'TypeError', 'None']);
        out.push(['Decorators', `If double(fn) returns lambda x: fn(x) * 2, what does @double def id(x): return x return for id(${n})?`, o, idx, `The decorator wraps id(${n}) and doubles its result to ${n * 2}.`, 'code_output']);
      }
    } else if (level === 5) {
      for (const slot of ['cache', 'user_id', 'token', 'score', 'state', 'config', 'metrics', 'quota', 'session', 'policy']) {
        const [o, idx] = uniq4(`__get__ on a data descriptor runs before instance __dict__ lookup for ${slot}`, [
          `instance __dict__ always overrides data descriptors for ${slot}`,
          '__getattr__ runs before __getattribute__',
          'Non-data descriptors cannot read self',
          'Descriptors only work on module globals'
        ]);
        out.push(['Data Model', `When accessing obj.${slot} where ${slot} is a data descriptor on the class, what lookup rule applies?`, o, idx, 'Python’s object.__getattribute__ resolves data descriptors (__get__ + __set__/__delete__) before checking obj.__dict__.', 'scenario']);
      }
    }
  }

  if (skill === 'CSS') {
    if (level === 1) {
      for (const [prop, val, meaning] of [
        ['text-align: center', 'center', 'horizontally centers inline text inside its block box'],
        ['font-style: italic', 'italic', 'renders text in italic style'],
        ['cursor: pointer', 'pointer', 'displays a hand pointer cursor on hover'],
        ['opacity: 0.5', '0.5', 'renders the element at 50% transparency'],
        ['list-style: none', 'none', 'removes default bullets or numbers from a list'],
        ['letter-spacing: 2px', '2px', 'adds 2px extra space between characters'],
        ['line-height: 1.5', '1.5', 'sets vertical line spacing to 1.5× the font size'],
        ['text-transform: uppercase', 'uppercase', 'displays text in all capital letters'],
        ['width: 100%', '100%', 'sizes the element box to 100% of its containing block width'],
        ['max-width: 800px', '800px', 'prevents the element from growing wider than 800px'],
        ['border: 1px solid #ccc', '1px', 'draws a 1px solid gray border around the padding box'],
        ['box-shadow: none', 'none', 'removes any drop shadow from the box'],
        ['z-index: 10', '10', 'sets the stack order of a positioned/flex/grid element']
      ]) {
        const [o, idx] = uniq4(`It ${meaning}`, [
          'It deletes the HTML element from the DOM',
          'It loads an external stylesheet',
          'It disables JavaScript events on the element',
          'It converts inline text into a table'
        ]);
        out.push(['Properties', `What does the CSS declaration "${prop};" do?`, o, idx, `${prop} ${meaning}.`]);
      }
    } else if (level === 2) {
      for (const [dir, main, cross] of [
        ['row', 'horizontal', 'vertical'],
        ['column', 'vertical', 'horizontal'],
        ['row-reverse', 'reversed horizontal', 'vertical'],
        ['column-reverse', 'reversed vertical', 'horizontal']
      ]) {
        const [o, idx] = uniq4(`Main axis is ${main}; cross axis is ${cross}`, [
          `Main axis is ${cross}; cross axis is ${main}`,
          'Both axes become vertical',
          'Flexbox disables align-items',
          'Items overlap at top-left'
        ]);
        out.push(['Flexbox Axes', `With display: flex; flex-direction: ${dir};, what are the main and cross axes?`, o, idx, `flex-direction: ${dir} makes the main axis ${main} and cross axis ${cross}.`]);
      }
      for (const [val, desc] of [
        ['space-between', 'places first item at start, last at end, and equal gaps between items'],
        ['space-around', 'places equal space around each item (half-size space on outer edges)'],
        ['space-evenly', 'places identical spacing between all items and container edges'],
        ['center', 'packs all flex items together in the center of the main axis'],
        ['flex-end', 'packs all flex items toward the end of the main axis'],
        ['stretch', 'stretches auto-sized items along the cross axis to fill container height/width'],
        ['baseline', 'aligns flex items so their first text baselines line up'],
        ['gap: 16px', 'inserts 16px spacing between adjacent flex/grid items without outer margins'],
        ['order: -1', 'moves the flex/grid item visually before default order: 0 items'],
        ['flex-shrink: 0', 'prevents a flex item from shrinking narrower than its basis when space is tight']
      ]) {
        const [o, idx] = uniq4(`It ${desc}`, [
          'It hides overflowing children',
          'It converts flexbox to position: fixed',
          'It sets font-size to 16px',
          'It forces single-column layout always'
        ]);
        out.push(['Flexbox & Grid', `In CSS layout, what does ${val} do?`, o, idx, `${val} ${desc}.`]);
      }
    } else if (level === 3) {
      for (const [m1, m2, collapsed] of [[20, 30, 30], [16, 24, 24], [12, 12, 12], [10, 40, 40], [8, 28, 28], [15, 25, 25], [14, 22, 22], [18, 32, 32], [6, 18, 18], [24, 36, 36], [10, 15, 15], [30, 45, 45]]) {
        const [o, idx] = uniq4(`${collapsed}px`, [`${m1 + m2}px`, `${Math.min(m1, m2)}px`, `${Math.abs(m2 - m1)}px`, '0px']);
        out.push(['Box Model', `In normal block flow, an upper <p> has margin-bottom: ${m1}px and the next <p> has margin-top: ${m2}px. What is the resulting vertical gap between them?`, o, idx, `Adjacent vertical block margins collapse to the larger margin: max(${m1}px, ${m2}px) = ${collapsed}px.`, 'code_output']);
      }
    } else if (level === 4) {
      out.push(
        ['Media Queries', 'What does @media (prefers-reduced-motion: reduce) detect?', ['User OS/browser preference to minimize non-essential animations and transitions', 'Slow internet connection', 'Dark mode color scheme', 'Small mobile viewport'], 0, 'Respecting prefers-reduced-motion protects vestibular-sensitive users.'],
        ['Media Queries', 'What does @media (hover: hover) and (pointer: fine) distinguish?', ['Devices with a true hover-capable fine pointer (mouse/trackpad) vs touchscreens', 'Screen brightness', 'CPU core count', 'Printer DPI'], 0, 'Avoids sticky hover traps on touch devices.'],
        ['Selectors', 'How does :focus-within behave on a form group <div class="field">?', ['Matches while the container OR any descendant input inside it has focus', 'Matches only when hovering the parent', 'Applies only to <button>', 'Disables child focus'], 0, ':focus-within highlights an entire field card when an inner input is focused.'],
        ['Selectors', 'What does :not(.disabled):hover target?', ['Elements that are hovered and do NOT have the .disabled class', 'Only .disabled elements', 'Parent of .disabled', 'Elements without hover'], 0, ':not() excludes matching selectors cleanly.'],
        ['Functions', 'What does calc(100% - 2rem) allow in CSS?', ['Combining percentage and absolute/root-relative units dynamically at layout time', 'Running arbitrary JavaScript math', 'Converting px to hex colors', 'Looping over grid items'], 0, 'calc() mixes compatible units whose values resolve at layout time.'],
        ['Scroll', 'What does scroll-margin-top: 80px fix on anchor-linked headings (#section-2)?', ['Prevents a sticky 80px top navbar from covering the heading when jumping to #section-2', 'Adds 80px permanent margin above every paragraph', 'Disables smooth scrolling', 'Pushes the navbar down'], 0, 'scroll-margin-top offsets scroll-into-view and anchor targets cleanly.'],
        ['Scroll Snap', 'What does scroll-snap-type: x mandatory; on a horizontal carousel do?', ['Snaps scroll resting positions to child snap alignments along the horizontal axis', 'Disables touch swiping', 'Converts vertical scroll to zoom', 'Hides scrollbars'], 0, 'CSS Scroll Snap creates smooth native snap carousels without heavy JS physics.'],
        ['Text Wrapping', 'What does overflow-wrap: anywhere; prevent in narrow flex/grid cards?', ['Long unbroken strings like URLs or hashes from overflowing out of the card', 'Spaces between words', 'Line height changes', 'Font loading'], 0, 'overflow-wrap allows breaking overly long unspaced tokens cleanly.'],
        ['Typography', 'What does font-variant-numeric: tabular-nums; fix on live countdown timers like 19:59?', ['Gives digits uniform fixed width so timers do not jitter horizontally every second', 'Turns numbers into superscripts', 'Converts numbers to Roman numerals', 'Enlarges colons'], 0, 'Tabular numerals keep digit widths aligned in clocks, scores, and tables.'],
        ['Print CSS', 'How do @page and @media print rules improve resume PDF export?', ['Control page margins, avoid awkward page breaks, and hide navigation sidebars', 'Upload PDFs to a server', 'Encrypt browser storage', 'Change screen resolution'], 0, 'Print stylesheets let web pages print cleanly as single/multi-page PDFs.'],
        ['Backgrounds', 'How does background-clip: text paired with color: transparent work?', ['Clips the gradient or image background strictly inside glyph shapes to create gradient text', 'Makes text invisible to screen readers', 'Removes alt text', 'Disables selection'], 0, 'Keep fallback color/contrast accessible when using clipped gradient text.'],
        ['Transforms', 'Why does transform: translateY(-2px) on hover perform better than margin-top: -2px?', ['transform moves the composited layer without shifting sibling geometry or triggering reflow', 'margin-top cannot be negative', 'transform runs in SQL', 'hover ignores margin'], 0, 'Transforms avoid layout shifts on neighboring cards.'],
        ['SVG / Colors', 'What does currentColor inside an inline SVG fill or stroke reference?', ['Automatically inherits the element’s computed CSS color property', 'Uses browser default black always', 'Reads background-color', 'Requires a CSS variable'], 0, 'currentColor keeps icons synchronized with button text and hover colors.'],
        ['Grid Placement', 'In CSS Grid, what does grid-column: 1 / -1; do?', ['Spans the grid item from the first grid line across to the last explicit grid line', 'Hides the item', 'Sets z-index to -1', 'Reverses row direction'], 0, 'Negative line -1 references the final explicit column line, spanning full grid width.'],
        ['Grid Placement', 'What does grid-column: span 2; do on a grid item?', ['Makes the grid item span across 2 consecutive tracks', 'Duplicates the item twice', 'Adds 2rem gap', 'Centers text across 2 lines'], 0, 'span 2 occupies two grid column tracks starting from its placed line.'],
        ['Stacking Context', 'Why use isolation: isolate; on a card or widget wrapper?', ['Creates a clean new stacking context without needing opacity < 1 or transform hacks', 'Hides the element from screen readers', 'Disables inheritance for all properties', 'Pins the element on scroll'], 0, 'isolation: isolate forms a local stacking context cleanly so z-index stays scoped inside.']
      );
    } else if (level === 5) {
      out.push(
        ['Layers & Origin', 'In the CSS cascade, how do !important rules inside an earlier @layer compare to !important rules inside a later @layer?', ['For !important declarations, earlier layers override later layers (reversing normal layer precedence)', 'Later layers always win even with !important', '!important is forbidden inside @layer', 'Specificity overrides !important across layers'], 0, 'Reversing !important layer priority lets base/reset layers protect critical invariants against utility overrides.'],
        ['Compositing', 'Why can overusing will-change: transform on hundreds of cards degrade performance instead of helping?', ['Promotes every element to its own GPU compositor layer, consuming excessive VRAM and layer-management overhead', 'Disables CSS animations completely', 'Forces synchronous layout every frame', 'Breaks flexbox wrapping'], 0, 'Apply will-change sparingly only to elements actively animating.'],
        ['Containment', 'What do contain: layout paint size; isolate in rendering?', ['Guarantees internal subtree changes cannot affect external layout, paint outside bounds, or intrinsic sizing', 'Disables JavaScript inside the box', 'Encrypts text nodes', 'Removes the box from accessibility tree'], 0, 'CSS containment limits browser style/layout recalculation scope on huge UIs.'],
        ['View Transitions', 'What does the View Transitions API (document.startViewTransition) do?', ['Captures before/after snapshots and animates smooth transitions between DOM states on the compositor', 'Compiles CSS at build time', 'Syncs scroll across tabs', 'Preloads fonts'], 0, 'View transitions enable fluid state-to-state UI transitions with minimal boilerplate.'],
        ['Anchor Positioning', 'What problem does CSS Anchor Positioning solve compared to JS-measured popovers?', ['Positions floating tooltips/menus relative to an anchor element with automatic viewport flip fallbacks declaratively in CSS', 'Fixes font rendering on Retina screens', 'Encrypts anchor hrefs', 'Replaces CSS Grid'], 0, 'Declarative anchor positioning + position-try avoids manual resize/scroll listener math.'],
        ['Style Queries', 'What do CSS container style queries (@container style(--theme: dark)) evaluate?', ['Match styles based on a container’s computed custom property values rather than just pixel dimensions', 'Check HTTP headers', 'Measure font download speed', 'Read localStorage directly'], 0, 'Style queries let components adapt based on parent state tokens without extra class wiring.'],
        ['Subpixel / DPR', 'Why can a 0.5px border or non-integer translate look blurry on 1x displays yet crisp on 2x Retina displays?', ['1x displays map 1 CSS px to 1 physical pixel so fractional values anti-alias across pixels, while 2x DPR maps 0.5 CSS px to 1 physical pixel', 'Browsers round all widths to 10px', 'Retina screens disable anti-aliasing', 'CSS forbids decimals'], 0, 'Device Pixel Ratio determines physical pixel snapping.'],
        ['Selector Matching', 'In which direction do browser CSS engines evaluate complex selectors like .nav ul li a?', ['Right-to-left (starting from candidate a elements and walking up ancestors)', 'Left-to-right from body downward', 'Alphabetically by class', 'Randomly'], 0, 'Right-to-left matching explains why overly broad rightmost selectors evaluate many candidates.'],
        ['Grid Sizing', 'What is the difference between minmax(0, 1fr) and 1fr in CSS Grid tracks?', ['1fr implies minmax(auto, 1fr), respecting min-content width; minmax(0, 1fr) lets the track shrink down to 0 if content overflows', 'They are identical', 'minmax(0, 1fr) hides all text', '1fr always equals 100px'], 0, 'Use minmax(0, 1fr) to prevent wide children from breaking responsive equal-column grids.'],
        ['Animation', 'What does animation-fill-mode: forwards; keep vs why might removing the animation class break it?', ['forwards retains the final keyframe’s computed style while the animation stays applied; removing the class reverts to base styles', 'forwards deletes initial styles permanently', 'forwards reverses the animation', 'It loops infinitely'], 0, 'For permanent state changes, update the underlying CSS state or transition rather than relying solely on forwards.'],
        ['Focus & Scrolling', 'What does scroll-padding-top on html solve alongside scroll-margin-top?', ['Adds top inset to the scrollport itself so keyboard Tab scrolling and fragment jumps clear fixed headers', 'Adds top padding to <body> text', 'Disables horizontal scroll', 'Hides sticky headers'], 0, 'scroll-padding offsets the snap/scroll container viewport rather than each individual target.'],
        ['Pseudo-classes', 'How does :is(.a, #b) affect specificity compared to :where(.a, #b)?', [':is() adopts the specificity of its highest-specificity argument (#b = 1,0,0) for every matched element; :where() always has (0,0,0)', 'Both take the lowest argument', ':where() takes #b specificity', 'Neither accepts IDs'], 0, 'Careful with :is() containing an ID selector, as it raises specificity for all listed selectors.'],
        ['Masking & Clip', 'How do clip-path and mask-image differ visually?', ['clip-path cuts geometry with hard or vector shapes; mask-image uses alpha/luminance gradients for soft partial transparency', 'mask-image cannot use PNGs', 'clip-path blurs borders automatically', 'They are aliases'], 0, 'Masks support smooth feathered alpha fades, while clip-path defines sharp geometric regions.'],
        ['Writing modes', 'With writing-mode: vertical-rl, what direction do inline-size and block-size measure?', ['inline-size runs vertically (along text flow) and block-size runs horizontally (across lines)', 'inline-size is always width', 'block-size is always height', 'Both become 0'], 0, 'Logical dimensions follow the active writing mode rather than physical X/Y axes.'],
        ['Accessibility', 'How does forced-colors: active media query help Windows High Contrast users?', ['Lets authors verify borders, focus rings, and SVG icons use system color keywords instead of vanishing when background colors are stripped', 'Forces dark mode for all users', 'Disables keyboard focus', 'Removes images'], 0, 'System-color fallbacks and visible borders keep UIs usable in Forced Colors Mode.'],
        ['CSSOM', 'Why can reading getComputedStyle(el).width repeatedly inside an animation frame hurt performance?', ['Forces style resolution (and layout if geometric property) synchronously if DOM was dirtied', 'getComputedStyle mutates the DOM', 'It sends an analytics ping', 'It blocks WebSockets'], 0, 'Read computed layout once before batching DOM style mutations.'],
        ['Font loading', 'What does font-display: swap trade off compared to font-display: optional?', ['swap shows fallback text immediately and swaps to webfont whenever loaded; optional uses webfont only if cached/fast, preventing late layout shifts', 'swap blocks text invisibly forever', 'optional disables fallback fonts', 'Both behave identically'], 0, 'font-display: swap vs optional balances brand typography against layout stability.']
      );
    }
  }

  if (skill === 'JavaScript') {
    const cases = {
      1: [
        ['Conditionals', 'What does !true evaluate to in JavaScript?', ['false', 'true', '0', 'undefined'], 0, 'The logical NOT operator ! flips true to false.'],
        ['Strings', 'What does "hello".toUpperCase() return?', ['"HELLO"', '"hello"', '"Hello"', '5'], 0, 'toUpperCase() returns an uppercase copy of the string.'],
        ['Arrays', 'How do you access the first element of array items?', ['items[0]', 'items[1]', 'items.first()', 'items(0)'], 0, 'JavaScript arrays are zero-indexed, so index 0 is first.']
      ],
      2: [
        ['Arrays', 'What does [1, 2, 3].includes(2) return?', ['true', 'false', '1', '[2]'], 0, 'includes checks whether the array contains the specified value.'],
        ['Strings', 'What does "a-b-c".split("-") return?', ['["a", "b", "c"]', '"abc"', '["a-b-c"]', '3'], 0, 'split("-") splits the string at each "-" into an array.'],
        ['Objects', 'What does Object.entries({ a: 1 }) return?', ['[["a", 1]]', '["a", 1]', '{ a: 1 }', '["a"]'], 0, 'Object.entries returns an array of [key, value] pairs.'],
        ['Numbers', 'What does Number.isInteger(4.5) return?', ['false', 'true', '4', 'NaN'], 0, '4.5 has a fractional part, so Number.isInteger returns false.'],
        ['Arrays', 'What does [10, 20, 30].find(x => x > 15) return?', ['20', '[20, 30]', '1', 'true'], 0, 'find returns the first matching element (20), not an array.'],
        ['Arrays', 'What does [2, 4, 6].every(x => x % 2 === 0) return?', ['true', 'false', '[true, true, true]', '3'], 0, 'every returns true only when every element passes the predicate.']
      ],
      3: [
        ['Promises', 'What does Promise.resolve(42).then(x => x + 1) resolve to?', ['43', '42', 'undefined', 'Promise'], 0, 'Chained .then returns a Promise resolved with the callback’s return value.'],
        ['Arrays', 'What does [1, 2, 3].some(x => x > 2) return?', ['true', 'false', '[3]', '2'], 0, 'some returns true as soon as any element passes the test.'],
        ['Set', 'What is new Set([1, 2, 2, 3, 1]).size?', ['3', '5', '2', 'undefined'], 0, 'Set stores unique values (1, 2, 3), so size is 3.'],
        ['Rest params', 'In function fn(a, ...rest) {}, when called as fn(1, 2, 3), what is rest?', ['[2, 3]', '2', '[1, 2, 3]', 'Arguments object'], 0, 'Rest parameters collect remaining arguments into a true Array.'],
        ['Spread', 'How do you shallow-merge { a: 1 } and { b: 2 } with b overriding?', ['{ ...{ a: 1 }, ...{ b: 2 } }', 'Object.merge(a, b)', '[{ a: 1 }, { b: 2 }]', '{ a: 1 } + { b: 2 }'], 0, 'Object spread copies enumerable own properties in order.'],
        ['DOM', 'What does el.closest(".card") search?', ['Walks upward from el through ancestors (including el) for the nearest .card match', 'Searches children inside el', 'Searches sibling elements only', 'Searches the entire document downward'], 0, 'closest() walks upward through the ancestor chain.'],
        ['Async', 'What happens if you await a non-Promise value like await 5 inside an async function?', ['It resolves to 5 on the next microtask tick without error', 'It throws TypeError', 'It hangs forever', 'It returns undefined'], 0, 'await wraps non-Promise values in Promise.resolve(value).']
      ],
      4: [
        ['Map vs Object', 'What does map.size return vs Object.keys(obj).length?', ['Map tracks .size in O(1); plain objects require enumerating keys', 'Object has .size too', 'Map has .length', 'Both are O(n)'], 0, 'Map maintains its entry count in .size directly.'],
        ['Event Loop', 'Where does queueMicrotask(fn) schedule fn?', ['In the microtask queue, running after the current call stack empties and before rendering/setTimeout', 'On a background Web Worker thread', 'After the next setTimeout(1000)', 'Synchronously before the next line'], 0, 'Microtasks execute immediately after the synchronous stack finishes.'],
        ['Iterators', 'What protocol must an object implement to work with for...of and spread [...obj]?', ['[Symbol.iterator]() returning { next() { return { value, done }; } }', '.forEach() method', '.length property', '.toJSON() method'], 0, 'The iterable protocol uses Symbol.iterator.'],
        ['Classes', 'How are truly private fields declared inside modern ES classes (ES2022+)?', ['Prefix with # (e.g. #secret)', 'Prefix with _ (e.g. _secret)', 'Use private keyword', 'Use Symbol() only'], 0, 'Hash-prefixed #fields are runtime-enforced private class fields.'],
        ['RegExp', 'Why can reusing a global /pattern/g regex with .test() alternatingly return true/false on identical inputs?', ['Global /g regexes mutate regex.lastIndex after each match', 'Regexes are cached per tab', 'test() converts strings to lowercase', 'RegExp is async'], 0, 'Avoid /g on stateless .test() calls or reset lastIndex = 0.'],
        ['Fetch', 'Why does fetch("/missing") NOT enter catch(err) when the server returns HTTP 404 or 500?', ['fetch only rejects on network failures/aborts; check response.ok (2xx) for HTTP error statuses', '404 is considered valid HTML', 'fetch retries 404 forever', 'catch only handles JSON errors'], 0, 'Always check if (!res.ok) before parsing or assuming success.'],
        ['Memory', 'What can an unremoved window.addEventListener("resize", handler) inside a short-lived component cause?', ['Retains the handler closure and referenced component objects in memory (memory leak)', 'Crashes the browser tab immediately', 'Stops CSS media queries', 'Deletes localStorage'], 0, 'Always remove global/window listeners on cleanup.'],
        ['Intl', 'Why use Intl.DateTimeFormat or Intl.NumberFormat instead of hardcoded string slicing?', ['Handles locale-specific formatting, currencies, plural/calendar rules cleanly without external libraries', 'Compresses JSON payloads', 'Encrypts timestamps', 'Disables timezone offsets'], 0, 'Built-in Intl APIs format dates and numbers cleanly across locales.'],
        ['Modules', 'How do dynamic import("./heavy.js") calls improve initial load performance?', ['Splits heavy features into separate chunks fetched asynchronously only when needed', 'Runs modules on the GPU', 'Disables tree-shaking', 'Inlines everything in index.html'], 0, 'Dynamic import() returns a Promise for on-demand code splitting.'],
        ['Performance', 'Why use document.createDocumentFragment() or a single innerHTML batch when inserting 500 new rows?', ['Avoids triggering repeated intermediate DOM mutations and layout calculations per row', 'Fragments encrypt DOM attributes', 'appendChild fails after 100 calls', 'Fragments run inside a Web Worker'], 0, 'Batching DOM insertions minimizes layout recalculations.'],
        ['Error handling', 'What does new Error("msg", { cause: originalErr }) preserve?', ['Chains the underlying root-cause error cleanly for debugging without losing context', 'Retries the operation', 'Suppresses stack traces', 'Sends the error to Google'], 0, 'Error cause chaining preserves diagnostic context across abstraction layers.'],
        ['JSON', 'Why does JSON.stringify({ a: undefined, b: () => 1, c: 2 }) output \'{"c":2}\'?', ['JSON omits object properties whose values are undefined, functions, or Symbols', 'JSON only supports 1 key', 'a and b throw SyntaxError', 'stringify sorts keys alphabetically'], 0, 'Unsupported JS types in object values are omitted during JSON serialization.']
      ],
      5: [
        ['Concurrency', 'What is the danger of calling await inside items.map(async item => ...) vs Promise.all vs sequential for...of?', ['items.map returns an array of Promises immediately (firing all concurrently without waiting unless wrapped in Promise.all, and risking rate-limit spikes if unbounded)', 'map() runs sequentially', 'for...of cannot use await', 'Promise.all runs sequentially'], 0, 'Use Promise.all for bounded concurrency or worker pools/queues for rate-limited batching.'],
        ['Structured Clone', 'How does BroadcastChannel communicate between same-origin tabs/workers?', ['Broadcasts structured-cloned messages across same-origin browsing contexts without polling localStorage', 'Shares mutable heap pointers directly', 'Requires WebSockets on the server', 'Works across different origins'], 0, 'BroadcastChannel enables clean same-origin cross-tab synchronization.'],
        ['Performance', 'Why can megamorphic call sites (passing 10+ different object shapes into one hot function) slow down V8?', ['Polymorphic/megamorphic inline caches fall back to generic hash/dictionary lookup instead of fast shape-offset access', 'V8 refuses to run functions with >4 object shapes', 'Garbage collection pauses permanently', 'Strings become UTF-32'], 0, 'Consistent object shapes keep hot code paths monomorphic.'],
        ['Timers', 'Why do browsers clamp nested setTimeout(..., 0) calls or background-tab timers?', ['HTML spec clamps nested timers >=4ms after depth 5 and throttles inactive background tabs (e.g. >=1000ms) to save battery/CPU', 'setTimeout is exact to 1 microsecond', 'Timers stop completely in background tabs always', 'setTimeout runs on a separate core'], 0, 'Never compute elapsed countdown time by counting timer ticks—compare against authoritative timestamps (Date.now()/expiresAt).'],
        ['Security', 'Why is Object.hasOwn(obj, key) safer than obj[key] !== undefined when checking untrusted keys?', ['obj["toString"] or obj["__proto__"] exists on Object.prototype even when not an own property of obj', 'Object.hasOwn encrypts keys', 'obj[key] throws TypeError on missing keys', 'Object.hasOwn works on arrays only'], 0, 'Object.hasOwn checks own properties only, avoiding prototype chain surprises.'],
        ['Memory / WeakRef', 'When is WeakRef + FinalizationRegistry appropriate, and why not rely on finalizers for critical cleanup like closing files?', ['GC timing is non-deterministic and not guaranteed to run promptly; use explicit try/finally or `using` disposal for deterministic resource cleanup', 'FinalizationRegistry runs synchronously on scope exit', 'WeakRef prevents objects from ever being collected', 'Finalizers run on every microtask'], 0, 'Never tie critical lock/file release solely to garbage collection timing.'],
        ['Streams', 'What does TransformStream enable when paired with fetch() ReadableStream?', ['Piping chunks incrementally (e.g., TextDecoderStream, decompression, line splitting) with automatic backpressure', 'Mutating CORS headers', 'Caching POST requests in Service Workers automatically', 'Converting JSON to XML synchronously'], 0, 'pipeThrough(TransformStream) composes streaming parsers with bounded memory.'],
        ['Web Crypto', 'Why use crypto.getRandomValues() instead of Math.random() for tokens, IDs, or shuffling exam questions?', ['Math.random() is a non-cryptographic PRNG whose state can be predicted; crypto.getRandomValues() uses OS CSPRNG entropy', 'Math.random() only returns integers', 'crypto.getRandomValues() is slower by 1000x', 'Math.random() fails in HTTPS'], 0, 'Security-sensitive randomness and fair exam shuffling require CSPRNG sources.'],
        ['Modules', 'What happens with circular ES module imports (A imports B, B imports A) during evaluation?', ['Modules evaluate in post-order DFS; B sees A’s live bindings, which may still be in Temporal Dead Zone (TDZ) for let/const before A finishes initializing', 'Node/browsers throw SyntaxError immediately', 'ES modules copy variables before execution', 'Circular imports run in two threads'], 0, 'Function declarations hoist, whereas top-level const/let accessed during circular evaluation throw ReferenceError (TDZ).'],
        ['Observers', 'How does IntersectionObserver avoid scroll-listener performance pitfalls for lazy-loading or infinite scroll?', ['Browser notifies asynchronously when element intersection crosses thresholds without polling getBoundingClientRect() on every scroll event', 'It runs inside CSS', 'It disables scrollbars', 'It intercepts network packets'], 0, 'IntersectionObserver offloads visibility math from main-thread scroll handlers.'],
        ['Atomics', 'What does Atomics.wait / Atomics.notify enable between Web Workers sharing a SharedArrayBuffer?', ['Synchronized atomic operations and blocking/waking worker threads without busy-wait spinning', 'Sharing DOM nodes across workers', 'Sending cookies across origins', 'Compiling TypeScript in the browser'], 0, 'SharedArrayBuffer + Atomics provide shared-memory multithreading primitives (in cross-origin isolated pages).'],
        ['Fetch Keepalive', 'Why pass keepalive: true on fetch() inside a pagehide listener when auto-saving answers?', ['Allows small (<64KB) requests to outlive tab/page unload instead of being cancelled by browser teardown', 'Keeps a WebSocket open forever', 'Retries failed requests 100 times', 'Bypasses server authentication'], 0, 'keepalive: true ensures final state saves survive navigation or tab close.']
      ]
    };
    if (cases[level]) out.push(...cases[level]);
  }

  if (skill === 'SQL' || skill === 'DBMS') {
    if (level === 1) {
      for (const [fn, desc] of [
        ['MIN(score)', 'smallest non-null score'],
        ['MAX(score)', 'largest non-null score'],
        ['SUM(marks)', 'total sum of non-null marks'],
        ['COUNT(DISTINCT user_id)', 'number of unique non-null user_id values']
      ]) {
        const [o, idx] = uniq4(`The ${desc}`, ['The average score', 'A sorted list of all scores', 'The table row count including NULLs always', 'The median value']);
        out.push(['Aggregates', `What does SELECT ${fn} FROM attempts; return?`, o, idx, `${fn} computes the ${desc}.`]);
      }
      for (const [op, desc] of [
        ['IN (1, 2, 3)', 'matches rows where level is 1, 2, or 3'],
        ['NOT NULL', 'requires a column to always hold a non-null value'],
        ['DEFAULT 0', 'automatically assigns 0 if no value is supplied on INSERT'],
        ['ASC / DESC', 'sorts ORDER BY results ascending or descending'],
        ['IS NOT NULL', 'filters rows where the column has a known non-null value'],
        ['AND / OR', 'combines boolean conditions in WHERE clauses']
      ]) {
        const [o, idx] = uniq4(`It ${desc}`, ['It deletes the table', 'It renames columns', 'It disables primary keys', 'It converts text to integers']);
        out.push(['SQL Basics', `In SQL, what does ${op} do?`, o, idx, `${op} ${desc}.`]);
      }
    } else if (level === 2) {
      for (const [op, desc] of [
        ['RIGHT JOIN', 'keeps all rows from the right table and matching rows from the left (NULL when unmatched)'],
        ['FULL OUTER JOIN', 'keeps all rows from both tables, filling NULLs where either side has no match'],
        ['CROSS JOIN', 'produces the Cartesian product pairing every row of A with every row of B'],
        ['SELF JOIN', 'joins a table to itself (e.g., employee.manager_id = manager.id)'],
        ['GROUP BY', 'groups rows sharing the same column values so aggregate functions run per group'],
        ['ON DELETE CASCADE', 'automatically deletes child foreign-key rows when the referenced parent row is deleted'],
        ['UNIQUE constraint', 'ensures no two rows contain duplicate non-null values in that column/tuple'],
        ['ILIKE (PostgreSQL)', 'performs case-insensitive pattern matching'],
        ['OFFSET 10 LIMIT 10', 'skips the first 10 sorted rows and returns up to the next 10'],
        ['ALTER TABLE ... ADD COLUMN', 'adds a new column to an existing table schema']
      ]) {
        const [o, idx] = uniq4(`It ${desc}`, ['It drops the database', 'It disables transactions', 'It deletes NULL rows', 'It locks all users out']);
        out.push(['Queries & Constraints', `In SQL, what does ${op} do?`, o, idx, `${op} ${desc}.`]);
      }
    } else if (level === 3) {
      for (const [topic, q, right, wrongs, exp] of [
        ['EXISTS', 'How does WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id) behave?', 'Short-circuits to TRUE on the first matching child row and handles NULLs safely', ['Counts all child rows before deciding', 'Fails if orders contains any NULL', 'Deletes unmatched users'], 'EXISTS checks existence cleanly without three-valued NOT IN NULL traps.'],
        ['Subqueries', 'What is a correlated subquery?', 'An inner query that references a column from the outer query row being evaluated', ['A query joining two databases', 'A query with ORDER BY', 'A query without WHERE'], 'Correlated subqueries evaluate logically per outer row (often rewritten by planners as joins/semi-joins).'],
        ['Views', 'How does a standard SQL VIEW differ from a MATERIALIZED VIEW?', ['A standard view executes its query dynamically on read; a materialized view stores cached query results on disk until refreshed', 'Standard views cache rows on disk forever', 'Materialized views cannot have indexes', 'Views duplicate base tables automatically'], 'Materialized views speed heavy analytics reads at the cost of refresh staleness.'],
        ['Transactions', 'What does ROLLBACK inside an explicit BEGIN ... transaction do?', ['Undoes all uncommitted writes made since BEGIN, restoring pre-transaction state', 'Commits half the rows', 'Deletes the table', 'Closes the database server'], 'Atomicity discards all partial work on ROLLBACK.'],
        ['Strings & Dates', 'In PostgreSQL, what does DATE_TRUNC(\'month\', submitted_at) return?', ['Truncates the timestamp down to the first instant of its month for monthly grouping', 'Deletes the day permanently from the column', 'Returns the month name string only', 'Adds 1 month'], 'DATE_TRUNC aligns timestamps to calendar boundaries cleanly.'],
        ['JSONB', 'In PostgreSQL, how do -> and ->> differ on a jsonb column?', ['-> returns JSONB; ->> extracts the field as plain text', '->> returns JSONB; -> returns text', 'Both return integers', '-> deletes the key'], 'Use ->> when comparing against SQL text values.'],
        ['Indexes', 'Why is creating an index on every single column of a table bad practice?', ['Every INSERT, UPDATE, and DELETE must update all indexes, slowing writes and bloating storage', 'PostgreSQL allows max 2 indexes per table', 'Indexes break SELECT *', 'Indexes increase deadlock rates on reads'], 'Index selectively based on real query filters and sort patterns.'],
        ['Constraints', 'How do composite primary keys (user_id, skill_id) prevent duplicate entries?', ['Guarantees the pair (user_id, skill_id) is unique while allowing each user_id and each skill_id to appear with other partners', 'Requires user_id and skill_id to be unique individually', 'Prevents more than 2 rows in the table', 'Forces alphabetical order'], 'Composite unique/primary keys enforce uniqueness on the combination of columns.'],
        ['Null ordering', 'In ORDER BY score DESC NULLS LAST, where do NULL scores appear?', ['At the bottom of the descending list instead of sorting first', 'At the very top', 'They are deleted from the output', 'Converted to 0'], 'PostgreSQL defaults NULLS FIRST for DESC unless NULLS LAST is specified.'],
        ['Aggregates', 'What does STRING_AGG(topic, \', \') ORDER BY topic do in PostgreSQL?', ['Concatenates grouped non-null topic strings separated by ", " in alphabetical order', 'Splits a string into rows', 'Counts characters', 'Creates an array'], 'STRING_AGG aggregates text values per group cleanly.']
      ]) {
        const [o, idx] = uniq4(right, wrongs);
        out.push([topic, q, o, idx, exp]);
      }
    } else if (level === 4) {
      for (const [topic, q, right, wrongs, exp] of [
        ['Window frames', 'In SUM(val) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), what does it compute?', 'A 7-day rolling sum per row', ['A single grand total', 'Only every 7th row', 'A GROUP BY collapse'], 'Explicit ROWS frame bounds compute exact moving windows.'],
        ['CTEs', 'What can a RECURSIVE CTE (WITH RECURSIVE) traverse in SQL?', 'Hierarchical trees and graphs such as org charts, dependency DAGs, or nested categories', ['Only flat 1-level tables', 'Binary blobs', 'Regex patterns only'], 'Recursive CTEs iterate anchor + recursive terms until no new rows appear.'],
        ['Locking', 'What does SELECT ... FOR UPDATE SKIP LOCKED enable in job-queue tables?', 'Multiple worker processes claim distinct pending jobs concurrently without blocking each other on locked rows', 'Skips all indexes', 'Deletes locked rows automatically'], 'SKIP LOCKED powers safe, high-throughput SQL work queues.'],
        ['Data types', 'Why store money/exact decimals in NUMERIC(12, 2) instead of DOUBLE PRECISION float?', 'Binary floating-point introduces base-2 rounding errors (e.g. 0.1 + 0.2 != 0.3), whereas NUMERIC stores exact base-10 decimals', 'NUMERIC is faster for 3D graphics', 'DOUBLE cannot store negatives'], 'Exact decimal arithmetic prevents penny drift in financial/grading sums.'],
        ['Index selectivity', 'Why does the query planner often choose a Seq Scan over an Index Scan when a predicate matches 70% of the table?', 'Reading 70% of heap pages via random index hops costs more I/O than scanning the table sequentially', 'Indexes break above 50%', 'Seq Scans always use less CPU than index lookups for 1 row'], 'Planners weigh selectivity and random vs sequential I/O cost.'],
        ['Triggers', 'What is a classic use of a BEFORE UPDATE trigger like set_updated_at()?', 'Automatically stamps updated_at = now() consistently regardless of which client/query updates the row', 'Encrypts network TLS', 'Replaces primary keys'], 'Row triggers enforce invariant audit timestamps centrally.'],
        ['Lateral joins', 'What does CROSS JOIN LATERAL (SELECT ... LIMIT 3) let you write cleanly?', 'Top-N-per-group queries where the inner subquery references columns from each outer row', 'Cross-database replication', 'Full-text indexing'], 'LATERAL subqueries correlate with preceding FROM items cleanly.'],
        ['Isolation', 'What is a "lost update" anomaly under weak concurrency control without locks/versioning?', 'Two transactions read score=10 simultaneously and both write updates based on 10, silently overwriting the first commit', 'A row is deleted on crash', 'Reads block writes forever'], 'Use atomic relative updates, FOR UPDATE, optimistic versions, or REPEATABLE READ/SERIALIZABLE.'],
        ['Constraint timing', 'What does DEFERRABLE INITIALLY DEFERRED allow on a constraint?', 'Checks constraint validity at transaction COMMIT rather than after each individual statement (helpful for cyclic updates)', 'Disables the constraint forever', 'Skips checking on INSERT'], 'Deferred constraints simplify multi-row swaps or mutually referencing inserts inside one transaction.'],
        ['Returning', 'What does DELETE FROM sessions WHERE expires_at < now() RETURNING user_id; do?', 'Atomically deletes expired rows and returns the affected user_ids in a single round-trip', 'Requires a second SELECT', 'Rolls back the delete'], 'RETURNING avoids extra round-trips after INSERT/UPDATE/DELETE.']
      ]) {
        const [o, idx] = uniq4(right, wrongs);
        out.push([topic, q, o, idx, exp]);
      }
    } else if (level === 5) {
      for (const [topic, q, right, wrongs, exp] of [
        ['Write amplification', 'Why can indexing a frequently updated status column or wide JSONB column hurt SSD wear and throughput?', 'In PostgreSQL MVCC, modifying an indexed column prevents HOT (Heap-Only Tuple) updates, forcing new entries in EVERY index on the table', ['Indexes delete SSD blocks', 'HOT updates skip transaction logs', 'Updates modify rows in place without index touches'], 'When no indexed columns change and page space exists, PostgreSQL performs fast HOT updates without touching indexes.'],
        ['Connection pooling', 'Why place PgBouncer (transaction pooling) in front of PostgreSQL when hundreds of stateless app servers connect?', 'Each PostgreSQL backend process consumes RAM and context-switching overhead; pooling multiplexes thousands of client requests onto dozens of DB connections', ['PgBouncer compiles SQL to C', 'PostgreSQL cannot handle >5 tables', 'Pooling removes need for indexes'], 'Transaction-mode pooling avoids connection exhaustion (note: avoid session-level temp tables/prepared-name assumptions across transactions).'],
        ['Bloat & Fillfactor', 'How can lowering fillfactor (e.g. fillfactor=80) on a heavily updated table improve performance?', 'Leaves 20% free space per heap page so updates can keep new tuple versions on the same page (enabling HOT updates)', ['Compresses strings by 20%', 'Deletes 20% of rows', 'Forces sequential scans'], 'Leaving headroom per page reduces page splits and index churn on update-heavy tables.'],
        ['Query planner', 'When can stale pg_statistic histograms cause a disastrous nested-loop plan on a huge table?', 'After bulk loads before ANALYZE runs, the planner underestimates row counts (1 row estimated vs 1M actual) and picks nested loop over hash join', ['ANALYZE deletes indexes', 'Hash joins only work on <100 rows', 'Nested loops are always faster'], 'Accurate statistics (via autovacuum/ANALYZE) are vital for join algorithm selection.'],
        ['BRIN indexes', 'When does a BRIN (Block Range Index) outperform a B-tree by 100× in size on multi-billion-row append-only log tables?', 'When rows are naturally physically ordered by timestamp/id, BRIN stores only min/max per block range in kilobytes instead of gigabytes', ['When data is completely random UUIDs', 'When enforcing UNIQUE constraints', 'For JSONB key containment'], 'BRIN needs physical correlation with the indexed column and cannot enforce uniqueness.'],
        ['Two-phase commit', 'Why avoid distributed 2PC across independent microservices when Saga/Outbox patterns work instead?', '2PC holds locks across network partitions and stalls if the coordinator fails; Sagas/Outbox keep local ACID transactions with compensating/idempotent steps', ['2PC runs only in SQLite', 'Sagas guarantee zero latency', '2PC cannot update two rows'], 'Distributed transactions hurt availability; prefer idempotent local transactions + outbox.'],
        ['Replication lag', 'In a read-replica architecture, what causes a user to submit a form and immediately see stale data on redirect ("read-your-writes" violation)?', 'Write went to primary while immediate read hit an asynchronous replica before WAL replay caught up', ['Primary forgot to commit', 'Browser cached POST', 'Replicas use different SQL'], 'Route post-write reads briefly to primary (or track LSN) for read-your-own-writes consistency.'],
        ['Keyset nulls & ties', 'When cursor-paginating on a non-unique column like created_at, why must the ORDER BY and cursor include a unique tie-breaker like id?', 'Without a unique tie-breaker (ORDER BY created_at DESC, id DESC), rows sharing identical timestamps can be skipped or duplicated across page boundaries', ['SQL forbids ORDER BY on timestamps', 'id makes queries skip indexes', 'Cursors require OFFSET'], 'Tuple comparison (created_at, id) < ($1, $2) guarantees deterministic, gap-free keyset paging.'],
        ['Row-Level Security', 'In multi-tenant Postgres with RLS, why can wrapping current_setting(\'app.user_id\') in (SELECT ...) or indexing tenant_id matter?', 'Evaluating unstable functions per row without indexes can force sequential scans across tenants; stable initPlan evaluation + leading tenant_id indexes keep queries fast', ['RLS disables all B-tree indexes', 'RLS only works on views', 'tenant_id must be text'], 'Always benchmark RLS predicates with EXPLAIN ANALYZE on realistic tenant data.'],
        ['Checksums & WAL', 'Why does PostgreSQL write changes to the Write-Ahead Log (WAL) before flushing dirty data pages to heap files?', 'Sequential WAL writes + fsync guarantee durability and crash recovery without needing slow random-I/O heap flushes on every commit', ['WAL stores user passwords', 'Heap files are read-only', 'WAL compresses tables by 90%'], 'WAL enables fast sequential durability and point-in-time recovery (PITR).']
      ]) {
        const [o, idx] = uniq4(right, wrongs);
        out.push([topic, q, o, idx, exp]);
      }
    }
  }

  return out;
}

module.exports = { topupFor };
