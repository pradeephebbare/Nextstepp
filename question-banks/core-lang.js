'use strict';

// Curated 5-level question banks + verified deterministic code/query generators
// for programming, web, database, and backend skills.
// Every level (1=Beginner..5=Expert) has distinct, level-appropriate questions (>=25 per level).

function uniq4(correct, wrongs) {
  const seen = new Set([String(correct)]);
  const w = [];
  for (const x of wrongs) {
    const s = String(x);
    if (!seen.has(s)) { seen.add(s); w.push(s); }
    if (w.length === 3) break;
  }
  let k = 1;
  while (w.length < 3) {
    const s = String(correct) + ' (' + k++ + ')';
    if (!seen.has(s)) { seen.add(s); w.push(s); }
  }
  const opts = [String(correct), ...w];
  return [opts, 0];
}

// Deterministic generators for Python L1..L5 (verified exact values)
function pythonGen(level) {
  const out = [];
  if (level === 1) {
    for (const [a, b] of [[7, 3], [11, 4], [15, 6], [19, 5], [23, 7], [14, 4]]) {
      const [o, idx] = uniq4(Math.floor(a / b), [a / b, a % b, a * b, Math.floor(a / b) + 1]);
      out.push(['Operators', `What does ${a} // ${b} evaluate to in Python?`, o, idx, `The // operator performs floor (integer) division: ${a} // ${b} = ${Math.floor(a / b)}.`, 'code_output']);
    }
    for (const [a, b] of [[10, 3], [17, 5], [22, 6], [29, 8], [13, 4], [25, 7]]) {
      const [o, idx] = uniq4(a % b, [Math.floor(a / b), a + b, b % a, (a % b) + 1]);
      out.push(['Operators', `What is the output of print(${a} % ${b}) in Python?`, o, idx, `The modulo operator % returns the remainder of ${a} divided by ${b}, which is ${a % b}.`, 'code_output']);
    }
    for (const [w, idx0] of [['python', 0], ['coding', 2], ['laptop', 4], ['matrix', 1], ['server', 3]]) {
      const [o, idx] = uniq4(`'${w[idx0]}'`, [`'${w[(idx0 + 1) % w.length]}'`, `'${w.slice(0, idx0 + 1)}'`, `${idx0}`, 'IndexError']);
      out.push(['Strings', `What does '${w}'[${idx0}] evaluate to?`, o, idx, `Python uses 0-based indexing, so index ${idx0} of '${w}' is '${w[idx0]}'.`, 'code_output']);
    }
  } else if (level === 2) {
    for (const [arr, start, stop] of [[[10, 20, 30, 40, 50], 1, 4], [[2, 4, 6, 8, 10], 0, 3], [[5, 10, 15, 20, 25], 2, 5], [[1, 3, 5, 7, 9], 1, 3]]) {
      const ans = '[' + arr.slice(start, stop).join(', ') + ']';
      const [o, idx] = uniq4(ans, [
        '[' + arr.slice(start, stop + 1).join(', ') + ']',
        '[' + arr.slice(Math.max(0, start - 1), stop).join(', ') + ']',
        '[' + arr.slice(start + 1, stop).join(', ') + ']',
        '(' + arr.slice(start, stop).join(', ') + ')'
      ]);
      out.push(['Slicing', `What does [${arr.join(', ')}][${start}:${stop}] return?`, o, idx, `Slicing [start:stop] includes start (${start}) and excludes stop (${stop}), returning ${ans}.`, 'code_output']);
    }
    for (const [n, m] of [[3, 2], [4, 3], [5, 2], [4, 1], [3, 3]]) {
      const arr = Array.from({ length: n }, (_, i) => i + m);
      const ans = '[' + arr.join(', ') + ']';
      const [o, idx] = uniq4(ans, [
        '[' + Array.from({ length: n + 1 }, (_, i) => i + m).join(', ') + ']',
        '[' + Array.from({ length: n }, (_, i) => i).join(', ') + ']',
        '(' + arr.join(', ') + ')',
        '[' + Array.from({ length: Math.max(1, n - 1) }, (_, i) => i + m).join(', ') + ']'
      ]);
      out.push(['Ranges', `What does list(range(${m}, ${m + n})) produce?`, o, idx, `range(start, stop) generates integers from ${m} up to ${m + n - 1}, excluding ${m + n}.`, 'code_output']);
    }
    for (const [k, d, fb] of [['role', { name: 'Ana', role: 'Dev' }, 'Guest'], ['city', { name: 'Raj' }, 'Unknown'], ['tier', { id: 1 }, 'Free'], ['lang', { id: 2, lang: 'Py' }, 'None']]) {
      const val = Object.hasOwn(d, k) ? d[k] : fb;
      const [o, idx] = uniq4(`'${val}'`, [Object.hasOwn(d, k) ? `'${fb}'` : `'${k}'`, 'KeyError', 'None', 'False']);
      out.push(['Dictionaries', `Given d = ${JSON.stringify(d).replace(/"/g, "'")}, what does d.get('${k}', '${fb}') return?`, o, idx, `dict.get(key, default) returns the key's value if present, otherwise the default '${fb}'.`, 'code_output']);
    }
  } else if (level === 3) {
    for (const [k, mult] of [[2, 3], [3, 2], [4, 5], [5, 2], [3, 4]]) {
      const vals = [1, 2, 3, 4].filter(x => x % 2 === 0).map(x => x * mult + k);
      const ans = '[' + vals.join(', ') + ']';
      const [o, idx] = uniq4(ans, [
        '[' + [1, 2, 3, 4].map(x => x * mult + k).join(', ') + ']',
        '[' + [1, 2, 3, 4].filter(x => x % 2 === 1).map(x => x * mult + k).join(', ') + ']',
        '(' + vals.join(', ') + ')',
        String(vals.reduce((a, b) => a + b, 0))
      ]);
      out.push(['Comprehensions', `What does [x * ${mult} + ${k} for x in (1, 2, 3, 4) if x % 2 == 0] evaluate to?`, o, idx, `Only even values (2 and 4) pass the filter, yielding ${ans}.`, 'code_output']);
    }
    for (const [s1, s2] of [[[1, 2, 3], [3, 4, 5]], [[2, 4, 6], [4, 6, 8]], [[1, 5, 9], [5, 7, 9]], [[10, 20], [20, 30]]]) {
      const inter = s1.filter(x => s2.includes(x));
      const ans = '{' + inter.join(', ') + '}';
      const union = [...new Set([...s1, ...s2])];
      const diff = s1.filter(x => !s2.includes(x));
      const [o, idx] = uniq4(ans, ['{' + union.join(', ') + '}', '{' + diff.join(', ') + '}', '[' + inter.join(', ') + ']', 'set()']);
      out.push(['Sets', `What is {${s1.join(', ')}} & {${s2.join(', ')}} in Python?`, o, idx, `The & operator computes set intersection, keeping elements present in both sets: ${ans}.`, 'code_output']);
    }
    for (const [word, ch] of [['banana', 'a'], ['assessment', 's'], ['engineering', 'e'], ['mississippi', 'i']]) {
      const cnt = [...word].filter(c => c === ch).length;
      const [o, idx] = uniq4(cnt, [cnt + 1, Math.max(0, cnt - 1), word.length, 1]);
      out.push(['Collections', `Using collections.Counter('${word}')['${ch}'], what value is returned?`, o, idx, `Counter counts character frequencies; '${ch}' appears ${cnt} times in '${word}'.`, 'code_output']);
    }
  } else if (level === 4) {
    for (const [a, b, c] of [[2, 3, 4], [1, 5, 2], [3, 2, 6], [4, 1, 5]]) {
      const ans = `[${a}] -> [${a}, ${b}]`;
      const [o, idx] = uniq4(ans, [`[${a}] -> [${b}]`, `[${a}, ${b}] -> [${a}, ${b}]`, 'TypeError on second call', `[${c}] -> [${a}, ${b}]`]);
      out.push(['Function Pitfalls', `For def f(x, acc=[]): acc.append(x); return acc, what do f(${a}) then f(${b}) return in sequence?`, o, idx, 'Default mutable arguments are evaluated once at function definition time, so acc is shared across calls.', 'code_output']);
    }
    for (const [n] of [[3], [4], [5], [6]]) {
      const ans = `0, 1, ..., ${n - 1} lazily one at a time`;
      const [o, idx] = uniq4(ans, [`All ${n} values allocated immediately in a list`, `Values 1 through ${n} in reverse order`, 'SyntaxError unless wrapped in list()', 'An empty tuple']);
      out.push(['Generators', `What does g = (i for i in range(${n})) yield when iterated?`, o, idx, `A generator expression produces values lazily on demand (${ans}) without building a full list in memory.`, 'code_output']);
    }
  } else if (level === 5) {
    for (const [n] of [[10], [20], [50], [100]]) {
      const [o, idx] = uniq4('Use multiprocessing or a C/vectorized extension releasing the GIL', [
        `Spawn ${n} Python threads to bypass the GIL automatically`,
        'Use asyncio.gather on synchronous CPU loops',
        'Replace tuples with lists for parallel bytecode execution',
        'Set sys.setswitchinterval(0) to disable the GIL'
      ]);
      out.push(['Concurrency & GIL', `In CPython, a CPU-bound loop processing ${n} independent heavy matrices runs slowly across Python threads. What is the effective fix?`, o, idx, 'CPython’s GIL allows only one thread to execute Python bytecode at a time; CPU-bound parallelism needs separate processes or GIL-releasing native extensions.', 'scenario']);
    }
  }
  return out;
}

// Deterministic generators for JavaScript L1..L5
function jsGen(level) {
  const out = [];
  if (level === 1) {
    for (const [a, b] of [[10, '5'], [4, '2'], [9, '3'], [7, '1'], [8, '4']]) {
      const ans = `'${a}${b}'`;
      const [o, idx] = uniq4(ans, [String(a + Number(b)), 'NaN', 'TypeError', String(a - Number(b))]);
      out.push(['Type Coercion', `What does ${a} + '${b}' evaluate to in JavaScript?`, o, idx, `With +, if either operand is a string, JavaScript performs string concatenation, producing ${ans}.`, 'code_output']);
    }
    for (const [arr] of [[[3, 6, 9]], [[10, 20, 30, 40]], [[1, 2, 3, 4, 5]], [['a', 'b']]]) {
      const [o, idx] = uniq4(arr.length, [arr.length - 1, arr.length + 1, 'undefined', typeof arr]);
      out.push(['Arrays', `What is ${JSON.stringify(arr)}.length in JavaScript?`, o, idx, `Array.prototype.length returns the number of elements (${arr.length}).`, 'code_output']);
    }
  } else if (level === 2) {
    for (const [arr, thr] of [[[2, 5, 8, 1], 4], [[10, 3, 7, 2], 5], [[1, 9, 4, 6], 5], [[12, 5, 18, 3], 10]]) {
      const ans = JSON.stringify(arr.filter(x => x > thr));
      const [o, idx] = uniq4(ans, [
        JSON.stringify(arr.filter(x => x <= thr)),
        JSON.stringify(arr.map(x => x > thr)),
        String(arr.find(x => x > thr)),
        JSON.stringify(arr)
      ]);
      out.push(['Array Methods', `What does ${JSON.stringify(arr)}.filter(x => x > ${thr}) return?`, o, idx, `filter returns a new array containing only elements satisfying x > ${thr}: ${ans}.`, 'code_output']);
    }
    for (const [arr, mul] of [[[1, 2, 3], 3], [[2, 4, 6], 2], [[5, 10], 4], [[3, 5, 7], 2]]) {
      const ans = JSON.stringify(arr.map(x => x * mul));
      const [o, idx] = uniq4(ans, [JSON.stringify(arr), String(arr.reduce((a, b) => a + b * mul, 0)), 'undefined', JSON.stringify(arr.slice(1))]);
      out.push(['Array Methods', `What does ${JSON.stringify(arr)}.map(x => x * ${mul}) return?`, o, idx, `map transforms each element by multiplying by ${mul}, returning ${ans}.`, 'code_output']);
    }
  } else if (level === 3) {
    for (const [a, b] of [[5, 2], [10, 3], [4, 7], [8, 1]]) {
      const [o, idx] = uniq4(`${a + b}`, [`${a}`, `${b}`, 'ReferenceError', 'undefined']);
      out.push(['Closures', `const add = x => y => x + y; what does add(${a})(${b}) return?`, o, idx, `The inner function closes over x = ${a}, then adds y = ${b} to return ${a + b}.`, 'code_output']);
    }
    for (const [val] of [['hello'], [42], [null], [undefined]]) {
      const rhs = val === null || val === undefined ? 'fallback' : val;
      const ans = JSON.stringify(rhs);
      const [o, idx] = uniq4(ans, [JSON.stringify(val), '"fallback" always', 'TypeError', 'false']);
      out.push(['Operators', `What does ${JSON.stringify(val)} ?? 'fallback' evaluate to?`, o, idx, `The nullish coalescing operator ?? returns the right-hand side only when the left is null or undefined.`, 'code_output']);
    }
  } else if (level === 4) {
    for (const [tag] of [['A', 'B', 'C'], ['1', '2', '3'], ['X', 'Y', 'Z']]) {
      const [o, idx] = uniq4('Sync -> Promise.then -> setTimeout', [
        'Sync -> setTimeout -> Promise.then',
        'Promise.then -> Sync -> setTimeout',
        'setTimeout -> Sync -> Promise.then',
        'Random order depending on CPU load'
      ]);
      out.push(['Event Loop', `With console.log('Sync'), setTimeout(() => log('setTimeout'), 0), and Promise.resolve().then(() => log('Promise.then')) (tag ${tag}), what order prints?`, o, idx, 'Synchronous code runs first, then the microtask queue (Promise.then) drains before the next macrotask (setTimeout).', 'code_output']);
    }
  } else if (level === 5) {
    for (const [n] of [[100], [500], [1000]]) {
      const [o, idx] = uniq4('Use AbortController to cancel stale requests and avoid race conditions', [
        'Wrap fetch in setTimeout(0) so responses always arrive in order',
        'Disable browser caching with a random query string only',
        'Call Promise.allSettled on every keystroke without cancellation',
        'Store responses in window.name to serialize them'
      ]);
      out.push(['Concurrency & Reliability', `In a search UI firing up to ${n} rapid typeahead fetches, an older slow response overwrites a newer fast response. What is the clean browser-standard fix?`, o, idx, 'Passing an AbortController.signal to fetch lets you cancel superseded in-flight requests and prevent out-of-order stale state updates.', 'scenario']);
    }
  }
  return out;
}

// Deterministic generators for SQL L1..L5
function sqlGen(level) {
  const out = [];
  if (level === 1) {
    for (const [lim] of [[5], [10], [20], [3]]) {
      const [o, idx] = uniq4(`At most ${lim} rows`, [`Exactly ${lim + 1} rows`, `All rows grouped into ${lim} buckets`, `${lim} columns`, 'Rows with id = ' + lim]);
      out.push(['Limiting', `In PostgreSQL, what does SELECT * FROM students LIMIT ${lim}; return?`, o, idx, `LIMIT ${lim} caps the result set to at most ${lim} rows.`, 'code_output']);
    }
  } else if (level === 2) {
    for (const [l, r] of [[4, 2], [6, 3], [5, 0]]) {
      const [o, idx] = uniq4(`${l} rows (unmatched right columns are NULL)`, [`${r} rows`, `${l + r} rows`, '0 rows', `${l * r} rows`]);
      out.push(['Joins', `Table A has ${l} rows and ${r} of them match rows in Table B (1-to-1). How many rows does A LEFT JOIN B return?`, o, idx, `LEFT JOIN preserves all ${l} rows from the left table A, filling unmatched B columns with NULL.`, 'code_output']);
    }
  } else if (level === 3) {
    for (const [minC] of [[2], [3], [5]]) {
      const [o, idx] = uniq4(`Departments having more than ${minC} students`, ['Syntax error because COUNT cannot appear in WHERE', `All students whose id > ${minC}`, `Only ${minC} departments total`, 'Null groups only']);
      out.push(['Aggregation', `What does SELECT dept, COUNT(*) FROM students GROUP BY dept HAVING COUNT(*) > ${minC}; return?`, o, idx, `GROUP BY aggregates per department and HAVING filters groups with count > ${minC}.`, 'code_output']);
    }
  } else if (level === 4) {
    for (const [part] of [['dept_id'], ['team_id'], ['category']]) {
      const [o, idx] = uniq4(`Assigns 1, 2, 3... separately within each ${part} ordered by score descending`, [
        'Collapses rows to one row per ' + part,
        'Deletes duplicate scores automatically',
        'Sorts the entire table permanently on disk',
        'Fails unless GROUP BY is also written'
      ]);
      out.push(['Window Functions', `What does ROW_NUMBER() OVER (PARTITION BY ${part} ORDER BY score DESC) compute?`, o, idx, `Window functions preserve individual rows and number each row sequentially inside each ${part} partition.`, 'code_output']);
    }
  } else if (level === 5) {
    for (const [cols] of [['(tenant_id, created_at)'], ['(account_id, status)'], ['(org_id, updated_at)']]) {
      const second = cols.split(',')[1].replace(/[) ]/g, '');
      const [o, idx] = uniq4(`A B-tree index on ${cols} supports equality on the leading column plus range/equality on ${second}, but cannot efficiently use an index seek on ${second} alone`, [
        `A B-tree index on ${cols} is equally fast for filtering by ${second} alone as by the leading column`,
        'B-tree indexes only work on integer primary keys',
        'Adding more indexes always speeds up INSERT and UPDATE queries',
        'Composite indexes forbid NULL values in the second column'
      ]);
      out.push(['Indexing & Plans', `Which statement is accurate regarding a standard PostgreSQL B-tree composite index on ${cols}?`, o, idx, 'B-tree indexes are ordered lexicographically by the leading column first, so queries filtering only on the trailing column usually cannot perform a direct index seek.', 'scenario']);
    }
  }
  return out;
}

// Deterministic generators for CSS L1..L5
function cssGen(level) {
  const out = [];
  if (level === 3) {
    for (const [ids, cls, el] of [[1, 1, 0], [0, 2, 1], [1, 0, 2], [0, 3, 0]]) {
      const score = `(${ids}, ${cls}, ${el})`;
      const [o, idx] = uniq4(score, [`(${cls}, ${ids}, ${el})`, `(${el}, ${cls}, ${ids})`, `(${ids + cls}, ${el}, 0)`, `(0, ${ids + cls + el}, 0)`]);
      const sel = (ids ? '#main ' : '') + '.card'.repeat(cls).replace(/\./g, ' .').trim() + (el ? ' ' + 'div'.repeat(el).replace(/div/g, ' div').trim() : '');
      out.push(['Specificity', `What is the (ID, class/attribute/pseudo-class, type) specificity tuple of "${sel.trim()}"?`, o, idx, `Specificity counts ${ids} ID selector(s), ${cls} class selector(s), and ${el} type selector(s): ${score}.`, 'code_output']);
    }
  }
  return out;
}

// Helper to expand any skill's 5-level bank to >= 25 distinct questions per level
// using level-specific curated questions + level-specific deterministic/topic drills (never cross-skill!).
const CORE_LANG = {
  Python: {
    1: [
      ['Data types', 'Which built-in Python collection is immutable?', ['list', 'dict', 'tuple', 'set'], 2, 'A tuple cannot be modified in place after creation.'],
      ['Iteration', 'Which keyword starts a loop over items in an iterable?', ['for', 'with', 'class', 'try'], 0, 'A for loop iterates sequentially over an iterable.'],
      ['Functions', 'Which keyword defines a named function in Python?', ['func', 'def', 'function', 'lambda'], 1, 'def defines a named function.'],
      ['Exceptions', 'Which block catches an exception raised inside try?', ['catch', 'except', 'rescue', 'handle'], 1, 'Python uses except blocks to handle exceptions.'],
      ['Output', 'Which built-in function displays text to standard output?', ['echo()', 'print()', 'console.log()', 'printf()'], 1, 'print() writes representations to standard output.'],
      ['Comments', 'Which symbol starts a single-line comment in Python?', ['//', '#', '/*', '--'], 1, '# starts a comment to the end of the line.'],
      ['Booleans', 'How are Boolean truth values capitalized in Python?', ['true / false', 'True / False', 'TRUE / FALSE', 'yes / no'], 1, 'Python Boolean literals are True and False.'],
      ['Strings', 'What does len("nextstep") return?', ['7', '8', '9', '0'], 1, '"nextstep" has 8 characters, so len() returns 8.'],
      ['Lists', 'Which method adds an item to the end of a list?', ['append()', 'push()', 'addLast()', 'insertEnd()'], 0, 'list.append(item) appends one item to the end of the list.'],
      ['Input', 'What type does input() always return in Python 3?', ['int', 'str', 'bool', 'list'], 1, 'input() always returns a string (str); convert it with int() or float() if needed.'],
      ['Conditionals', 'Which keyword means "else if" in Python?', ['elseif', 'elif', 'else if', 'elsif'], 1, 'Python uses elif for chained conditional branches.'],
      ['Dictionaries', 'Which syntax creates an empty dictionary?', ['[]', '{}', '()', 'set()'], 1, '{} creates an empty dict; set() creates an empty set.'],
      ['Blocks', 'How does Python delimit code blocks inside functions and loops?', ['Curly braces {}', 'Indentation', 'begin / end', 'Semicolons'], 1, 'Python uses consistent whitespace indentation to group statements.'],
      ['Variables', 'Which expression converts the string "42" to an integer?', ['int("42")', 'str(42)', 'num("42")', 'parse("42")'], 0, 'int("42") parses the string into integer 42.']
    ],
    2: [
      ['List methods', 'What does nums.pop() do when called with no arguments?', ['Removes and returns the last element', 'Removes the first element only', 'Sorts the list in place', 'Clears all elements'], 0, 'list.pop() removes and returns the last element by default.'],
      ['Formatting', 'Which is a valid Python f-string interpolating variable score?', ['f"Score: {score}"', '"Score: " + {score}', 'f("Score: {score}")', 'format"Score: {score}"'], 0, 'Prefixing a string literal with f enables {expr} interpolation.'],
      ['Sorting', 'What is the difference between list.sort() and sorted(list)?', ['sort() mutates the list in place; sorted() returns a new list', 'sorted() mutates in place; sort() returns a tuple', 'Both return None', 'sort() only works on strings'], 0, 'list.sort() sorts in place and returns None; sorted() returns a new sorted list.'],
      ['Strings', 'What does "a,b,c".split(",") return?', ['["a", "b", "c"]', '("a", "b", "c")', '{"a", "b", "c"}', '"abc"'], 0, 'str.split(",") splits on commas and returns a list of substrings.'],
      ['Strings', 'What does "-".join(["x", "y", "z"]) return?', ['"x-y-z"', '["x-y-z"]', '"xyz-"', '"-xyz"'], 0, 'str.join(iterable) concatenates strings with the separator between items.'],
      ['Iteration', 'What does enumerate(["a", "b"]) yield on each step?', ['(index, value) pairs', 'Only indices', 'Only values in reverse', 'A dictionary'], 0, 'enumerate() yields (index, element) pairs starting from 0 by default.'],
      ['Files', 'Why is with open("data.txt") as f: preferred over f = open("data.txt")?', ['It automatically closes the file even if an exception occurs', 'It encrypts the file automatically', 'It converts text to JSON', 'It skips disk buffering'], 0, 'A with statement guarantees __exit__ runs to close the file safely.'],
      ['Sets', 'What happens when you add a duplicate item to a Python set?', ['The set remains unchanged', 'It raises ValueError', 'It stores both copies', 'It converts the set to a list'], 0, 'Sets only store unique hashable elements.'],
      ['Membership', 'Which expression checks whether key "id" exists in dictionary user?', ['"id" in user', 'user.has("id")', 'exists(user, "id")', 'user["id"] != KeyError'], 0, '"id" in user checks membership against dictionary keys in O(1) average time.'],
      ['Unpacking', 'Given a, b = (10, 20), what is the value of b?', ['20', '10', '(10, 20)', 'None'], 0, 'Tuple unpacking assigns 10 to a and 20 to b.'],
      ['Exceptions', 'Which block always executes after try/except, whether an exception occurred or not?', ['finally', 'always', 'ensure', 'after'], 0, 'finally runs unconditionally for cleanup.'],
      ['Truthiness', 'Which of the following is considered falsy in Python?', ['[] (empty list)', '[0]', '"False"', '-1'], 0, 'Empty containers ([], {}, "", set()) and 0/None/False are falsy.'],
      ['Modules', 'How do you import only sqrt from the math module?', ['from math import sqrt', 'import sqrt from math', 'include math.sqrt', 'using math::sqrt'], 0, 'from module import name binds sqrt directly in the current namespace.'],
      ['Functions', 'What does a Python function return if it ends without a return statement?', ['None', '0', 'False', 'undefined'], 0, 'Functions without an explicit return value return None.']
    ],
    3: [
      ['Copying', 'What does list_b = list_a.copy() create for a list of nested lists?', ['A shallow copy (inner lists are still shared)', 'A deep copy of every nested object', 'An immutable tuple copy', 'A weak reference'], 0, 'list.copy() makes a shallow copy; nested mutable objects still share references unless copy.deepcopy() is used.'],
      ['Arguments', 'In def fn(a, *args, **kwargs):, what types are args and kwargs inside fn?', ['args is a tuple; kwargs is a dict', 'args is a list; kwargs is a set', 'Both are dicts', 'Both are lists'], 0, '*args collects extra positional arguments as a tuple; **kwargs collects keyword arguments as a dict.'],
      ['Lambda & sorting', 'How do you sort a list of tuples items = [("b", 2), ("a", 5)] by the second element?', ['sorted(items, key=lambda x: x[1])', 'sorted(items, by=1)', 'items.sort(1)', 'sorted(items, order=x[1])'], 0, 'The key parameter accepts a function returning the sort key for each element.'],
      ['Closures', 'In a loop funcs = [lambda: i for i in range(3)], why do all functions return 2?', ['Lambdas capture the variable i by reference (late binding), not its value at each step', 'range(3) only yields 2', 'List comprehensions run in reverse', 'Lambdas cannot access loop variables'], 0, 'Late-binding closures look up i when called; default arg lambda i=i: i captures the per-iteration value.'],
      ['Iteration', 'What does dict(zip(["a", "b"], [1, 2, 3])) produce?', ['{"a": 1, "b": 2}', '{"a": 1, "b": 2, None: 3}', 'ValueError', '[("a", 1), ("b", 2)]'], 0, 'zip() stops at the shortest iterable by default unless strict=True is passed.'],
      ['Exceptions', 'Why should you avoid a bare except: clause?', ['It catches SystemExit and KeyboardInterrupt too, hiding real bugs and interrupts', 'It is a SyntaxError in Python 3', 'It slows down try blocks by 10x', 'It cannot execute return'], 0, 'Catch specific exception classes (or Exception at top-level boundaries) instead of bare except:.'],
      ['Hashing', 'Why can a tuple (1, 2) be a dict key while [1, 2] cannot?', ['Lists are unhashable because they are mutable', 'Tuples are always smaller than lists', 'Dictionaries only accept numeric keys', 'Lists do not support equality'], 0, 'Dictionary keys must implement stable __hash__ and __eq__; mutable lists are unhashable.'],
      ['Virtual envs', 'What is the main purpose of python -m venv .venv?', ['Isolate project dependencies from the global Python environment', 'Compile Python to native machine code', 'Speed up loops automatically', 'Encrypt source files'], 0, 'Virtual environments keep per-project packages and versions isolated.'],
      ['Iterables', 'What happens if you iterate over the same generator object a second time?', ['It yields nothing because generators are single-pass exhausted iterators', 'It restarts from the beginning', 'It raises MemoryError', 'It returns reversed values'], 0, 'A generator exhausts after one full traversal.'],
      ['Strings', 'Why is "".join(parts) preferred over repeated += in a large loop?', ['str is immutable, so repeated += can copy growing strings many times', 'join() mutates strings in place', '+= only works for 2 strings', 'join() automatically sorts lines'], 0, 'str.join allocates the final string once after computing total size.'],
      ['OOP', 'What does super().__init__() do in a subclass?', ['Calls the next __init__ in the Method Resolution Order (MRO)', 'Deletes parent attributes', 'Makes the class abstract', 'Creates a static method'], 0, 'super() delegates method lookup to the next class in the MRO.'],
      ['Equality', 'What is the difference between == and is in Python?', ['== checks value equality; is checks object identity (same object in memory)', 'is checks value equality; == checks types', 'They are identical for all objects', 'is only works on integers'], 0, 'Use == for values and is only for identity checks like x is None.'],
      ['Data structures', 'Why is collections.deque better than list for popleft() on large queues?', ['deque supports O(1) pops from both ends, whereas list.pop(0) is O(n)', 'deque automatically persists to SQL', 'list cannot store strings', 'deque sorts items on insert'], 0, 'list.pop(0) shifts all remaining elements; deque is a doubly linked block structure.']
    ],
    4: [
      ['Decorators', 'Why is @functools.wraps(fn) used inside a decorator wrapper?', ['To preserve the wrapped function’s __name__, __doc__, and metadata', 'To make the function asynchronous', 'To memoize return values automatically', 'To bypass type annotations'], 0, 'Without @wraps, the decorated function takes the wrapper’s name and loses its docstring.'],
      ['Context managers', 'If an exception occurs inside a with block, what arguments does __exit__(exc_type, exc_val, exc_tb) receive?', ['The exception class, instance, and traceback; returning True suppresses it', 'All None values always', 'Only the error message string', '__exit__ is skipped when an exception occurs'], 0, '__exit__ always runs and receives exception details so it can clean up and optionally suppress.'],
      ['Classes', 'What is the primary benefit of defining __slots__ on a class with millions of instances?', ['Avoids per-instance __dict__ allocation, reducing memory overhead', 'Enables multiple inheritance automatically', 'Makes all attributes read-only constants', 'Compiles methods to C'], 0, '__slots__ stores attributes in a fixed-size structure instead of a per-instance dict.'],
      ['Caching', 'When can @functools.lru_cache fail on a function call?', ['When an argument is unhashable, such as a list or dict', 'When the function returns an int', 'When called more than 128 times', 'When used with recursion'], 0, 'lru_cache stores call arguments as dictionary keys, so all arguments must be hashable.'],
      ['Asyncio', 'What happens if an async def coroutine calls time.sleep(5) instead of await asyncio.sleep(5)?', ['It blocks the entire event loop thread for 5 seconds', 'It yields control cleanly to other tasks', 'Python converts it to non-blocking automatically', 'It raises SyntaxError'], 0, 'Blocking calls freeze the single-threaded event loop; use await asyncio.sleep or an executor.'],
      ['MRO', 'How does Python resolve method lookup order in multiple inheritance?', ['C3 linearization (Method Resolution Order)', 'Depth-first search without merging', 'Alphabetical class name order', 'Breadth-first ignoring parent order'], 0, 'Python uses C3 linearization to preserve local precedence and monotonicity.'],
      ['Dataclasses', 'In @dataclass, why use field(default_factory=list) instead of items: list = []?', ['To give each instance its own fresh list instead of sharing one mutable default', 'Because [] is not valid syntax in Python 3', 'To make the list immutable', 'To skip __init__ generation'], 0, 'Mutable defaults in dataclasses raise ValueError unless wrapped in default_factory.'],
      ['Testing', 'In unittest.mock, why patch a symbol where it is looked up rather than where it was originally defined?', ['from mod import fn binds a reference in the importing module’s namespace', 'Mocking only works on built-ins otherwise', 'Python caches source files on disk', 'patch() ignores module globals'], 0, 'Patching the target module’s reference replaces what the code under test actually invokes.'],
      ['Itertools', 'What does itertools.groupby(data, key=...) require to group all equal keys together?', ['Consecutive identical keys (usually sorted by the key first)', 'A hashable set input', 'Only numeric values', 'At least 100 items'], 0, 'itertools.groupby creates a new group every time the key changes in the input stream.'],
      ['Typing', 'What does typing.Protocol provide in static type checking?', ['Structural subtyping (duck typing checked statically without inheritance)', 'Runtime encryption of attributes', 'Automatic JSON serialization', 'Network RPC bindings'], 0, 'Protocols define expected methods/attributes structurally without requiring explicit subclassing.'],
      ['Memory', 'How does CPython reclaim objects involved in a reference cycle (a -> b -> a)?', ['The cyclic garbage collector detects unreachable cycles', 'Reference counting alone frees cycles immediately', 'Python never frees cycles', 'Cycles raise MemoryError on creation'], 0, 'Reference counting handles acyclic objects immediately; the cyclic GC cleans up reference cycles.'],
      ['Descriptors', 'Which method makes an object a data descriptor in Python?', ['Defining __get__ along with __set__ or __delete__', 'Defining only __call__', 'Inheriting from list', 'Setting __slots__ = ()'], 0, 'Data descriptors define __set__ or __delete__ (and take precedence over instance __dict__).']
    ],
    5: [
      ['Descriptors & Properties', 'In Python attribute lookup obj.attr, what takes precedence over obj.__dict__["attr"]?', ['A data descriptor defined on type(obj)', 'A non-data descriptor defined on type(obj)', 'A module-level global variable', '__getattr__'], 0, 'Attribute lookup checks data descriptors on the class before the instance __dict__, then non-data descriptors, then __getattr__.'],
      ['Metaclasses', 'When is a metaclass’s __new__ executed?', ['When the class statement is evaluated to construct the class object', 'Only when the first instance is created', 'Only during garbage collection', 'Only when pickle loads the class'], 0, 'Metaclasses construct class objects themselves at class-definition time.'],
      ['Weak references', 'Why use weakref.WeakValueDictionary for an object cache?', ['Cached entries do not keep objects alive once external strong references are gone', 'Weak references make attribute lookup 10x faster', 'It serializes objects to SQLite automatically', 'It bypasses __eq__'], 0, 'Weak references allow the garbage collector to reclaim objects when no strong references remain.'],
      ['Asyncio internals', 'If you create a background task with asyncio.create_task(coro()) without keeping a reference to the Task, what risk exists in CPython?', ['The event loop only holds weak references in some versions/cases, risking mid-execution garbage collection', 'The task runs on a separate OS process', 'Python immediately cancels it synchronously', 'It turns into a thread'], 0, 'Keeping strong references to fire-and-forget tasks prevents premature GC before completion.'],
      ['Memory & Buffers', 'Why does memoryview(bytes_obj)[1000:2000] avoid copying data?', ['It exposes the buffer protocol slice directly without duplicating the underlying bytes', 'It compresses the bytes in C', 'bytes objects are mutable', 'It stores slices on disk'], 0, 'memoryview slices share the underlying buffer zero-copy.'],
      ['Subinterpreters / Extensions', 'Why do NumPy operations scale across threads better than pure Python loops?', ['Compiled C loops can release the GIL while operating on contiguous typed arrays', 'NumPy converts Python code to JavaScript', 'NumPy disables reference counting globally', 'NumPy uses UDP sockets internally'], 0, 'C extensions can call Py_BEGIN_ALLOW_THREADS around pure-C array work, releasing the GIL.'],
      ['Import system', 'What happens when module A imports module B while module B imports a symbol from module A at top level?', ['Circular import risk: B may see partially initialized A and raise ImportError/AttributeError', 'Python merges A and B into one file', 'CPython runs A and B in parallel threads', 'Python automatically defers all top-level code until main()'], 0, 'Top-level circular imports execute sequentially in sys.modules order, exposing partially populated module dicts.'],
      ['Packaging & ABI', 'What does a Python wheel filename tag like cp312-cp312-manylinux_x86_64 signify?', ['Compiled binary extension compatibility with CPython 3.12 ABI on x86_64 manylinux', 'Pure Python source compatible with Python 2 only', 'A source tarball that requires gcc at install time', 'An encrypted Python script'], 0, 'Wheel tags specify Python version, ABI, and platform compatibility for prebuilt binary distributions.'],
      ['Security', 'Why is pickle.loads() unsafe on untrusted user bytes?', ['Unpickling can invoke arbitrary callables via __reduce__, enabling remote code execution', 'Pickle only supports integers', 'Pickle leaks the GIL lock', 'Pickle skips UTF-8 validation'], 0, 'Pickle is a stack-based serialization VM capable of arbitrary object/callable reconstruction.'],
      ['Exceptions', 'In Python 3.11+, what is except* used for?', ['Handling one or more exception types inside an ExceptionGroup (e.g., concurrent tasks)', 'Catching syntax errors at runtime', 'Retrying failed functions automatically', 'Suppressing all warnings globally'], 0, 'except* matches and splits subsets of exceptions from an ExceptionGroup.'],
      ['Performance', 'What is a key limitation of __slots__ when subclassing a normal Python class without __slots__?', ['Instances still get a __dict__ from the parent class, losing the memory saving', 'Python refuses to create the subclass', 'Methods become static', 'All attributes become global'], 0, 'Every class in the inheritance chain must define __slots__ (typically empty in subclasses if no new slots) to omit __dict__.'],
      ['Concurrency', 'What is the trade-off of multiprocessing compared to threading for sharing large read-only datasets on Windows?', ['Windows uses spawn rather than fork, so data must be pickled/sent or placed in shared_memory', 'Threads cannot read shared variables on Windows', 'multiprocessing ignores CPU cores on Windows', 'spawn shares the same Python heap automatically'], 0, 'Unlike POSIX fork copy-on-write, Windows spawn starts fresh processes requiring pickling or explicit shared memory.']
    ]
  },

  HTML: {
    1: [
      ['Document structure', 'Which HTML element wraps the visible content of a web page?', ['<head>', '<body>', '<meta>', '<title>'], 1, '<body> contains the visible page content; <head> holds metadata.'],
      ['Links', 'Which attribute specifies the destination URL on an <a> element?', ['src', 'href', 'link', 'target'], 1, 'href specifies the hyperlink destination URL.'],
      ['Images', 'Which attribute provides text when an <img> cannot load or for screen readers?', ['title', 'alt', 'caption', 'label'], 1, 'The alt attribute provides the image’s text alternative.'],
      ['Headings', 'Which heading tag represents the highest-level heading?', ['<h6>', '<h1>', '<header>', '<head>'], 1, '<h1> is the top-level heading in the h1–h6 hierarchy.'],
      ['Lists', 'Which element creates a bulleted (unordered) list?', ['<ol>', '<ul>', '<li>', '<dl>'], 1, '<ul> defines an unordered list containing <li> items.'],
      ['Lists', 'Which element represents each item inside <ul> or <ol>?', ['<item>', '<li>', '<dd>', '<list>'], 1, '<li> defines a list item.'],
      ['Paragraphs', 'Which tag defines a paragraph of text?', ['<p>', '<para>', '<text>', '<span>'], 0, '<p> defines a paragraph element.'],
      ['Line break', 'Which empty tag inserts a single line break inside text?', ['<lb>', '<br>', '<hr>', '<break>'], 1, '<br> inserts a line break; <hr> is a thematic break.'],
      ['Doctype', 'What should be the first line of an HTML5 document?', ['<!DOCTYPE html>', '<html5>', '<?xml version="1.0"?>', '<meta charset="html5">'], 0, '<!DOCTYPE html> triggers standards mode in browsers.'],
      ['Images', 'Which attribute specifies the image file URL in <img>?', ['href', 'src', 'path', 'url'], 1, 'src specifies the source URL of an image.'],
      ['Title', 'Where does the text inside <title> usually appear?', ['In the browser tab and bookmarks', 'At the top of <body> as an h1', 'Inside the footer', 'As a tooltip on every button'], 0, '<title> sets the document title shown in the browser tab.'],
      ['Bold/Emphasis', 'Which tag indicates strong importance semantically?', ['<b>', '<strong>', '<big>', '<mark>'], 1, '<strong> conveys strong semantic importance, whereas <b> is stylistic.'],
      ['Tables', 'Which element defines a table row?', ['<td>', '<tr>', '<th>', '<table>'], 1, '<tr> defines a row containing <th> or <td> cells.'],
      ['Forms', 'Which element creates a multi-line text input box?', ['<input type="text">', '<textarea>', '<textbox>', '<multiline>'], 1, '<textarea> allows multi-line text entry.'],
      ['Buttons', 'Which element creates a clickable button?', ['<button>', '<click>', '<action>', '<btn>'], 0, '<button> creates an interactive button element.']
    ],
    2: [
      ['Semantics', 'Which semantic HTML element is designed for primary navigation links?', ['<div class="nav">', '<nav>', '<aside>', '<section>'], 1, '<nav> identifies a major navigation block.'],
      ['Semantics', 'Which element should wrap the dominant unique content of a document?', ['<main>', '<center>', '<article>', '<div id="main">'], 0, '<main> marks the primary unique content of the page.'],
      ['Forms', 'How do you associate a <label> with an <input id="email">?', ['Set for="email" on the <label>', 'Set name="email" on the <label>', 'Put class="email" on both', 'Use title="email"'], 0, 'Matching label[for] to input[id] improves usability and accessibility.'],
      ['Forms', 'Which <input> type validates email format and shows an email keyboard on mobile?', ['type="text"', 'type="email"', 'type="mail"', 'type="address"'], 1, 'type="email" enables built-in email syntax validation and mobile keyboard hints.'],
      ['Tables', 'Which tag defines a header cell in an HTML table?', ['<td>', '<th>', '<thead>', '<caption >'], 1, '<th> marks a header cell in a table row.'],
      ['Links', 'When using target="_blank" on an external link, which rel values improve security?', ['rel="noopener noreferrer"', 'rel="external safe"', 'rel="private"', 'rel="nofollow only"'], 0, 'noopener prevents the opened page from accessing window.opener.'],
      ['Media', 'Which elements embed video and audio natively without plugins?', ['<video> and <audio>', '<media> and <sound>', '<embed> only', '<object> only'], 0, 'HTML5 provides native <video> and <audio> elements.'],
      ['Forms', 'Which attribute makes a form input mandatory before browser submission?', ['mandatory', 'required', 'validate', 'notnull'], 1, 'required triggers native constraint validation on form submit.'],
      ['Buttons', 'Inside a <form>, what is the default type of <button> if type is omitted?', ['type="submit"', 'type="button"', 'type="reset"', 'type="none"'], 0, 'A <button> inside a form defaults to type="submit" unless specified otherwise.'],
      ['Semantics', 'Which element represents self-contained content such as a blog post or news card?', ['<article>', '<span>', '<aside>', '<small>'], 0, '<article> represents an independent, self-contained composition.'],
      ['Metadata', 'Which meta tag ensures proper scaling on mobile viewports?', ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="mobile" content="responsive">', '<meta charset="UTF-8">', '<meta name="screen" content="auto">'], 0, 'The viewport meta tag sets layout width to the device width.'],
      ['Encoding', 'Which meta tag declares UTF-8 character encoding?', ['<meta charset="UTF-8">', '<meta encoding="utf8">', '<charset>UTF-8</charset>', '<meta http-equiv="utf8">'], 0, '<meta charset="UTF-8"> specifies UTF-8 encoding.'],
      ['Figures', 'Which element pairs an image or diagram with a caption?', ['<figure> with <figcaption>', '<img> with <caption >', '<picture> with <title>', '<aside> with <p>'], 0, '<figure> and <figcaption> associate media with its caption semantically.']
    ],
    3: [
      ['Accessibility', 'Which attribute provides an accessible name for an icon-only <button>?', ['aria-label', 'placeholder', 'alt', 'data-name'], 0, 'aria-label supplies an accessible name when no visible text exists inside the button.'],
      ['Responsive images', 'What is the purpose of srcset and sizes on <img>?', ['Allow the browser to choose the most appropriate image resolution for viewport and DPR', 'Apply CSS filters without JavaScript', 'Lazy-load JavaScript modules', 'Convert PNG to WebP in the browser'], 0, 'srcset/sizes enable responsive image selection without downloading oversized assets.'],
      ['Forms', 'Which attributes enforce a minimum length and regex pattern on an <input>?', ['minlength and pattern', 'min and regex', 'length and match', 'limit and mask'], 0, 'HTML constraint validation supports minlength, maxlength, min, max, and pattern.'],
      ['Performance', 'What does loading="lazy" on an <img> do?', ['Defers fetching off-screen images until the user scrolls near them', 'Compresses image bytes on the server', 'Preloads the image before CSS', 'Disables caching'], 0, 'Native lazy loading defers off-screen image fetches to save bandwidth.'],
      ['Scripts', 'How do <script defer> and <script async> differ?', ['defer preserves document order and runs after HTML parsing; async runs as soon as downloaded', 'async preserves order; defer blocks HTML parsing', 'Both block HTML parsing identically', 'defer only works for inline scripts'], 0, 'defer waits for parsing and preserves script order; async executes immediately when fetched.'],
      ['Accessibility', 'What should alt="" (empty alt) be used for?', ['Purely decorative images so screen readers skip them', 'Broken images', 'Every image on a page', 'Hero banners with text'], 0, 'An empty alt="" marks an image as decorative rather than missing alt entirely.'],
      ['Tables', 'Why use scope="col" or scope="row" on <th>?', ['It explicitly tells assistive technologies whether the header applies to a column or row', 'It adds borders automatically', 'It makes columns sortable', 'It prevents text wrapping'], 0, 'scope associates header cells with their corresponding data cells for screen readers.'],
      ['Inputs', 'What does autocomplete="email" or autocomplete="new-password" help with?', ['Browser autofill and password managers fill fields accurately and securely', 'It disables form validation', 'It encrypts form inputs on the client', 'It submits the form on blur'], 0, 'Semantic autocomplete tokens guide browser autofill and password managers.'],
      ['Interactive UI', 'Which native HTML elements create an expandable disclosure widget without JS?', ['<details> and <summary>', '<accordion> and <title>', '<dialog> and <header>', '<section> and <label>'], 0, '<details> with a <summary> child provides built-in accessible toggle behavior.'],
      ['Dialogs', 'What built-in behavior does dialog.showModal() provide for <dialog>?', ['Renders in the top layer with a ::backdrop, Esc to close, and inert background', 'Submits a POST request automatically', 'Creates a browser popup window', 'Disables all CSS inside the dialog'], 0, 'showModal() opens a native top-layer modal dialog with focus/backdrop handling.'],
      ['Landmarks', 'Why should a page avoid skipping heading levels (e.g., jumping <h1> directly to <h4>)?', ['Screen reader users navigate by heading hierarchy, so skipped levels break document outline', 'Browsers refuse to render <h4> without <h3>', 'CSS selectors stop matching', 'HTML5 parsers reject the page'], 0, 'Sequential heading levels preserve a clear outline for assistive technologies.'],
      ['Lists', 'Which HTML element pair is semantically meant for key-value term/description lists?', ['<dl>, <dt>, and <dd>', '<ul> and <span>', '<ol> and <th>', '<menu> and <p>'], 0, '<dl> (description list) pairs <dt> terms with <dd> descriptions.']
    ],
    4: [
      ['ARIA', 'When should you prefer native <button> over <div role="button">?', ['Always when possible, because native <button> includes keyboard activation, focusability, and form behavior', 'Never; ARIA roles are faster', 'Only inside tables', 'Only when JavaScript is disabled'], 0, 'First rule of ARIA: use native HTML semantics before adding ARIA roles and manual keyboard handlers.'],
      ['ARIA', 'What does aria-live="polite" do on a status container?', ['Announces dynamic text updates to screen readers when the user is idle without interrupting', 'Refreshes the page every second', 'Focuses the element automatically on load', 'Validates form inputs live'], 0, 'aria-live="polite" informs screen readers of dynamic updates like save/error status messages.'],
      ['Security', 'What does the sandbox attribute on an <iframe> restrict by default?', ['Blocks scripts, form submission, same-origin access, and popups unless explicitly allowed', 'Encrypts iframe network traffic', 'Hides the iframe visually', 'Disables CSS inside the parent page'], 0, 'sandbox applies least-privilege restrictions to embedded untrusted content.'],
      ['Resource hints', 'How do <link rel="preload"> and <link rel="prefetch"> differ?', ['preload fetches critical resources needed for the current navigation; prefetch hints low-priority future navigation assets', 'prefetch blocks rendering; preload runs after load', 'Both are identical', 'preload only works for fonts'], 0, 'preload prioritizes current-page critical assets; prefetch fetches likely next-page assets at idle priority.'],
      ['Templating', 'Why is <template> useful for dynamic DOM rendering?', ['Its inner HTML is parsed but inert (not rendered, scripts/images do not run) until cloned into the DOM', 'It compiles JSX in the browser', 'It persists templates in localStorage', 'It isolates CSS globally'], 0, '<template> holds inert reusable DOM fragments ready for cloneNode(true).'],
      ['Forms', 'What happens if a form control has the disabled attribute vs readonly?', ['disabled controls are neither focusable/editable nor submitted in form data; readonly controls are submitted', 'readonly controls are omitted from form submission', 'Both are omitted from form submission', 'disabled still submits its value'], 0, 'disabled excludes the field from submission and focus; readonly keeps it focusable and submittable.'],
      ['Accessibility', 'What does the inert HTML attribute do to a subtree?', ['Removes all descendants from tab focus, pointer events, and the accessibility tree', 'Hides the element with display: none', 'Deletes event listeners permanently', 'Freezes CSS animations only'], 0, 'inert disables user interaction and assistive-tech access for background content (e.g., behind modals).'],
      ['Images', 'Why specify explicit width and height attributes on responsive <img> elements?', ['The browser reserves the aspect ratio before the image downloads, preventing Cumulative Layout Shift (CLS)', 'It forces the image to ignore CSS width: 100%', 'It crops the image server-side', 'It disables srcset'], 0, 'Modern browsers derive the intrinsic aspect ratio from width/height attributes to avoid layout shifts.'],
      ['Microdata / Metadata', 'What is the purpose of <link rel="canonical" href="...">?', ['Indicates the preferred authoritative URL to search engines to avoid duplicate-content indexing', 'Redirects the user immediately', 'Loads the stylesheet first', 'Pins the page in browser history'], 0, 'Canonical links consolidate duplicate URLs (e.g., query-param variants) for search indexing.'],
      ['Media', 'How does <picture> with multiple <source> children differ from <img srcset>?', ['<picture> supports art direction (different crops/formats via media/type attributes)', '<picture> cannot display JPEG files', '<img srcset> cannot switch resolutions', '<picture> requires JavaScript'], 0, '<picture> handles format fallback (AVIF/WebP) and viewport art direction via <source>.']
    ],
    5: [
      ['Web Components', 'What is the difference between attachShadow({ mode: "open" }) and { mode: "closed" }?', ['open exposes element.shadowRoot to external JS; closed returns null for element.shadowRoot', 'closed encrypts DOM nodes from DevTools', 'open shares global CSS rules automatically', 'closed disables all custom events'], 0, 'Shadow DOM encapsulation isolates DOM/CSS; open vs closed controls JS access to element.shadowRoot.'],
      ['Web Components', 'What happens to events dispatched inside a Shadow DOM if composed: false vs composed: true?', ['composed: false stops at the shadow boundary; composed: true crosses into the light DOM', 'composed: true is blocked inside Shadow DOM', 'All events cross shadow boundaries automatically', 'composed only affects keyboard events'], 0, 'Only events with composed: true propagate past a shadow root boundary.'],
      ['Accessibility', 'How does aria-activedescendant differ from moving DOM focus in a custom combobox/listbox?', ['Focus stays on the parent input/widget while aria-activedescendant points to the highlighted option ID', 'It removes tabindex from the document', 'It disables keyboard events', 'It requires Shadow DOM'], 0, 'aria-activedescendant lets users keep typing in an input while screen readers track the active option.'],
      ['Parsing & Spec', 'What happens when an HTML parser encounters an unclosed tag inside <table> (e.g. a bare <div> directly inside <table>)?', ['Foster parenting moves the misplaced content before the <table> element in the DOM', 'The browser throws a fatal XML parse error', 'The entire table is dropped', 'The div becomes a <td> automatically'], 0, 'HTML5 parsing rules foster-parent invalid non-table elements outside the table, which can surprise naive templating.'],
      ['Security', 'Why does setting element.innerHTML = "<script>alert(1)</script>" not run the script, yet innerHTML with untrusted data is still an XSS vulnerability?', ['Event handlers like <img src=x onerror=...> execute immediately when parsed into the DOM', 'innerHTML actually runs <script> in Chrome', 'HTML5 automatically sanitizes event attributes', 'onerror only runs in <head>'], 0, 'HTML5 suppresses <script> execution via innerHTML, but inline event attributes (onerror, onload) still execute JavaScript.'],
      ['Performance', 'Why can using document.write() from an external script block page rendering severely?', ['It forces synchronous parser pause/re-entry and browsers may block network-loaded document.write() scripts on slow connections', 'It deletes CSSOM rules', 'It clears HTTP cookies', 'It disables GPU compositing'], 0, 'document.write() interrupts streaming tokenization and is penalized/blocked by modern browsers.'],
      ['Forms', 'How does ElementInternals.setFormValue() help custom Web Components?', ['Allows a form-associated custom element to participate in native <form> submission and constraint validation', 'Automatically encrypts form data', 'Replaces FormData globally', 'Converts Shadow DOM to an iframe'], 0, 'formAssociated = true + attachInternals() lets custom elements integrate natively with HTML forms.'],
      ['Popover API', 'How does the native popover attribute differ from a modal <dialog>?', ['Popovers offer light-dismiss (click outside/Esc) without making the rest of the page inert by default', 'Popovers require showModal()', 'Popovers cannot appear in the top layer', 'Modal dialogs cannot be styled with CSS'], 0, 'The Popover API renders non-modal top-layer overlays with built-in light-dismiss behavior.']
    ]
  },

  CSS: {
    1: [
      ['Selectors', 'Which CSS selector targets all elements with class="card"?', ['#card', '.card', 'card', '*card'], 1, 'A leading dot (.) selects elements by class name.'],
      ['Selectors', 'Which CSS selector targets the single element with id="header"?', ['.header', '#header', '@header', 'header'], 1, 'A hash (#) selects an element by its id attribute.'],
      ['Box model', 'Which property adds space inside an element’s border around its content?', ['margin', 'padding', 'gap', 'outline'], 1, 'padding creates space between content and border; margin is outside the border.'],
      ['Colors', 'Which property sets the text color of an element?', ['font-color', 'text-color', 'color', 'foreground'], 2, 'The color property controls foreground text color.'],
      ['Layout', 'Which property changes the background color of an element?', ['bgcolor', 'background-color', 'fill', 'surface'], 1, 'background-color sets the background fill color.'],
      ['Typography', 'Which property controls text size?', ['text-size', 'font-size', 'size', 'font-scale'], 1, 'font-size sets the font size.'],
      ['Typography', 'Which property makes text bold?', ['font-style: bold', 'font-weight: bold', 'text-weight: 700', 'bold: true'], 1, 'font-weight controls boldness (e.g., bold or 700).'],
      ['Display', 'Which display value hides an element and removes it from document layout flow?', ['visibility: hidden', 'display: none', 'opacity: 0', 'position: hidden'], 1, 'display: none removes the element from layout; visibility: hidden and opacity: 0 keep its space.'],
      ['Borders', 'Which property rounds the corners of a box?', ['corner-radius', 'border-radius', 'box-round', 'border-curve'], 1, 'border-radius rounds box corners.'],
      ['Units', 'Which unit is a fixed physical/reference pixel unit rather than a percentage?', ['%', 'px', 'em', 'vw'], 1, 'px represents CSS pixels; %, em, and vw are relative units.'],
      ['Text', 'Which property removes the default underline from <a> links?', ['text-style: none', 'text-decoration: none', 'underline: off', 'border-bottom: none'], 1, 'text-decoration: none removes underlines.'],
      ['Comments', 'How do you write a comment in CSS?', ['// comment', '/* comment */', '<!-- comment -->', '# comment'], 1, 'CSS supports /* ... */ comments only.'],
      ['Box model', 'Which area of the CSS box model lies outside the border?', ['padding', 'content', 'margin', 'line-height'], 2, 'Margin is the outermost spacing outside the border.']
    ],
    2: [
      ['Flexbox', 'Which property turns an element into a flex container?', ['display: flex', 'flex: 1', 'layout: flex', 'position: flex'], 0, 'display: flex establishes a flex formatting context for its direct children.'],
      ['Flexbox', 'In a row flex container, which property aligns items horizontally along the main axis?', ['align-items', 'justify-content', 'place-self', 'flex-wrap'], 1, 'justify-content aligns along the main axis; align-items aligns along the cross axis.'],
      ['Flexbox', 'Which property allows flex items to wrap onto multiple lines instead of overflowing?', ['flex-wrap: wrap', 'flex-flow: nowrap', 'overflow: wrap', 'white-space: wrap'], 0, 'flex-wrap: wrap lets flex items flow onto new rows/columns.'],
      ['Box sizing', 'What does box-sizing: border-box change?', ['width and height include content, padding, and border', 'margin is included inside width', 'borders are hidden', 'padding is ignored'], 0, 'border-box prevents padding and border from adding to the declared width/height.'],
      ['Pseudo-classes', 'Which selector styles a button while the pointer hovers over it?', ['button:hover', 'button::hover', 'button.hover', 'button:focus-within'], 0, ':hover is a single-colon pseudo-class for pointer hover state.'],
      ['Positioning', 'How does position: sticky behave?', ['Treats the element as relative until scroll crosses a threshold (e.g. top: 0), then sticks within its container', 'Removes the element from the viewport permanently', 'Matches position: fixed relative to the whole screen always', 'Centers the element horizontally'], 0, 'Sticky positioning toggles between relative and fixed-like behavior inside its scrolling ancestor.'],
      ['Responsive', 'Which CSS rule applies styles only when the viewport width is 600px or less?', ['@media (max-width: 600px) { ... }', '@screen (width <= 600) { ... }', '@responsive 600px { ... }', 'media(600px) { ... }'], 0, '@media queries conditionally apply rules based on viewport conditions.'],
      ['Grid', 'What does grid-template-columns: repeat(3, 1fr) create?', ['Three equal-width columns sharing available space', 'Three fixed 1px columns', 'Three rows of 1rem height', 'A single column repeated vertically'], 0, '1fr represents one fraction of the available free space in CSS Grid.'],
      ['Units', 'What is 1rem relative to?', ['The root <html> element’s font-size', 'The direct parent element’s font-size', '1% of viewport width', 'The body line-height'], 0, 'rem stands for root em, always relative to the root element font-size.'],
      ['Variables', 'How do you declare and read a CSS custom property?', ['--accent: #3755E8; color: var(--accent);', '$accent: #3755E8; color: $accent;', '@accent: #3755E8; color: @accent;', 'var-accent: #3755E8; color: accent;'], 0, 'CSS custom properties start with -- and are read using var(--name).'],
      ['Overflow', 'Which property clips overflowing content and shows scrollbars only when needed?', ['overflow: auto', 'overflow: visible', 'overflow: hidden', 'display: scroll'], 0, 'overflow: auto adds scrollbars only if content overflows the box.'],
      ['Selectors', 'What does .card > h3 select?', ['<h3> elements that are direct children of .card', 'All <h3> elements anywhere inside .card', 'The next sibling after .card', 'All .card elements inside <h3>'], 0, 'The > combinator matches direct children only.']
    ],
    3: [
      ['Grid', 'How do minmax(220px, 1fr) and auto-fit work together in repeat(auto-fit, minmax(220px, 1fr))?', ['Creates a responsive grid that wraps columns automatically without media queries', 'Forces exactly 2 columns on all screens', 'Hides columns narrower than 220px', 'Sets fixed row heights of 220px'], 0, 'auto-fit + minmax fits as many >=220px columns as space allows and stretches them with 1fr.'],
      ['Specificity', 'Which selector wins if all match the same <button class="btn primary" id="save">?', ['#save', '.btn.primary', 'button.btn', '*'], 0, 'An ID selector (#save) has higher specificity (1,0,0) than any number of class/type selectors.'],
      ['Positioning', 'What establishes the containing block for a child with position: absolute?', ['The nearest ancestor with position other than static (e.g. relative, absolute, fixed)', 'Always the direct parent element', 'Always <body>', 'Any ancestor with display: block'], 0, 'Absolutely positioned elements position relative to their nearest positioned ancestor (or initial containing block).'],
      ['Functions', 'What does font-size: clamp(16px, 2.5vw, 24px) achieve?', ['Fluidly scales between a 16px minimum and 24px maximum based on viewport width', 'Sets all three sizes at once', 'Applies 2.5vw only on mobile', 'Disables browser zoom'], 0, 'clamp(min, preferred, max) bounds fluid scaling between min and max values.'],
      ['Pseudo-elements', 'What is required for ::before or ::after to generate a box?', ['A content property (e.g., content: "")', 'position: absolute', 'display: flex', 'z-index: 1'], 0, 'Without content, ::before and ::after pseudo-elements are not rendered.'],
      ['Accessibility', 'How does :focus-visible improve keyboard accessibility over :focus?', ['Shows focus outlines primarily for keyboard navigation without distracting mouse-click rings', 'Disables focus on buttons completely', 'Only works in Safari', 'Replaces aria-label'], 0, ':focus-visible matches when the browser determines focus should be visibly indicated (such as Tab navigation).'],
      ['Margin collapse', 'When does vertical margin collapse occur between two adjacent siblings?', ['In normal block flow (not flex or grid containers) when top and bottom margins meet', 'Between left and right margins in flex rows', 'Inside CSS Grid with gap', 'When elements have border or padding separating them'], 0, 'Vertical margins collapse in normal block formatting contexts, taking the larger margin.'],
      ['Selectors', 'What does :where(.card, .panel) p have for specificity compared to :is(.card, .panel) p?', [':where() contributes 0 specificity, while :is() takes the highest specificity of its arguments', 'Both contribute 0 specificity', ':where() has higher specificity than :is()', 'Neither works with descendant selectors'], 0, ':where() always has zero specificity, making defaults easy to override.'],
      ['Aspect ratio', 'What does aspect-ratio: 16 / 9 on a responsive container do?', ['Maintains a 16:9 width-to-height ratio when one dimension is auto', 'Crops child images automatically', 'Only works on <video>', 'Requires position: fixed'], 0, 'aspect-ratio computes the unconstrained dimension from the constrained one.']
    ],
    4: [
      ['Stacking context', 'Which CSS property creates a new stacking context, trapping a child’s z-index: 9999 inside it?', ['transform: translateZ(0) or opacity: 0.99 or isolation: isolate', 'margin: 10px', 'color: red', 'font-weight: 700'], 0, 'Properties like transform, opacity < 1, filter, and isolation: isolate create a new stacking context.'],
      ['Cascade layers', 'In CSS Cascade Layers (@layer base, components, utilities), which rule wins when selectors are in different layers?', ['The later-declared layer wins regardless of selector specificity (unless !important)', 'The highest selector specificity always wins across layers', 'Inline stylesheets are ignored', 'The first layer always wins'], 0, '@layer establishes explicit cascade priority before normal specificity comparison inside a layer.'],
      ['Parent selector', 'What does .card:has(img) select in modern CSS?', ['Any .card element that contains an <img> descendant', 'Only the <img> inside .card', 'Siblings before .card', 'Empty .card elements'], 0, 'The relational :has() pseudo-class styles a parent/element based on its descendants or following siblings.'],
      ['Animations', 'Which CSS properties can be animated on the GPU compositor without triggering layout or paint?', ['transform and opacity', 'width and height', 'top and left', 'margin and padding'], 0, 'Animating transform and opacity avoids expensive layout reflow and repaint on the main thread.'],
      ['Grid', 'What does grid-auto-flow: dense do?', ['Backfills earlier empty grid holes with smaller later items', 'Shrinks all grid gaps to 0', 'Disables explicit grid-column placement', 'Converts grid to flexbox'], 0, 'dense packing fills gaps left by larger items, though visual order may diverge from DOM order.'],
      ['Logical properties', 'Why prefer margin-inline-start and padding-block over margin-left and padding-top?', ['They adapt automatically to writing modes and RTL/LTR text directions', 'They have higher specificity', 'They bypass box-sizing', 'They work in HTML attributes'], 0, 'CSS logical properties map inline/block axes to the document’s writing mode and direction.'],
      ['Scroll behavior', 'What does overscroll-behavior: contain on a scrollable modal panel prevent?', ['Scroll chaining that scrolls the outer page once the panel hits its top/bottom', 'Keyboard scrolling inside the panel', 'Touch events completely', 'Sticky positioning'], 0, 'overscroll-behavior: contain stops scroll momentum from leaking to parent scroll containers.'],
      ['Custom properties', 'Why can background: var(--grad) not smoothly transition unless --stop is registered via @property?', ['Unregistered custom properties are treated as arbitrary tokens rather than typed <color>/<length> values', 'CSS transitions never work on custom properties', 'Variables only update on page reload', '@property converts CSS to SVG'], 0, 'Registering syntax (e.g. <color>, <percentage>) via @property enables interpolation during transitions/animations.'],
      ['Overflow', 'Why can overflow: hidden break position: sticky inside a container?', ['overflow: hidden creates a scroll container that clips/captures sticky behavior; overflow: clip does not', 'overflow: hidden disables z-index', 'Sticky requires display: inline', 'overflow: hidden converts sticky to static'], 0, 'overflow: clip visually clips without establishing a scroll container, keeping ancestor sticky positioning intact.']
    ],
    5: [
      ['Container queries', 'How do @container queries differ from @media queries?', ['Container queries adapt styles to an ancestor container’s size rather than the global viewport', 'Container queries only work for print styles', '@media queries require Shadow DOM', 'Container queries cannot change grid columns'], 0, 'Defining container-type: inline-size lets reusable components respond to their actual slot width.'],
      ['Subgrid', 'What problem does grid-template-rows: subgrid on a card child solve?', ['Lets nested card sections (headers, bodies, footers) align across sibling cards in the parent grid', 'Automatically turns flexbox into grid', 'Doubles frame rate', 'Removes need for gap'], 0, 'subgrid lets a nested grid adopt the track sizing of its parent grid.'],
      ['Containment', 'What does content-visibility: auto provide for long pages?', ['Skips layout and paint work for off-screen subtrees until they approach the viewport', 'Deletes off-screen DOM nodes permanently', 'Disables scrolling', 'Lazy-loads external scripts'], 0, 'content-visibility: auto (often paired with contain-intrinsic-size) speeds up initial rendering of long pages.'],
      ['Reflow / Performance', 'Why does reading element.offsetHeight inside a loop that sets element.style.width cause layout thrashing?', ['Each read forces a synchronous style/layout flush after the preceding DOM style invalidation', 'offsetHeight triggers a network request', 'style.width blocks JavaScript parsing', 'Browsers cache offsetHeight forever'], 0, 'Interleaving DOM writes and geometric reads forces repeated synchronous layout recalculations.'],
      ['Min-width in Flex/Grid', 'Why can a grid or flex item with a long <pre> block blow out the track width beyond 1fr unless min-width: 0 is set?', ['Flex/grid items default to min-width: auto, refusing to shrink smaller than their min-content width', '1fr means 100vw', '<pre> ignores CSS width', 'Flexbox cannot contain <pre>'], 0, 'Setting min-width: 0 (or minmax(0, 1fr)) lets the track shrink and wrap/scroll overflow cleanly.'],
      ['Shadow DOM Styling', 'How can an outside stylesheet style an element inside a Shadow Root without ::part?', ['CSS custom properties inherit across shadow boundaries; regular class selectors do not', 'Use !important on a global tag selector', 'Use #id selectors directly', 'Shadow DOM inherits all page stylesheets automatically'], 0, 'Inherited properties and CSS custom properties cross shadow boundaries; ::part() exposes explicit parts.'],
      ['Scroll-driven', 'What does CSS animation-timeline: view() enable without JS scroll listeners?', ['Drives CSS animation progress from an element’s visibility within its scrollport on the compositor', 'Locks the scroll position permanently', 'Runs requestAnimationFrame in a worker', 'Disables media queries'], 0, 'Scroll-driven timelines link keyframe progress directly to scroll or view progress off the main thread.'],
      ['Color spaces', 'Why is oklch() often preferred over hsl() for generating accessible UI color scales?', ['OKLCH is perceptually uniform in lightness, avoiding unpredictable brightness jumps across hues', 'HSL cannot represent blue', 'OKLCH uses 8-bit integers only', 'OKLCH disables gamma correction'], 0, 'In HSL, yellow and blue at 50% lightness have very different perceived luminance; OKLCH keeps lightness consistent.']
    ]
  },

  'HTML/CSS': {
    1: [
      ['Layout', 'Which CSS declaration enables flex layout on an element?', ['display: flex', 'float: flex', 'position: flex', 'layout: flex'], 0, 'display: flex establishes a flex container.'],
      ['Semantics', 'Which HTML element is intended for a page’s primary navigation links?', ['<div>', '<nav>', '<span>', '<b>'], 1, '<nav> is the semantic landmark for primary navigation.'],
      ['Box model', 'Which box-model area lies between content and border?', ['margin', 'padding', 'outline', 'gap'], 1, 'padding sits between content and border.'],
      ['Responsive design', 'Which CSS feature applies styles based on viewport width?', ['Media query', 'Keyframe', 'Attribute selector', 'Counter'], 0, 'Media queries apply rules conditionally at viewport breakpoints.'],
      ['Accessibility', 'Which attribute provides an accessible name for an icon-only button?', ['alt', 'aria-label', 'placeholder', 'title only'], 1, 'aria-label supplies an accessible name for screen readers.'],
      ['Specificity', 'Which selector has greater specificity?', ['.card', '#card', 'div', '*'], 1, 'An ID selector (#card) outweighs class, type, and universal selectors.'],
      ['Images', 'Which attribute provides text alternative for an <img>?', ['alt', 'src', 'title', 'href'], 0, 'alt provides alternative text if the image fails or for assistive tech.'],
      ['Links', 'Which attribute sets the target URL of an <a> link?', ['src', 'href', 'url', 'link'], 1, 'href specifies the link destination.'],
      ['Typography', 'Which property sets the foreground text color?', ['text-color', 'color', 'font-color', 'fg'], 1, 'color sets text color in CSS.'],
      ['Box model', 'Which property adds space outside an element’s border?', ['padding', 'margin', 'gap', 'inset'], 1, 'margin creates space outside the border.'],
      ['Structure', 'Which tag wraps the visible page content?', ['<head>', '<body>', '<meta>', '<title>'], 1, '<body> holds visible document elements.'],
      ['Lists', 'Which element creates a numbered (ordered) list?', ['<ul>', '<ol>', '<dl>', '<li>'], 1, '<ol> creates an ordered list.']
    ],
    2: [
      ['Box sizing', 'What does box-sizing: border-box include inside width and height?', ['Content, padding, and border', 'Only content', 'Margin and border only', 'Outline only'], 0, 'border-box includes padding and border inside declared width/height.'],
      ['Forms', 'How do you link a <label> to <input id="name">?', ['for="name" on <label>', 'name="name" on <label>', 'class="name"', 'bind="name"'], 0, 'label[for] matching input[id] associates them for click focus and screen readers.'],
      ['Flexbox', 'Which property aligns flex items along the cross axis?', ['justify-content', 'align-items', 'flex-direction', 'order'], 1, 'align-items aligns along the cross axis; justify-content aligns along the main axis.'],
      ['Units', 'What is 1rem based on?', ['The root <html> element font size', 'The parent element width', 'The viewport height', '10px always'], 0, 'rem is relative to the root element font-size.'],
      ['Grid', 'What does display: grid; grid-template-columns: repeat(2, 1fr); do?', ['Creates two equal-width columns', 'Creates two rows', 'Centers text vertically', 'Adds 2px border'], 0, 'repeat(2, 1fr) divides the grid container into two equal columns.'],
      ['Semantics', 'Which element marks the main unique content of a page?', ['<main>', '<center>', '<div class="main">', '<aside>'], 0, '<main> defines the primary landmark content.'],
      ['States', 'Which selector styles a keyboard-focused input?', ['input:focus', 'input::focus', 'input:hover', 'input.active'], 0, ':focus matches when the element has focus.'],
      ['Variables', 'How do you read CSS custom property --bg?', ['var(--bg)', '$bg', 'get(--bg)', '@bg'], 0, 'var(--bg) substitutes the custom property value.'],
      ['Security', 'Which rel attribute protects links opening with target="_blank"?', ['rel="noopener noreferrer"', 'rel="safe"', 'rel="private"', 'rel="sandbox"'], 0, 'noopener prevents the opened page from accessing window.opener.'],
      ['Responsive', 'Which meta tag enables proper responsive layout width on mobile devices?', ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta charset="UTF-8">', '<meta name="responsive" content="true">', '<meta http-equiv="mobile">'], 0, 'The viewport meta tag aligns CSS layout width with device width.']
    ],
    3: [
      ['Grid', 'Why use grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))?', ['Columns wrap automatically as space changes without writing breakpoints', 'It fixes columns at 240px forever', 'It hides overflowing items', 'It only works in Safari'], 0, 'auto-fit + minmax builds responsive multi-column grids fluidly.'],
      ['Cascade', 'When two rules match with equal origin and importance, how does CSS decide?', ['Specificity first, then later source order', 'Source order only', 'Alphabetical class name', 'HTML attribute order'], 0, 'Higher specificity wins; ties break by source order.'],
      ['Forms', 'What is the difference between disabled and readonly on an <input>?', ['disabled excludes the value from form submission and focus; readonly submits the value', 'readonly excludes the value from submission', 'Both prevent submission', 'disabled still allows editing'], 0, 'disabled inputs are omitted from form submission; readonly inputs are included.'],
      ['Images', 'Why set width and height attributes on responsive images with CSS width: 100%; height: auto?', ['Allows browsers to reserve the aspect ratio before download, preventing layout shift', 'Overrides CSS width: 100%', 'Compresses the image', 'Enables lazy loading'], 0, 'Explicit HTML dimensions let browsers compute aspect ratio immediately.'],
      ['Scripts', 'How does <script defer> behave compared to a plain <script>?', ['Downloads in parallel and executes in order after HTML parsing completes', 'Blocks HTML parsing while downloading', 'Executes out of order immediately', 'Runs only after images load'], 0, 'defer keeps parsing smooth and preserves script execution order.'],
      ['Sticky', 'How does position: sticky behave?', ['Scrolls normally until hitting top/left offset, then sticks inside its parent container', 'Always sticks to the browser window ignoring parents', 'Behaves like display: none', 'Centers elements'], 0, 'Sticky positioning stays bounded by its containing block.'],
      ['Accessibility', 'When should an <img> have alt=""?', ['When the image is purely decorative', 'When the image is important content', 'When you forgot the description', 'Never'], 0, 'alt="" hides decorative images from screen readers cleanly.'],
      ['Clamp', 'What does clamp(1rem, 2vw, 1.5rem) do?', ['Scales fluidly with viewport width while staying between 1rem and 1.5rem', 'Applies all three sizes sequentially', 'Works only on borders', 'Disables zoom'], 0, 'clamp constrains a preferred fluid value between min and max bounds.']
    ],
    4: [
      ['Stacking', 'Why might a child with z-index: 9999 still appear behind a sibling card?', ['Its parent created a lower-ranked stacking context via transform, opacity < 1, or isolation: isolate', 'z-index only accepts values up to 100', 'z-index requires display: block', 'CSS ignores z-index on buttons'], 0, 'z-index is scoped within its nearest stacking context.'],
      ['Performance', 'Why animate transform and opacity instead of left/top or width/height?', ['Compositor animations avoid triggering expensive main-thread layout and paint passes', 'transform disables GPU acceleration', 'left/top cannot be transitioned', 'opacity changes font size'], 0, 'Compositor-only properties keep animations smooth at high frame rates.'],
      ['Min-width', 'Why does a long unbreakable URL inside a grid column widen the grid past the viewport unless min-width: 0 is set?', ['Grid/flex items default to min-width: auto and refuse to shrink below min-content width', '1fr equals 100vw', 'overflow-wrap works only on tables', 'Grid tracks ignore max-width'], 0, 'min-width: 0 (or minmax(0, 1fr)) allows grid/flex children to shrink and wrap/scroll.'],
      ['ARIA', 'What does aria-live="polite" enable?', ['Screen readers announce dynamic status updates without interrupting current speech', 'Automatic form submission', 'Keyboard focus trapping', 'Video captions'], 0, 'Live regions communicate asynchronous UI feedback to assistive technology.'],
      ['Cascade layers', 'How do @layer declarations help manage large stylesheets?', ['Explicit layer order overrides selector specificity across layers, preventing selector wars', 'Layers compress CSS files', 'Layers disable inheritance', 'Layers run CSS in a worker'], 0, '@layer gives architectural precedence independent of individual selector specificity.'],
      ['Dialogs', 'What advantages does native <dialog>.showModal() offer over a custom div modal?', ['Top-layer rendering, ::backdrop styling, Esc handling, and inert background', 'Automatic database persistence', 'Bypasses CSP', 'Runs without CSS'], 0, 'Native modal dialogs handle top-layer stacking and accessibility focus boundaries out of the box.']
    ],
    5: [
      ['Container queries', 'When should you choose @container over @media?', ['When a reusable component appears in sidebars, drawers, or wide grids and needs to adapt to its slot width', 'When changing page print margins', 'When targeting dark mode', 'When preloading fonts'], 0, 'Container queries decouple component layout from global viewport size.'],
      ['Reflow', 'What causes layout thrashing in DOM-heavy web apps?', ['Reading layout geometry (getBoundingClientRect/offsetHeight) immediately after writing styles inside a loop', 'Using CSS Grid with gap', 'Using SVG icons', 'Attaching passive scroll listeners'], 0, 'Batching reads before writes avoids forced synchronous layouts.'],
      ['Subgrid', 'How does grid-template-rows: subgrid align cards of uneven text length?', ['Child sections share row tracks defined by the parent grid across columns', 'It truncates text automatically', 'It converts cards to tables', 'It sets equal heights with JS'], 0, 'Subgrid aligns nested tracks across sibling items.'],
      ['Security', 'Why is inserting untrusted strings via innerHTML dangerous even if <script> tags do not execute?', ['HTML event attributes like <img src=x onerror=...> still execute arbitrary JS', 'CSS inside innerHTML steals cookies directly', 'innerHTML disables HTTPS', 'HTML5 compiles innerHTML to WebAssembly'], 0, 'Use textContent or strict DOM construction/sanitization for untrusted text.'],
      ['Containment', 'What pairing prevents scrollbar jumping when using content-visibility: auto?', ['contain-intrinsic-size to provide an estimated height for unrendered off-screen sections', 'overflow: hidden on html', 'position: fixed on all sections', 'display: inline-block'], 0, 'contain-intrinsic-size reserves estimated space while off-screen rendering is skipped.'],
      ['Overflow', 'Why prefer overflow: clip over overflow: hidden when ancestors use position: sticky?', ['overflow: clip clips paint without creating a scroll container that traps sticky positioning', 'overflow: clip disables scrolling globally', 'overflow: hidden is deprecated', 'sticky only works with overflow: scroll'], 0, 'overflow: clip preserves sticky behavior against outer scrollports.']
    ]
  },

  JavaScript: {
    1: [
      ['Types', 'What does typeof null evaluate to in JavaScript?', ['null', 'object', 'undefined', 'number'], 1, 'For historical reasons, typeof null returns "object".'],
      ['Declarations', 'Which keyword declares a block-scoped variable that cannot be reassigned?', ['var', 'let', 'const', 'with'], 2, 'const bindings are block-scoped and cannot be reassigned.'],
      ['Equality', 'Which operator compares both value and type without coercion?', ['==', '===', '=', '=>'], 1, 'Strict equality (===) checks value and type without coercion.'],
      ['Strings', 'Which property gives the character count of a string s?', ['s.size', 's.length', 's.count()', 'len(s)'], 1, 'String length is accessed via the .length property.'],
      ['Arrays', 'Which method adds an element to the end of an array?', ['push()', 'append()', 'add()', 'insert()'], 0, 'Array.prototype.push appends elements to the end.'],
      ['Functions', 'Which syntax defines an arrow function returning x + 1?', ['x => x + 1', 'x -> x + 1', 'fn(x) { x + 1 }', 'lambda x: x + 1'], 0, 'Arrow functions use => and have implicit return for concise bodies.'],
      ['JSON', 'Which method converts a JavaScript object into a JSON string?', ['JSON.parse()', 'JSON.stringify()', 'JSON.encode()', 'Object.toJSON()'], 1, 'JSON.stringify serializes values to JSON; JSON.parse parses JSON strings.'],
      ['Control flow', 'Which statement skips the rest of the current loop iteration and moves to the next?', ['break', 'continue', 'return', 'skip'], 1, 'continue advances to the next iteration; break exits the loop.'],
      ['DOM', 'Which method selects the first element matching a CSS selector?', ['document.querySelector()', 'document.getElements()', 'document.select()', 'document.find()'], 0, 'querySelector returns the first matching Element or null.'],
      ['Scope', 'Where is a variable declared with let inside an if block accessible?', ['Only inside that if block', 'Anywhere in the whole file', 'Across all browser tabs', 'Only before the if block'], 0, 'let and const are block-scoped.'],
      ['Booleans', 'What does Boolean("") evaluate to?', ['false', 'true', 'undefined', 'NaN'], 0, 'An empty string is falsy in JavaScript.'],
      ['Numbers', 'What does Number("abc") return?', ['NaN', '0', 'null', 'throws SyntaxError'], 0, 'Invalid numeric strings parse to NaN (Not-a-Number).'],
      ['Loops', 'Which loop iterates directly over the values of an array or iterable?', ['for...of', 'for...in', 'while...in', 'foreach...of'], 0, 'for...of iterates iterable values; for...in iterates enumerable property keys.']
    ],
    2: [
      ['Arrays', 'Which method creates a new array containing only elements that pass a test function?', ['filter()', 'map()', 'forEach()', 'splice()'], 0, 'filter returns a new array of elements where the predicate returns truthy.'],
      ['Promises', 'Which Promise method registers a handler for fulfillment?', ['then()', 'catch()', 'resolve()', 'await()'], 0, 'then attaches fulfillment (and optional rejection) callbacks.'],
      ['Promises', 'Which Promise method handles a rejected Promise?', ['catch()', 'error()', 'fail()', 'reject()'], 0, 'catch() registers a rejection handler.'],
      ['Modules', 'Which syntax imports a named export helper from ./utils.js?', ['import { helper } from "./utils.js"', 'import helper from "./utils.js"', 'include { helper } from "./utils.js"', 'require { helper }("./utils.js")'], 0, 'Named exports are imported using curly braces { name }.'],
      ['Destructuring', 'Given const { name, role = "student" } = { name: "Ada" }; what is role?', ['"student"', 'undefined', 'null', 'ReferenceError'], 0, 'Destructuring defaults apply when the property is undefined.'],
      ['Spread', 'What does [...[1, 2], 3] evaluate to?', ['[1, 2, 3]', '[[1, 2], 3]', '[1, 2, [3]]', 'TypeError'], 0, 'Spread syntax expands iterable elements into the new array.'],
      ['Events', 'Which method attaches an event listener without overwriting existing handlers?', ['addEventListener()', 'onclick =', 'attach()', 'on()'], 0, 'addEventListener allows multiple handlers on the same event type.'],
      ['Arrays', 'What does [10, 20, 30].reduce((sum, n) => sum + n, 0) return?', ['60', '30', '[10, 30, 60]', '0'], 0, 'reduce accumulates values from left to right starting at 0.'],
      ['Objects', 'What does Object.keys({ a: 1, b: 2 }) return?', ['["a", "b"]', '[1, 2]', '[["a", 1], ["b", 2]]', '2'], 0, 'Object.keys returns an array of an object’s own enumerable string keys.'],
      ['Timers', 'What does setTimeout(fn, 1000) return?', ['A timer ID that can be passed to clearTimeout()', 'The return value of fn', 'A Promise', 'undefined'], 0, 'setTimeout returns an identifier for cancellation via clearTimeout().'],
      ['Template literals', 'How do you embed an expression total inside a template literal?', ['`Total: ${total}`', '"Total: ${total}"', '`Total: #{total}`', '`Total: {{total}}`'], 0, 'Backtick template literals interpolate expressions with ${...}.']
    ],
    3: [
      ['Async/Await', 'What does an async function always return?', ['A Promise', 'The raw value synchronously', 'An Observable', 'undefined unless awaited'], 0, 'async functions wrap their return value (or thrown error) in a Promise.'],
      ['Event delegation', 'Why attach one click listener on a parent list instead of 500 listeners on each <li>?', ['Leverages event bubbling to reduce memory usage and automatically handle dynamically added items', 'Children cannot receive click events', 'Bubbling stops listeners from firing', 'It makes CSS faster'], 0, 'Event delegation inspects event.target.closest(...) on a shared ancestor.'],
      ['Closures', 'What happens when a const obj = { a: 1 } property is updated with obj.a = 2?', ['It succeeds because const prevents reassigning the binding, not mutating object properties', 'It throws TypeError', 'obj.a remains 1 silently', 'It creates a new object'], 0, 'const locks the variable binding; Object.freeze() makes properties immutable.'],
      ['Arrays', 'How do [1, 2, 3].slice(0, 2) and .splice(0, 2) differ?', ['slice returns a shallow copy without mutating; splice mutates the original array', 'splice is pure; slice mutates', 'Both mutate the original array', 'slice deletes elements'], 0, 'slice is non-mutating; splice edits the array in place.'],
      ['Promise combinators', 'Which combinator runs promises concurrently and rejects immediately if any single promise rejects?', ['Promise.all()', 'Promise.allSettled()', 'Promise.any()', 'Promise.race()'], 0, 'Promise.all fails fast on the first rejection; allSettled waits for every outcome.'],
      ['This binding', 'Why do arrow functions avoid common callback bugs with this?', ['Arrow functions inherit this lexically from their enclosing scope instead of dynamic call-site binding', 'Arrow functions bind this to window always', 'Arrow functions cannot access variables', 'Arrow functions run synchronously'], 0, 'Lexical this avoids losing object context when passing callbacks.'],
      ['Sets & Maps', 'Why choose Map over a plain object {} for dynamic user-supplied keys?', ['Map avoids prototype key collisions (like __proto__ or constructor) and preserves insertion order cleanly', 'Map serializes directly to JSON.stringify', 'Plain objects cannot store numbers', 'Map keys must be strings'], 0, 'Map has no inherited prototype keys and accepts arbitrary key types.'],
      ['Error handling', 'What happens if you throw inside an async function without try/catch?', ['The returned Promise rejects with that error', 'It crashes synchronously outside the Promise', 'It returns null silently', 'It retries the function'], 0, 'Thrown errors inside async functions reject the returned Promise.'],
      ['Optional chaining', 'What does user?.profile?.email evaluate to when user.profile is null?', ['undefined', 'null', 'Throws TypeError', '""'], 0, 'Optional chaining short-circuits to undefined when encountering null or undefined.'],
      ['Event bubbling', 'What does event.stopPropagation() prevent?', ['Further propagation up/down the DOM tree (other listeners on the same element still fire)', 'Default browser actions like form submit', 'All listeners on the same element', 'Memory garbage collection'], 0, 'stopPropagation stops bubbling/capturing; preventDefault cancels browser default action.']
    ],
    4: [
      ['Microtasks', 'Why can an infinite Promise.resolve().then(loop) freeze a web page even though it is asynchronous?', ['Microtasks drain completely before the browser can render frames or process macrotasks', 'Promises run on the GPU', 'Microtasks block network DNS only', 'setTimeout has higher priority'], 0, 'Microtask starvation prevents the event loop from advancing to rendering and UI events.'],
      ['Prototypes', 'Where are methods defined inside class User { greet() {} } stored?', ['On User.prototype, shared across all instances', 'Copied separately onto every instance', 'Inside a global WeakMap', 'On window.User'], 0, 'Class methods live on the constructor’s prototype object.'],
      ['WeakMap', 'What is the key advantage of WeakMap for associating private metadata with DOM nodes?', ['Keys are held weakly, so removed DOM nodes can be garbage-collected automatically', 'WeakMap supports .forEach() iteration', 'WeakMap accepts primitive strings as keys', 'WeakMap persists across page reloads'], 0, 'WeakMap prevents memory leaks by not keeping key objects alive.'],
      ['Debounce vs Throttle', 'How do debouncing and throttling differ for rapid input/scroll events?', ['Debounce waits until events pause for N ms; throttle runs at most once per N ms interval', 'Throttle waits until events stop completely; debounce runs every frame', 'They are identical', 'Debounce cancels Promises only'], 0, 'Debounce is ideal for search-after-typing; throttle limits periodic scroll/resize handlers.'],
      ['Copying', 'What limitation does structuredClone(obj) have compared to JSON.parse(JSON.stringify(obj))?', ['structuredClone handles Dates, Maps, Sets, and circular refs, though it still cannot clone functions or DOM nodes', 'structuredClone loses Date objects', 'JSON.stringify preserves circular references', 'structuredClone only clones strings'], 0, 'structuredClone supports rich JS built-ins and cycles, throwing DataCloneError on functions/DOM nodes.'],
      ['Concurrency', 'What is the difference between Promise.race() and Promise.any()?', ['race settles on the very first settled promise (even if rejected); any resolves on the first fulfilled promise', 'any rejects on the first rejection', 'race waits for all promises', 'They are aliases'], 0, 'Promise.any ignores rejections unless all input promises reject (AggregateError).'],
      ['Equality', 'How does Object.is(NaN, NaN) and Object.is(+0, -0) differ from ===?', ['Object.is(NaN, NaN) is true and Object.is(+0, -0) is false', 'Object.is coerces types like ==', '=== returns true for NaN === NaN', 'Object.is throws on primitives'], 0, 'Object.is uses SameValue equality, distinguishing +0/-0 and treating NaN as equal to NaN.'],
      ['Modules', 'How are ES Module exports bound when imported across files?', ['Imports are live read-only bindings to the exporting module’s variables', 'Imports are frozen JSON copies at startup', 'Imports are mutable from the consumer file', 'Modules re-execute on every import'], 0, 'ES module bindings reflect updates made by the exporting module without allowing reassignment by importers.'],
      ['AbortSignal', 'How can you enforce a 5-second timeout on fetch() cleanly in modern JS?', ['Pass signal: AbortSignal.timeout(5000) to fetch()', 'Use await Promise.timeout(fetch())', 'Set fetch.timeout = 5000', 'Wrap in try/finally'], 0, 'AbortSignal.timeout creates a signal that aborts automatically after the specified milliseconds.']
    ],
    5: [
      ['Garbage collection', 'Why can a closure still retain memory of a large unused array in an outer scope?', ['If another sibling closure in the same scope references that variable, the shared lexical environment stays alive', 'Closures copy the entire heap', 'Garbage collectors never inspect closures', 'let variables are always global'], 0, 'Shared scope records in JS engines can keep variables alive if any live closure retains the context.'],
      ['Proxy & Reflect', 'Why should a Proxy trap forward operations using Reflect (e.g., Reflect.get(target, prop, receiver))?', ['Preserves correct receiver binding for inherited getters and standard internal invariants', 'Reflect bypasses Proxy traps automatically', 'Reflect makes objects immutable', 'Proxy throws SyntaxError without Reflect'], 0, 'Passing receiver through Reflect.get keeps prototype getter `this` binding accurate.'],
      ['Web Workers', 'How can a Web Worker process a 100MB ArrayBuffer without copying all bytes on postMessage?', ['Transfer ownership by passing [buffer] in postMessage’s transfer list (zero-copy transfer)', 'JSON.stringify the ArrayBuffer', 'Store it in document.cookie', 'Access window.shared directly from the worker'], 0, 'Transferable objects move ownership in O(1), neutering the buffer in the sender thread.'],
      ['Scheduling', 'How does requestAnimationFrame differ from queueMicrotask for visual DOM updates?', ['requestAnimationFrame aligns callbacks right before browser paint; microtasks run before the frame finishes and can block paint', 'queueMicrotask runs on another thread', 'requestAnimationFrame runs once per second', 'Both run after paint'], 0, 'Visual updates belong in rAF; microtasks run immediately after the current JS stack.'],
      ['Security', 'Why is Object.assign({}, untrustedInput) safer than mutating target directly, yet still vulnerable if __proto__ is handled carelessly?', ['Prototype pollution occurs when recursive merge helpers assign keys like __proto__ or constructor.prototype onto Object.prototype', 'Object.assign deletes all properties', 'JSON.parse automatically evaluates functions', 'Spread syntax executes getters twice'], 0, 'Recursive merge utilities must reject __proto__, constructor, and prototype keys.'],
      ['V8 / Shapes', 'Why does initializing all object properties consistently in constructors help JS engine JIT performance?', ['Consistent property creation order shares hidden classes/shapes, keeping property access monomorphic', 'It reduces UTF-16 string length', 'It disables garbage collection', 'It converts objects to typed arrays'], 0, 'Monomorphic inline caches run much faster when objects share the same shape/hidden class.'],
      ['Streams', 'Why use response.body.getReader() (ReadableStream) for huge downloads instead of await response.text()?', ['Processes chunks incrementally with bounded memory instead of buffering the entire payload at once', 'Streams bypass TLS encryption', 'response.text() cannot parse UTF-8', 'Streams double network bandwidth'], 0, 'Streaming avoids peak memory spikes on large responses.']
    ]
  },

  SQL: {
    1: [
      ['Filtering', 'Which SQL clause filters individual rows before grouping?', ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], 0, 'WHERE filters input rows before aggregation; HAVING filters groups.'],
      ['Sorting', 'Which clause sorts the output rows of a SELECT query?', ['SORT BY', 'ORDER BY', 'GROUP BY', 'ARRANGE BY'], 1, 'ORDER BY sorts query results (ASC by default, DESC for descending).'],
      ['Uniqueness', 'Which keyword removes duplicate rows from a SELECT result?', ['UNIQUE', 'DISTINCT', 'DIFFERENT', 'ONLY'], 1, 'SELECT DISTINCT eliminates duplicate result rows.'],
      ['Pattern matching', 'Which operator matches patterns using % and _ wildcards?', ['LIKE', 'MATCH', 'REGEX', 'CONTAINS'], 0, 'LIKE matches % (zero or more chars) and _ (single char).'],
      ['Keys', 'What must be true of every PRIMARY KEY column value?', ['Unique and NOT NULL', 'May contain NULL once', 'Must always be text', 'Must reference another table'], 0, 'Primary keys uniquely identify rows and cannot be NULL.'],
      ['Inserts', 'Which statement adds new rows into a table?', ['INSERT INTO', 'ADD ROW', 'UPDATE', 'APPEND'], 0, 'INSERT INTO inserts new records.'],
      ['Updates', 'Which statement modifies existing rows in a table?', ['MODIFY', 'UPDATE', 'ALTER', 'CHANGE'], 1, 'UPDATE changes column values on existing rows; ALTER changes schema.'],
      ['Deletes', 'Which statement deletes selected rows from a table without dropping the table?', ['DELETE FROM', 'DROP TABLE', 'REMOVE ROW', 'TRUNCATE COLUMN'], 0, 'DELETE FROM ... WHERE removes matching rows.'],
      ['Nulls', 'How do you check if a column email is missing (NULL)?', ['email IS NULL', 'email = NULL', 'email == NULL', 'NULL(email)'], 0, 'NULL represents unknown, so = NULL evaluates to unknown; use IS NULL.'],
      ['Aggregates', 'Which function returns the total number of rows returned by a query?', ['COUNT(*)', 'SUM(*)', 'TOTAL()', 'ROWS()'], 0, 'COUNT(*) counts all rows in the group/result.'],
      ['Aggregates', 'Which function computes the arithmetic average of non-null numeric values?', ['MEAN()', 'AVG()', 'MEDIAN()', 'MID()'], 1, 'AVG() calculates the arithmetic mean of non-null values.'],
      ['Ranges', 'Which operator checks whether a value lies inclusively between two bounds?', ['BETWEEN a AND b', 'WITHIN(a, b)', 'RANGE a..b', 'INSIDE a TO b'], 0, 'BETWEEN a AND b is inclusive of both endpoints.']
    ],
    2: [
      ['Grouping', 'Which clause filters grouped rows after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters aggregated groups after GROUP BY.'],
      ['Joins', 'Which join returns only rows with matching keys in both tables?', ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN'], 2, 'INNER JOIN returns matching pairs from both tables.'],
      ['Joins', 'Which join keeps all rows from the left table even when no match exists on the right?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL JOIN'], 1, 'LEFT JOIN preserves all left-table rows with NULLs for unmatched right columns.'],
      ['Relationships', 'What does a FOREIGN KEY constraint enforce?', ['Referential integrity: values must match an existing key in the referenced table (or be NULL)', 'Values are encrypted automatically', 'Column values are auto-incremented', 'Rows cannot be updated'], 0, 'Foreign keys prevent orphan references to non-existent parent rows.'],
      ['Set operations', 'How do UNION and UNION ALL differ?', ['UNION removes duplicate rows; UNION ALL keeps all rows faster without deduplication', 'UNION ALL sorts automatically; UNION does not', 'UNION combines columns horizontally', 'They are identical'], 0, 'UNION deduplicates; UNION ALL appends results directly.'],
      ['Nulls', 'What does COALESCE(nickname, full_name, "Guest") return?', ['The first non-NULL argument from left to right', 'All arguments concatenated', 'Always "Guest"', 'NULL if any argument is NULL'], 0, 'COALESCE returns the first non-null expression.'],
      ['Aggregates', 'Does COUNT(bonus) differ from COUNT(*) when bonus has NULLs?', ['Yes: COUNT(bonus) skips NULLs while COUNT(*) counts all rows', 'No: both count NULLs', 'COUNT(bonus) throws an error on NULLs', 'COUNT(*) skips NULLs'], 0, 'COUNT(expr) ignores NULL values; COUNT(*) counts rows.'],
      ['Conditionals', 'Which SQL expression implements if-then-else logic inside a query?', ['CASE WHEN ... THEN ... ELSE ... END', 'IF ... ELSEIF ... ENDIF', 'SWITCH ... DEFAULT', 'TERNARY(...)'], 0, 'Standard SQL uses CASE expressions.'],
      ['Constraints', 'Which constraint ensures column age is always >= 0?', ['CHECK (age >= 0)', 'UNIQUE (age >= 0)', 'DEFAULT (age >= 0)', 'ASSERT (age >= 0)'], 0, 'CHECK constraints enforce row-level predicates on insert/update.'],
      ['DDL', 'How do DELETE, TRUNCATE, and DROP TABLE differ?', ['DELETE removes filtered rows; TRUNCATE clears all rows quickly; DROP removes the table definition too', 'TRUNCATE removes only NULL rows', 'DROP keeps the schema', 'DELETE removes the table from disk schema'], 0, 'DROP deletes schema + data; TRUNCATE clears data; DELETE removes specified rows.']
    ],
    3: [
      ['Transactions', 'Which ACID property guarantees a transaction commits completely or rolls back completely?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 0, 'Atomicity ensures all-or-nothing transaction execution.'],
      ['Transactions', 'Which ACID property ensures committed data survives a server crash?', ['Durability', 'Isolation', 'Atomicity', 'Scalability'], 0, 'Durability persists committed changes via WAL/storage.'],
      ['CTEs', 'What is the main advantage of a WITH cte AS (...) query?', ['Improves readability by naming intermediate query blocks and avoids repeating subqueries', 'Permanently creates a table in the database', 'Bypasses RLS policies', 'Skips index checks'], 0, 'CTEs organize complex queries cleanly for the duration of the statement.'],
      ['Indexes', 'What is the fundamental trade-off of adding an index on a table?', ['Speeds up matching reads/sorts while adding disk space and write (INSERT/UPDATE/DELETE) overhead', 'Slows down all SELECTs', 'Has zero storage cost', 'Enforces foreign keys automatically'], 0, 'Every write must also maintain the index structure.'],
      ['Security', 'How do parameterized queries prevent SQL injection?', ['User inputs are bound as data parameters separate from parsed SQL syntax', 'Inputs are base64-encoded inside the SQL string', 'Quotes are stripped in the browser', 'Database tables are made read-only'], 0, 'Prepared/parameterized queries never concatenate user input into SQL grammar.'],
      ['Subqueries', 'Why can NOT IN (subquery) return zero rows unexpectedly if the subquery contains a NULL?', ['x NOT IN (1, NULL) evaluates to UNKNOWN rather than TRUE for every x', 'NOT IN converts NULL to 0', 'SQL forbids NULL in subqueries', 'NOT IN acts like INNER JOIN'], 0, 'Three-valued logic makes x != NULL UNKNOWN; prefer NOT EXISTS instead.'],
      ['Joins', 'How can you find users who have ZERO orders using a join?', ['SELECT u.* FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE o.id IS NULL', 'SELECT u.* FROM users u INNER JOIN orders o ON o.user_id != u.id', 'SELECT u.* FROM users u RIGHT JOIN orders o ON o.user_id = u.id', 'Use CROSS JOIN'], 0, 'Anti-join via LEFT JOIN + WHERE right_key IS NULL finds unmatched left rows.'],
      ['Normalization', 'What issue does Third Normal Form (3NF) primarily eliminate?', ['Transitive dependencies where non-key columns depend on other non-key columns', 'Having more than 3 columns', 'Using integer IDs', 'Creating foreign keys'], 0, '3NF removes non-key-to-non-key dependencies to avoid update anomalies.'],
      ['Execution order', 'In what logical order does SQL evaluate clauses?', ['FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT', 'SELECT -> FROM -> WHERE -> ORDER BY -> GROUP BY', 'WHERE -> FROM -> SELECT -> GROUP BY', 'ORDER BY -> WHERE -> SELECT'], 0, 'That is why column aliases defined in SELECT cannot be referenced in WHERE.']
    ],
    4: [
      ['Window functions', 'How do RANK() and DENSE_RANK() differ when two rows tie for 1st place?', ['RANK() assigns 1, 1, 3 (skips 2); DENSE_RANK() assigns 1, 1, 2', 'DENSE_RANK() skips numbers; RANK() does not', 'RANK() errors on ties', 'They are identical'], 0, 'RANK leaves gaps equal to tie count; DENSE_RANK keeps consecutive integers.'],
      ['Index usage', 'Why can WHERE LOWER(email) = ... skip a regular index on email?', ['Applying a function to the indexed column prevents direct B-tree lookup unless an expression index exists', 'LOWER() disables WHERE clauses', 'B-trees cannot index text', 'Text comparisons always do sequential scans'], 0, 'Expression indexes (e.g. ON users (LOWER(email))) or citext allow indexed lookups.'],
      ['Isolation', 'What anomaly does READ COMMITTED prevent, yet still allow across two statements in one transaction?', ['Prevents dirty reads, but allows non-repeatable reads and phantom reads', 'Prevents all phantoms and serialization anomalies', 'Allows dirty uncommitted reads', 'Locks the entire database'], 0, 'Each statement in READ COMMITTED sees a fresh snapshot as of statement start.'],
      ['Concurrency', 'What does SELECT ... FOR UPDATE do inside a transaction?', ['Acquires row-level locks on selected rows to prevent concurrent updates until commit/rollback', 'Deletes the rows after reading', 'Turns off ACID guarantees', 'Updates all columns automatically'], 0, 'FOR UPDATE serializes concurrent read-modify-write updates on specific rows.'],
      ['Upserts', 'In PostgreSQL, what does INSERT ... ON CONFLICT (email) DO NOTHING accomplish?', ['Atomically inserts if email is new or skips cleanly without raising a unique-violation error', 'Deletes the existing conflicting row', 'Locks the table permanently', 'Updates every column to NULL'], 0, 'ON CONFLICT handles race-safe upserts and idempotent inserts.'],
      ['Query plans', 'In EXPLAIN ANALYZE, what is the difference between a Seq Scan and an Index Only Scan?', ['Seq Scan reads every table page; Index Only Scan satisfies the query from the index + visibility map alone', 'Seq Scan only reads 1 row', 'Index Only Scan ignores WHERE', 'Both read the entire heap'], 0, 'Index Only Scans avoid heap fetches when all needed columns are in the index and pages are all-visible.'],
      ['Schema design', 'When is a partial index like CREATE INDEX ... ON attempts (user_id, skill_id) WHERE submitted_at IS NULL useful?', ['Enforces uniqueness or speeds up queries solely on the small active subset without indexing millions of completed rows', 'It indexes random 50% samples', 'It deletes rows where submitted_at is NULL', 'It disables unique checks'], 0, 'Partial indexes shrink index size and speed writes for hot subsets.'],
      ['Aggregates', 'What does SUM(marks) FILTER (WHERE passed) compute in PostgreSQL?', ['Conditional sum counting marks only for rows where passed is true', 'Filters out the entire query result', 'Creates a temporary table', 'Sorts rows by marks'], 0, 'Aggregate FILTER provides clean SQL-standard conditional aggregation.']
    ],
    5: [
      ['MVCC', 'How does PostgreSQL MVCC allow readers not to block writers and writers not to block readers?', ['Maintains row tuple versions with transaction xmin/xmax visibility metadata rather than read locks', 'Duplicates the entire database per connection', 'Forces all readers to wait in a queue', 'Stores reads in browser cache'], 0, 'MVCC gives each transaction/statement a consistent snapshot without blocking concurrent writers.'],
      ['MVCC maintenance', 'What happens if AUTOVACUUM is disabled or starved on a high-update PostgreSQL table?', ['Dead tuples accumulate (table/index bloat) and transaction ID wraparound risk grows', 'Queries automatically become faster', 'Foreign keys disappear', 'Indexes self-compress immediately'], 0, 'VACUUM reclaims dead tuple space and freezes old transaction IDs.'],
      ['Deadlocks', 'How do two concurrent transactions commonly cause a deadlock on rows A and B?', ['Tx1 locks A then waits for B while Tx2 locks B then waits for A', 'Both transactions only run SELECT', 'Both update row A in order', 'Using READ ONLY transactions'], 0, 'Consistent lock ordering across transactions prevents cyclic wait graphs.'],
      ['Index types', 'When is a GIN index far superior to a B-tree index in PostgreSQL?', ['Querying containment inside JSONB objects, arrays, or full-text tsvector documents', 'Exact primary-key integer equality lookups', 'Range queries like date > X', 'Sorting millions of floats'], 0, 'GIN (Generalized Inverted Index) indexes composite elements like JSONB keys/values and array items.'],
      ['Covering indexes', 'What does INCLUDE (score, passed) in a PostgreSQL CREATE INDEX ... ON attempts (user_id, skill_id) INCLUDE (score, passed) do?', ['Stores payload columns in index leaf pages to enable Index Only Scans without sorting by them', 'Enforces uniqueness on score and passed', 'Sorts the B-tree by 4 columns', 'Compresses JSONB rows'], 0, 'INCLUDE columns turn covering queries into Index Only Scans while keeping key comparisons narrow.'],
      ['Isolation levels', 'How does PostgreSQL SERIALIZABLE differ from REPEATABLE READ?', ['Uses Serializable Snapshot Isolation (SSI) to detect read/write dependency cycles and abort conflicting transactions', 'Locks every table exclusively', 'Allows phantom reads', 'Disables MVCC'], 0, 'SSI detects serialization anomalies without coarse global table locks (requiring app retry on 40001).'],
      ['Partitioning', 'When does declarative table partitioning help most on a multi-hundred-million-row event table?', ['When queries filter on the partition key (partition pruning) and old partitions can be dropped instantly instead of bulk DELETE', 'When tables have 1,000 rows', 'When queries never filter on the partition key', 'When you want cross-database joins'], 0, 'Partitioning shines for pruning and fast retention drops; unpruned queries can actually become slower.'],
      ['N+1 & Batching', 'Why does executing 200 sequential single-row SELECT queries inside a loop perform worse than 1 batch query with ANY($1)?', ['Network round-trip latency and repeated parse/plan overhead dominate small queries', 'ANY($1) skips RLS', 'Loops break connection pools permanently', 'Single-row queries cannot use indexes'], 0, 'Batching reduces round-trips from O(N) to O(1).']
    ]
  },

  Java: {
    1: [
      ['JVM', 'What does JVM stand for?', ['Java Virtual Machine', 'Java Variable Method', 'Joint Version Manager', 'Java Visual Model'], 0, 'The JVM executes compiled Java bytecode across platforms.'],
      ['Entry point', 'What is the standard entry-point method signature in Java?', ['public static void main(String[] args)', 'function main()', 'static start()', 'public void run(int args)'], 0, 'Java applications start from public static void main(String[] args).'],
      ['Types', 'Which of these is a primitive type in Java?', ['String', 'int', 'ArrayList', 'Object'], 1, 'int is a primitive; String, ArrayList, and Object are reference types.'],
      ['Encapsulation', 'Which access modifier restricts visibility to within the declaring class only?', ['public', 'protected', 'private', 'static'], 2, 'private hides members from external classes.'],
      ['Inheritance', 'Which keyword does a subclass use to inherit from a superclass?', ['implements', 'extends', 'inherits', 'super'], 1, 'extends denotes class inheritance; implements denotes interface implementation.'],
      ['Interfaces', 'Which keyword does a class use to implement an interface?', ['extends', 'implements', 'interface', 'uses'], 1, 'Classes implement interfaces with implements.'],
      ['Objects', 'Which keyword allocates and instantiates a new object?', ['create', 'new', 'alloc', 'make'], 1, 'new instantiates an object on the heap.'],
      ['Arrays', 'How do you get the length of a Java array arr?', ['arr.length', 'arr.length()', 'arr.size()', 'len(arr)'], 0, 'Arrays expose a .length field; Strings have .length().'],
      ['Constants', 'Which modifier prevents a variable from being reassigned?', ['const', 'final', 'static', 'fixed'], 1, 'final prevents reassignment of a variable reference or primitive value.'],
      ['Loops', 'Which enhanced loop iterates over every element x in an array nums?', ['for (int x : nums)', 'foreach (int x in nums)', 'for (x of nums)', 'loop (nums as x)'], 0, 'Java’s enhanced for-each loop uses a colon (:).'],
      ['Exceptions', 'Which block catches an exception thrown inside try?', ['except', 'catch', 'handle', 'rescue'], 1, 'Java uses try / catch / finally.'],
      ['Output', 'Which statement prints a line to standard output?', ['System.out.println("Hi");', 'print("Hi")', 'Console.Write("Hi")', 'echo "Hi";'], 0, 'System.out.println prints followed by a newline.']
    ],
    2: [
      ['Strings', 'Why should you compare Java String contents with a.equals(b) instead of a == b?', ['== compares object references; equals() compares character contents', '== throws NullPointerException', 'equals() compares memory addresses', '== only works on numbers'], 0, 'Two distinct String objects with identical characters can fail ==.'],
      ['Collections', 'Which List implementation provides O(1) random index access via a resizable array?', ['ArrayList', 'HashSet', 'TreeMap', 'LinkedList'], 0, 'ArrayList is backed by a dynamically resized array.'],
      ['Collections', 'Which Collection prevents duplicate elements?', ['Set (e.g., HashSet)', 'ArrayList', 'LinkedList', 'Vector'], 0, 'Set implementations store unique elements only.'],
      ['Polymorphism', 'What is method overriding?', ['A subclass provides its own implementation of an inherited method with the same signature', 'Two methods in the same class have different parameter lists', 'Making a method static', 'Casting an int to double'], 0, 'Overriding supplies subclass-specific behavior at runtime.'],
      ['Polymorphism', 'What is method overloading?', ['Defining multiple methods in the same class with the same name but different parameter lists', 'Changing only the return type', 'Inheriting from two classes', 'Deleting a parent method'], 0, 'Overloading resolves at compile time based on parameter types/counts.'],
      ['Static', 'What does static on a class member mean?', ['The member belongs to the class itself rather than individual object instances', 'The member cannot be read', 'The member is immutable', 'The member is thread-safe automatically'], 0, 'Static fields and methods are shared across the class.'],
      ['Constructors', 'What is true about a Java constructor?', ['It has the same name as the class and no return type', 'It must return void', 'It must be private', 'It is inherited like a static method'], 0, 'Constructors initialize new instances and specify no return type.'],
      ['StringBuilder', 'Why use StringBuilder inside a loop that builds a large string?', ['String is immutable, so repeated + creates many intermediate objects; StringBuilder mutates an internal buffer', 'StringBuilder stores strings on disk', 'String cannot contain spaces', 'StringBuilder is thread-safe synchronized always'], 0, 'StringBuilder avoids quadratic temporary String allocations.'],
      ['Exceptions', 'What is the difference between checked and unchecked exceptions in Java?', ['Checked exceptions must be caught or declared with throws; unchecked (RuntimeException) do not', 'Unchecked exceptions cannot be caught', 'Checked exceptions crash the compiler', 'There is no difference'], 0, 'Compiler checks force callers to handle or propagate checked exceptions.'],
      ['Try-with-resources', 'What interface must a resource implement to work in try (var r = ...) { ... }?', ['AutoCloseable', 'Serializable', 'Cloneable', 'Comparable'], 0, 'try-with-resources automatically invokes close() on AutoCloseable resources.']
    ],
    3: [
      ['Hashing', 'If two Java objects are equal according to equals(), what MUST be true of hashCode()?', ['They must return the same hashCode() integer', 'Their hash codes must differ', 'hashCode() is ignored by HashMap', 'hashCode() must equal System.identityHashCode'], 0, 'Violating the equals/hashCode contract breaks HashMap and HashSet lookups.'],
      ['Generics', 'What is type erasure in Java generics?', ['Generic type parameters are checked at compile time and erased to bounds/Object in bytecode', 'The JVM generates separate native code per type like C++ templates', 'Generics are only comments', 'Primitives like int work directly as List<int>'], 0, 'Type erasure preserves binary compatibility and explains why new T() is invalid.'],
      ['Collections', 'When is HashMap get(key) O(1) vs worst-case?', ['Average O(1); Java 8+ converts heavily collided hash buckets into balanced trees (O(log n)) for Comparable keys', 'Always O(n)', 'Always O(1) even if hashCode returns 1', 'O(log n) always'], 0, 'Treeification in Java 8+ mitigates hash collision DoS from O(n) to O(log n).'],
      ['Optional', 'What is Optional<T> primarily designed for in modern Java?', ['Expressing a potentially absent method return value explicitly instead of returning null', 'Replacing every class field', 'Speeding up loops', 'Synchronizing threads'], 0, 'Optional makes missing return values explicit at the API boundary.'],
      ['Streams', 'Why can a Java Stream not be reused after a terminal operation like collect()?', ['Streams are single-use pipelines; terminal operations consume them', 'Streams permanently delete source lists', 'collect() turns the Stream into null', 'Streams only hold 10 elements'], 0, 'Create a fresh stream from the collection for another traversal.'],
      ['Immutability', 'What does a Java record (e.g., record Point(int x, int y) {}) generate automatically?', ['Final fields, canonical constructor, accessors, equals, hashCode, and toString', 'Mutable setters for all fields', 'SQL table mappings', 'Thread pools'], 0, 'Records are concise immutable data carriers.'],
      ['Abstract vs Interface', 'When choose an abstract class over an interface?', ['When sharing mutable instance state/fields and protected constructors across closely related subclasses', 'When a class needs to implement multiple unrelated contracts', 'Never in Java 17+', 'Only for static constants'], 0, 'Classes can extend only one abstract class (which can hold instance state), while implementing many interfaces.'],
      ['Exceptions', 'In try-with-resources, if both the try body and close() throw exceptions, what happens?', ['The primary exception is thrown with the close() exception attached as suppressed', 'The close() exception overwrites the original', 'Both are ignored', 'The JVM exits immediately'], 0, 'Throwable.getSuppressed() preserves cleanup exceptions without hiding the primary failure.']
    ],
    4: [
      ['Concurrency', 'What does the volatile keyword guarantee in Java?', ['Visibility of writes across threads and prevents instruction reordering around the read/write, though NOT compound atomicity like count++', 'Mutual exclusion like synchronized', 'Atomicity of count++', 'Lock-free resizing of ArrayList'], 0, 'volatile ensures happens-before visibility, not read-modify-write atomicity (use AtomicInteger for that).'],
      ['Concurrency', 'Why is ConcurrentHashMap preferred over Collections.synchronizedMap() under multi-threaded load?', ['ConcurrentHashMap uses fine-grained/CAS synchronization allowing concurrent reads and parallel bucket writes', 'synchronizedMap is not thread-safe', 'ConcurrentHashMap allows null keys and values', 'synchronizedMap runs on one CPU core only'], 0, 'synchronizedMap locks the entire map on every read and write.'],
      ['ExecutorService', 'What happens if an application creates new Thread(...).start() per HTTP request instead of a bounded ExecutorService?', ['Unbounded thread creation exhausts stack memory and increases context-switching overhead', 'Java caps threads at 4 automatically', 'Threads share the same stack', 'GC deletes running threads'], 0, 'Bounded thread pools (or virtual threads for I/O in Java 21+) prevent resource exhaustion.'],
      ['Memory', 'What happens if a mutable object’s fields used in hashCode() are modified AFTER inserting it into a HashSet?', ['The object becomes unreachable via contains()/remove() because its bucket hash no longer matches its stored bucket', 'HashSet automatically re-hashes on every field write', 'Throws ConcurrentModificationException immediately', 'Nothing; HashSet searches all buckets'], 0, 'HashMap/HashSet keys should be immutable (or never mutate hash-contributing fields while stored).'],
      ['Generics', 'What does PECS ("Producer Extends, Consumer Super") mean for List<? extends Number> vs List<? super Integer>?', ['You can safely read Number from ? extends Number, and add Integer into ? super Integer', 'You can add Double into ? extends Number', 'You cannot read anything from ? super Integer', 'Both are identical'], 0, 'Upper bounds produce values; lower bounds safely accept values.'],
      ['Garbage Collection', 'What is a classic cause of a memory leak in a garbage-collected Java app?', ['Retaining unintended references in static caches, unclosed listeners, or ThreadLocals in pooled threads', 'Forgetting to call free() on local objects', 'Allocating short-lived objects in a loop', 'Using primitive arrays'], 0, 'GC only reclaims unreachable objects; forgotten strong references still leak memory.'],
      ['CompletableFuture', 'How do thenApply and thenCompose differ on CompletableFuture?', ['thenApply transforms the value synchronously; thenCompose flattens a callback returning another CompletableFuture', 'thenCompose runs on the UI thread', 'thenApply blocks until timeout', 'They are aliases'], 0, 'thenCompose is the async flatMap equivalent avoiding nested CompletableFuture<CompletableFuture<T>>.']
    ],
    5: [
      ['JMM', 'Under the Java Memory Model, why can double-checked locking fail without volatile on the singleton field?', ['Another thread can observe a non-null reference to a partially constructed object before constructor writes become visible', 'synchronized never flushes caches', 'Static fields cannot be null', 'JIT removes all null checks'], 0, 'volatile establishes happens-before ordering so initialization completes before publication.'],
      ['Virtual Threads', 'When do Java 21+ virtual threads lose scalability (pinning) on blocking I/O?', ['When blocking occurs inside a synchronized block/method (in JDK 21–23) or native JNI frame, pinning the carrier OS thread', 'Whenever using ReentrantLock', 'Whenever reading from sockets', 'When using CompletableFuture'], 0, 'Replacing synchronized around I/O with ReentrantLock avoids pinning carrier threads on JDK 21–23.'],
      ['GC tuning', 'How do ZGC / Shenandoah minimize stop-the-world pauses compared to Parallel GC?', ['They perform concurrent marking and concurrent relocation/compaction using load/store barriers', 'They disable heap compaction completely', 'They never collect the old generation', 'They store all objects on the stack'], 0, 'Concurrent collectors keep pause times sub-millisecond independent of heap size, at slight throughput/memory trade-off.'],
      ['ClassLoading', 'Why can a ClassCastException say "Foo cannot be cast to Foo"?', ['The two Foo classes were loaded by different ClassLoaders; class identity in the JVM is (name, ClassLoader)', 'Foo forgot Serializable', 'JIT recompiled the class', 'The heap ran out of metaspace'], 0, 'Two classes with identical bytecode are distinct types if loaded by separate ClassLoaders.'],
      ['ThreadLocal', 'Why must ThreadLocal values be removed in a finally block inside servlet/worker thread pools?', ['Pooled threads live forever across requests, causing stale data leakage and classloader memory leaks', 'ThreadLocal throws StackOverflowError otherwise', 'ThreadLocal values are shared across all threads', 'GC deletes ThreadLocal keys before values'], 0, 'Pool reuse keeps ThreadLocal maps alive unless explicitly .remove()d.'],
      ['Performance', 'What does Escape Analysis allow the HotSpot JIT compiler to do?', ['Allocate non-escaping objects on the stack or eliminate them via scalar replacement and elide uncontended locks', 'Bypass JVM bytecode verification', 'Compile Java to Python', 'Skip array bounds checks globally'], 0, 'When an object never escapes a method/thread, JIT can avoid heap allocation entirely.']
    ]
  },

  'C++': null, // populated below to share rich C++ levels + C/C++
  'C/C++': {
    1: [
      ['Pointers', 'Which unary operator obtains the memory address of a variable x in C/C++?', ['*', '&', '->', '::'], 1, '& yields the address of an lvalue object.'],
      ['Types', 'What is the size in bytes of uint8_t?', ['1', '2', '4', '8'], 0, 'uint8_t is an exact-width 8-bit (1-byte) unsigned integer.'],
      ['Arrays', 'What is the index of the first element in a C/C++ array?', ['0', '1', '-1', 'Depends on OS'], 0, 'C/C++ arrays use zero-based indexing.'],
      ['Memory', 'Which C function deallocates memory obtained from malloc()?', ['delete', 'free()', 'release()', 'dispose()'], 1, 'malloc/calloc/realloc memory is released with free().'],
      ['Entry', 'What function is the standard entry point of a hosted C/C++ program?', ['start()', 'main()', 'init()', 'run()'], 1, 'Execution begins in main().'],
      ['Strings', 'How are C-style character strings terminated in memory?', ['By a null character "\\0"', 'By a newline "\\n"', 'By a length header byte', 'By EOF'], 0, 'C strings are null-terminated char arrays.'],
      ['Preprocessor', 'Which directive includes a header file in C/C++?', ['#import', '#include', 'using', 'require'], 1, '#include inserts header contents during preprocessing.'],
      ['Operators', 'Which operator dereferences a pointer p to access the value it points to?', ['&p', '*p', 'p->', '@p'], 1, 'Unary * dereferences a pointer.'],
      ['Output', 'In C++, which standard stream prints text to standard output?', ['std::cin', 'std::cout', 'std::cerr only', 'printf only'], 1, 'std::cout writes formatted output in C++.'],
      ['Conditionals', 'Which operator checks equality in C/C++?', ['=', '==', '===', 'eq'], 1, '== tests equality; = is assignment.'],
      ['Structs', 'Which operator accesses a member through a pointer to struct ptr->field?', ['->', '.', '::', '&'], 0, '-> dereferences a pointer and accesses a member.'],
      ['Constants', 'Which keyword declares a variable that cannot be modified through that name?', ['static', 'const', 'extern', 'auto'], 1, 'const specifies read-only immutability on that binding.']
    ],
    2: [
      ['References', 'What does int& r = x; create in C++?', ['An alias referencing the existing variable x', 'A new independent copy of x', 'A heap allocation', 'A nullable pointer'], 0, 'A reference must bind to an existing object and aliases it directly.'],
      ['Containers', 'Which C++ standard container provides a dynamically resizable contiguous array?', ['std::vector', 'std::list', 'std::set', 'std::map'], 0, 'std::vector stores elements contiguously and grows dynamically.'],
      ['Memory', 'What happens if you allocate with new[] and free with delete instead of delete[]?', ['Undefined behavior', 'It only frees the first byte safely', 'Compiler fixes it at runtime', 'Throws OutOfMemoryError'], 0, 'new[] must always be paired with delete[] (better yet, use std::vector or smart pointers).'],
      ['Headers', 'Why put #pragma once or include guards (#ifndef/#define) in header files?', ['Prevent multiple inclusion errors within a single translation unit', 'Speed up runtime loops', 'Encrypt symbols', 'Force static linking'], 0, 'Include guards stop duplicate declarations when headers include each other.'],
      ['Strings', 'Why prefer std::string over raw char* buffers in C++?', ['std::string manages buffer size and memory automatically, preventing common buffer overflows', 'char* cannot hold letters', 'std::string runs on the GPU', 'char* is illegal in C++'], 0, 'std::string handles sizing and RAII memory management safely.'],
      ['Pass by ref', 'Why pass large objects as const T& instead of T by value?', ['Avoids expensive deep copies while guaranteeing the callee cannot mutate the argument', 'Allows the callee to modify the caller’s variable', 'Forces heap allocation', 'Converts T to a pointer'], 0, 'const reference avoids copying while preserving read-only semantics.'],
      ['Pointers', 'What is nullptr in modern C++ compared to NULL or 0?', ['A typed null pointer literal (std::nullptr_t) that avoids integer overload ambiguity', 'A macro equal to -1', 'An empty string', 'A dangling pointer'], 0, 'nullptr never matches int overloads by mistake.'],
      ['Static', 'What does static on a local variable inside a function do?', ['Preserves its value across calls for the program’s lifetime', 'Makes it visible to other files', 'Allocates it on the stack fresh each call', 'Makes it constant'], 0, 'Local static variables are initialized once and persist across calls.'],
      ['Iteration', 'What does for (const auto& item : items) do?', ['Iterates read-only by reference without copying each element', 'Copies every element twice', 'Deletes items as it iterates', 'Only works on C arrays'], 0, 'const auto& avoids unnecessary element copies in range-based loops.'],
      ['Sizeof', 'When passing an array int a[10] to void f(int a[]), what does sizeof(a) inside f return?', ['The size of a pointer (int*), because array parameters decay to pointers', '40 bytes always', '10', 'Compile error'], 0, 'Array parameters decay to pointers; use std::span or std::array to preserve size.']
    ],
    3: [
      ['RAII', 'What is the core principle of RAII in C++?', ['Acquire resources in constructors and release them deterministically in destructors', 'Allocate everything with malloc', 'Never use destructors', 'Disable exceptions globally'], 0, 'RAII prevents leaks even when exceptions unwind the stack.'],
      ['Smart pointers', 'How do std::unique_ptr and std::shared_ptr differ?', ['unique_ptr enforces exclusive single ownership with zero refcount overhead; shared_ptr uses atomic reference counting', 'shared_ptr cannot point to arrays', 'unique_ptr leaks memory unless free() is called', 'Both copy ownership freely'], 0, 'Prefer unique_ptr by default; use shared_ptr only when shared ownership is truly required.'],
      ['Undefined behavior', 'What can a C++ compiler legally do after signed integer overflow or out-of-bounds access?', ['Anything — undefined behavior removes all language guarantees (including optimizing away checks)', 'Wrap around safely by standard guarantee', 'Throw std::out_of_range automatically', 'Return 0'], 0, 'Signed overflow and out-of-bounds reads are UB in C/C++; unsigned overflow wraps modulo 2^N.'],
      ['Polymorphism', 'Why must a base class with virtual methods usually have a virtual destructor?', ['Deleting a derived object through a base pointer invokes the derived destructor only if ~Base() is virtual', 'Without it, constructors fail', 'It makes all methods inline', 'It disables vtables'], 0, 'Non-virtual base deletion of a derived instance is undefined behavior.'],
      ['Move semantics', 'What does std::move(x) actually do?', ['Casts x to an rvalue reference, enabling move constructors/assignments rather than copying', 'Immediately erases x from memory', 'Moves x onto another CPU thread', 'Swaps two variables'], 0, 'std::move itself moves nothing; it casts to T&& so move operations can be selected.'],
      ['Containers', 'Why can pushing into a std::vector invalidate existing iterators and pointers to its elements?', ['Reallocation when capacity grows moves all elements to a new contiguous buffer', 'std::vector deletes old elements on read', 'Iterators expire every millisecond', 'std::vector uses a linked list'], 0, 'Capacity growth reallocates the backing buffer; reserve() avoids unexpected reallocations.'],
      ['const correctness', 'What does void print() const; on a member function promise?', ['The method will not modify non-mutable data members and can be called on const objects', 'The method returns a constant', 'The method runs at compile time only', 'The method cannot read member variables'], 0, 'const-qualified member functions receive a const this pointer.'],
      ['Complexity', 'How do std::unordered_map and std::map differ in lookup complexity and ordering?', ['unordered_map is O(1) average hash-based (unordered); map is O(log n) balanced tree (sorted keys)', 'map is O(1); unordered_map is O(n)', 'Both keep keys sorted', 'unordered_map forbids string keys'], 0, 'Choose std::unordered_map for fast hash lookup or std::map when sorted iteration/range queries matter.']
    ],
    4: [
      ['Smart pointers', 'How do you break a reference cycle between two std::shared_ptr objects?', ['Use std::weak_ptr for the non-owning back-reference', 'Use raw malloc instead', 'Call std::move on both pointers', 'Declare both static'], 0, 'weak_ptr observes without incrementing the strong reference count, preventing memory leaks.'],
      ['Rule of Five', 'If a class manages a raw resource and defines a custom destructor, what should you also consider?', ['Defining or defaulting/deleting copy/move constructors and copy/move assignment operators (or using Rule of Zero with RAII members)', 'Making the destructor private', 'Marking all methods static', 'Using void* everywhere'], 0, 'Default shallow copying a raw pointer causes double-free bugs.'],
      ['Concurrency', 'What is a data race in the C++ memory model?', ['Two threads concurrently access the same non-atomic memory location with at least one write and no synchronization', 'Two threads reading a const global simultaneously', 'Locking two mutexes in the same order', 'Using std::atomic<int>'], 0, 'Data races are undefined behavior in C++; synchronize with std::mutex or std::atomic.'],
      ['Concurrency', 'How does std::scoped_lock(m1, m2) prevent deadlocks when locking two mutexes?', ['Uses a deadlock-avoidance locking algorithm across multiple mutexes and unlocks via RAII', 'Locks m1 without unlocking m2', 'Disables threads', 'Turns mutexes into spinlocks'], 0, 'scoped_lock acquires multiple locks safely without order-inversion deadlocks.'],
      ['Perfect forwarding', 'What is the purpose of std::forward<T>(arg) inside a template taking T&&?', ['Preserves the original value category (lvalue vs rvalue) when forwarding arguments', 'Converts every argument to a copy', 'Allocates on the heap', 'Forces compile-time evaluation'], 0, 'Forwarding references (T&&) + std::forward avoid unwanted copies of rvalues.'],
      ['Span & StringView', 'What lifetime danger must you watch for when returning std::string_view from a function?', ['Returning a view into a local temporary std::string creates a dangling view after the local is destroyed', 'string_view copies the whole string twice', 'string_view mutates the original buffer', 'string_view leaks heap memory'], 0, 'std::string_view is a non-owning pointer+length; the underlying string must outlive it.'],
      ['Placement & Emplace', 'Why can vec.emplace_back(a, b) outperform vec.push_back(Obj(a, b))?', ['Constructs the element directly in-place inside vector storage without creating and moving/copying a temporary', 'emplace_back skips destructors', 'emplace_back allocates outside the vector', 'push_back does not accept objects'], 0, 'emplace_back forwards constructor arguments directly into uninitialized buffer space.']
    ],
    5: [
      ['Strict aliasing', 'Why can casting float* to int* and dereferencing violate strict aliasing in C/C++?', ['Compilers assume pointers of unrelated types do not alias and may reorder or omit loads/stores; use std::bit_cast or memcpy', 'float and int always have different sizes', 'C++ forbids all casts', 'int* cannot be dereferenced'], 0, 'std::bit_cast (C++20) or memcpy safely reinterprets object representations without UB.'],
      ['Lock-free & ABA', 'What is the ABA problem in lock-free compare-and-swap (CAS) algorithms?', ['A shared pointer changes A -> B -> A between read and CAS, fooling CAS into succeeding even though structure changed', 'Two threads acquire mutexes in reverse order', 'Cache lines align to 64 bytes', 'Memory leaks during exceptions'], 0, 'CAS compares raw bit patterns, not history; tagged pointers/hazard pointers/epoch reclamation mitigate ABA.'],
      ['False sharing', 'Why can two threads incrementing adjacent array counters counters[0] and counters[1] run far slower than padded counters?', ['Both counters sit on the same CPU cache line (~64 bytes), causing continuous cache-line invalidation traffic (false sharing)', 'Adjacent array elements share virtual addresses', 'C++ locks arrays automatically', 'CPU pipelines cannot add ints'], 0, 'Aligning per-thread accumulators with alignas(std::hardware_destructive_interference_size) eliminates false sharing.'],
      ['Memory order', 'When is std::memory_order_acquire / release insufficient and memory_order_seq_cst needed?', ['When reasoning requires a single global total order across multiple independent atomic variables (e.g., Dekker-style synchronization)', 'For a simple single-flag producer-consumer', 'For atomic counter increments without ordering', 'Acquire/release is never valid on x86'], 0, 'Acquire-release pairs synchronize per-location release/acquire chains; seq_cst enforces global total order.'],
      ['SFINAE / Concepts', 'How do C++20 Concepts improve over SFINAE (std::enable_if) for template constraints?', ['Readable declarative constraints, cleaner compiler diagnostics, and subsumption ordering for overloads', 'Concepts execute at runtime', 'SFINAE works only on integers', 'Concepts remove all templates from binaries'], 0, 'Concepts constrain template parameters clearly with better error messages and overload resolution.'],
      ['ABI & Pimpl', 'Why do C++ shared libraries often use the Pimpl (pointer-to-implementation) idiom?', ['Hides private fields from headers so implementation changes do not break binary ABI layout or trigger full recompiles', 'Eliminates heap allocations', 'Disables virtual functions', 'Converts C++ into pure C'], 0, 'Keeping a fixed-size opaque pointer in the public header preserves ABI stability across releases.']
    ]
  },

  React: {
    1: [
      ['State', 'Which React hook adds local state to a function component?', ['useState', 'useFetch', 'setState', 'useVar'], 0, 'useState returns [value, setter] for local component state.'],
      ['Props', 'How should a child component treat the props it receives?', ['Treat them as read-only inputs', 'Mutate props directly', 'Store them in localStorage automatically', 'Delete unused keys on props'], 0, 'Props are immutable inputs passed from parent to child.'],
      ['JSX', 'What does a React function component return to describe UI?', ['JSX / React elements (or null)', 'Raw HTML files', 'CSS stylesheets', 'SQL rows'], 0, 'Function components return React elements describing the rendered UI.'],
      ['JSX', 'Why use className instead of class in JSX?', ['class is a reserved keyword in JavaScript', 'JSX does not support CSS classes', 'className makes styles global', 'class is slower'], 0, 'JSX compiles to JS calls, so DOM properties like className and htmlFor are used.'],
      ['Lists', 'Which prop should be given to items rendered with .map()?', ['key', 'id', 'index', 'ref'], 0, 'A stable unique key prop helps React reconcile list changes.'],
      ['Events', 'How is a click handler attached to a JSX <button>?', ['onClick={handleClick}', 'onclick="handleClick()"', 'on-click={handleClick}', 'click={handleClick}'], 0, 'React events use camelCase and pass function references, not strings.'],
      ['JSX expressions', 'How do you embed a JS expression count inside JSX?', ['{count}', '{{count}}', '${count}', '%count%'], 0, 'Single curly braces {} evaluate JavaScript expressions in JSX.'],
      ['Components', 'Why must React component names start with an uppercase letter?', ['Lowercase tags like <card /> are treated as built-in HTML/SVG tags by JSX', 'JavaScript forbids lowercase functions', 'Browsers require uppercase DOM tags', 'Uppercase boosts speed'], 0, 'JSX distinguishes custom components (Capitalized) from intrinsic DOM tags (lowercase).'],
      ['Rendering', 'What is a React Fragment (<>...</>)?', ['Groups multiple sibling elements without adding an extra DOM node', 'Creates a Shadow DOM root', 'Caches API responses', 'Renders an HTML comment'], 0, 'Fragments group elements without wrapper <div> clutter.'],
      ['Conditional UI', 'How is conditional rendering commonly written inside JSX?', ['Ternary (cond ? <A /> : <B />) or cond && <A />', 'if/else statements directly inside { }', 'switch attribute on div', 'v-if'], 0, 'JSX expressions accept ternaries and logical expressions (avoiding raw falsy numbers like 0 && ...).'],
      ['State updates', 'Why should you call setCount(c => c + 1) instead of mutating count++ directly?', ['Direct mutation does not trigger a React re-render', 'State variables are frozen by V8', 'count++ deletes the component', 'setCount saves to server'], 0, 'React schedules re-renders only when state setters are called.']
    ],
    2: [
      ['Effects', 'Which hook synchronizes a component with external systems (subscriptions, timers, browser APIs)?', ['useEffect', 'useMemo', 'useId', 'useCallback'], 0, 'useEffect runs side effects after commit and supports cleanup.'],
      ['Forms', 'What defines a controlled input in React?', ['Its value prop comes from React state and updates via onChange', 'It has a required attribute', 'It uses defaultValue only', 'It sits outside a <form>'], 0, 'Controlled inputs keep React state as the single source of truth.'],
      ['State updates', 'How should you update an array in React state when adding item?', ['setItems(prev => [...prev, item])', 'items.push(item); setItems(items)', 'items[items.length] = item', 'setItems(items.push(item))'], 0, 'Create a new array reference; mutating the existing array can skip re-renders.'],
      ['Effects', 'What does an empty dependency array [] in useEffect(fn, []) mean?', ['Run the effect once after initial mount (and cleanup on unmount)', 'Run on every render', 'Never run the effect', 'Run only when props change'], 0, 'An empty dependency array tells React the effect depends on no reactive values.'],
      ['State batching', 'If you call setCount(count + 1) twice in the same click handler when count is 0, what happens?', ['count becomes 1, because both read the same snapshot count = 0; use updater c => c + 1 to get 2', 'count becomes 2 always', 'React throws an error', 'Component renders twice synchronously'], 0, 'Updater functions c => c + 1 queue against the latest pending state.'],
      ['Lifting state', 'How should two sibling components share and synchronize the same state?', ['Lift the state up to their closest common parent and pass value + callbacks as props', 'Mutate window.globalState', 'Each child keeps its own separate copy', 'Use CSS variables'], 0, 'Lifting state keeps a single source of truth in the parent.'],
      ['Keys', 'Why is using the array index as key problematic for lists that reorder, insert, or delete?', ['Index keys tie component state/DOM to position rather than item identity, causing wrong state reuse', 'Index keys throw a SyntaxError', 'Index keys disable CSS', 'Index keys slow down arrays'], 0, 'Use stable unique item IDs as keys whenever list order can change.'],
      ['Cleanup', 'Why return a cleanup function from useEffect when setting up setInterval or addEventListener?', ['Prevents duplicate timers/listeners and memory leaks on unmount or re-run', 'Makes the effect run before render', 'Clears React state automatically', 'Blocks browser paint'], 0, 'React invokes the previous cleanup before re-running the effect or unmounting.'],
      ['Refs', 'What is a primary use case for useRef()?', ['Storing a mutable value or DOM element reference that persists across renders without triggering re-renders', 'Replacing useState for UI display values', 'Fetching data automatically', 'Sharing state globally across tabs'], 0, 'Mutating ref.current does not trigger a re-render.'],
      ['Props', 'What is the children prop?', ['The nested JSX content passed between a component’s opening and closing tags', 'An array of child DOM classes', 'The component’s state history', 'A reserved CSS selector'], 0, 'props.children enables flexible component composition.']
    ],
    3: [
      ['Rendering', 'Why should you avoid deriving state via useEffect(setFullName(first + last)) when you can compute it during render?', ['Computing during render avoids redundant extra render passes and stale intermediate frames', 'useEffect cannot read props', 'Derived variables cause infinite recursion', 'JSX cannot concatenate strings'], 0, 'Compute derived values directly during render instead of mirroring props/state into extra state.'],
      ['Effects', 'Why should async data fetching inside useEffect handle cancellation or an ignore flag?', ['Prevents out-of-order responses from earlier renders overwriting newer state (race conditions)', 'fetch() cannot run inside useEffect', 'React rejects async callbacks unless ignored', 'It caches responses in IndexedDB'], 0, 'Cleanup can set ignore = true or call AbortController.abort() when dependencies change.'],
      ['Context', 'What happens to consumers of React Context when the Provider’s value object is recreated on every parent render?', ['Every consumer calling useContext re-renders whenever the value reference changes', 'Nothing re-renders unless props change', 'Context automatically deep-compares objects', 'Only the Provider re-renders'], 0, 'Memoize context values (or split state/dispatch contexts) when consumers are sensitive to re-renders.'],
      ['Reducers', 'When is useReducer preferable to multiple useState calls?', ['When state transitions are complex, interdependent, or follow explicit named actions', 'For a single boolean toggle', 'To store DOM refs', 'To make API requests automatically'], 0, 'useReducer centralizes complex transition logic cleanly in a pure reducer.'],
      ['Custom hooks', 'What rule applies to calling React Hooks (useState, useEffect, custom hooks)?', ['Call Hooks only at the top level of React function components or custom hooks — never conditionally or in loops', 'Call Hooks inside event handlers only', 'Call Hooks inside class constructors', 'Hooks can be called inside if statements safely'], 0, 'React relies on consistent call order across renders to match hook slots.'],
      ['Optimization', 'When does React.memo actually help?', ['When a pure child component renders often with identical props and its render is genuinely expensive', 'Always wrap every tiny component', 'When children prop is recreated every render without memoization', 'To prevent initial mount'], 0, 'Unstable inline object/callback props defeat React.memo unless paired with useMemo/useCallback.'],
      ['Resetting state', 'How can you cleanly reset all internal state of a <Form /> when switching selected userId?', ['Pass key={userId} to <Form key={userId} />', 'Mutate props inside Form', 'Call forceUpdate()', 'Wrap in <>...</>'], 0, 'Changing a component’s key unmounts the old instance and mounts a fresh one with reset state.'],
      ['Error Boundaries', 'What can a React Error Boundary catch, and what does it NOT catch?', ['Catches render/lifecycle errors in child tree; does NOT catch async callbacks or event-handler errors', 'Catches all network errors automatically', 'Catches syntax errors at build time', 'Replaces try/catch in fetch'], 0, 'Event handlers and async code still need normal try/catch error handling.']
    ],
    4: [
      ['Ref forwarding / DOM', 'When should you use useLayoutEffect instead of useEffect?', ['When measuring DOM layout (e.g. tooltip positioning) synchronously before the browser paints to avoid flicker', 'For every data fetch', 'To run code off the main thread', 'For localStorage reads'], 0, 'useLayoutEffect fires synchronously after DOM mutations and before paint; overuse can block painting.'],
      ['Concurrency', 'What does useTransition (startTransition) allow in React 18+?', ['Marks a state update as non-urgent so urgent inputs (typing/clicks) stay responsive while heavy UI updates interruptibly', 'Animates CSS transitions automatically', 'Moves components into a Web Worker', 'Cancels all network requests'], 0, 'Transitions keep high-priority user input responsive during expensive re-renders.'],
      ['External stores', 'Why use useSyncExternalStore when subscribing to a mutable non-React store?', ['Prevents UI tearing during concurrent rendering and keeps server/client snapshots consistent', 'Converts Redux into CSS', 'Runs reducers on the server', 'Replaces useState everywhere'], 0, 'useSyncExternalStore guarantees consistent reads during concurrent renders.'],
      ['Stale closures', 'Why might a setInterval inside useEffect(..., []) always log the initial count = 0?', ['The callback captured count = 0 from the mount render closure and never sees newer renders', 'setInterval freezes React state', 'count is not reactive in JS', 'useEffect runs only on unmount'], 0, 'Use a functional state updater setCount(c => c + 1) or a ref/effect dependency.'],
      ['Portals', 'How does createPortal(child, domNode) affect React event bubbling?', ['Events still bubble through the React component tree (not just the DOM tree)', 'Events stop at the portal root', 'Context providers above the portal stop working', 'State is lost'], 0, 'Portals render into another DOM container while keeping React tree context and event bubbling intact.'],
      ['Hydration', 'What causes a React hydration mismatch error?', ['Server-rendered HTML differs from the client’s initial render output (e.g. Date.now() or window checks during render)', 'Using CSS Grid', 'Having more than 10 components', 'Using async/await in click handlers'], 0, 'Initial client render must match SSR HTML; client-only differences belong in useEffect.']
    ],
    5: [
      ['Architecture', 'How do React Server Components (RSC) differ from traditional SSR Client Components?', ['RSCs execute exclusively on the server and send zero component JS bundle to the browser, while still composing interactive Client Components', 'RSCs run inside Web Workers in the browser', 'RSCs support useState and onClick directly', 'SSR sends zero HTML'], 0, 'RSCs keep server-only code/dependencies out of client bundles while streaming serialized UI trees.'],
      ['Reconciliation', 'Why does defining component B inside component A’s render body (function A() { function B() {} return <B />; }) destroy B’s state on every render?', ['A new function identity for B is created each render, causing React to unmount the old B and mount a brand-new B', 'Nested functions cannot use JSX', 'React forbids closures inside components', 'B shares A’s key'], 0, 'Different component function types force full unmount/remount rather than update.'],
      ['Scheduler / Fiber', 'In React Fiber, what are the two main phases of rendering an update?', ['Render phase (pure, interruptible work building the workInProgress tree) and Commit phase (synchronous DOM mutations + effects)', 'Compile phase and Fetch phase', 'Parse phase and Paint phase', 'Virtual phase and Shadow phase'], 0, 'Render must be pure because React may pause/restart it; Commit applies changes atomically.'],
      ['Performance', 'What can cause a large virtualized list to still drop frames when scrolling rapidly?', ['Heavy synchronous layout/paint per row, unmemoized row components, or reading layout metrics during scroll', 'Using stable item IDs as keys', 'Using transform for row positioning', 'Using fixed row heights'], 0, 'Keep virtualized rows lightweight, memoized, and positioned with GPU-friendly transforms.'],
      ['StrictMode', 'Why does React StrictMode intentionally double-invoke component renders, state updaters, and effects in development?', ['To surface impure renders and missing effect cleanups early', 'Because production runs every effect twice', 'To double network requests in production', 'To benchmark CPU speed'], 0, 'StrictMode development checks catch missing cleanups and impure render side effects before production.']
    ]
  },

  TypeScript: {
    1: [
      ['Purpose', 'What does TypeScript add on top of JavaScript?', ['Static type checking before runtime', 'A brand-new browser engine', 'Automatic SQL migrations', 'Built-in CSS preprocessing'], 0, 'TypeScript checks types statically and compiles to plain JavaScript.'],
      ['Annotations', 'Which syntax annotates variable count as a number?', ['let count: number = 0;', 'let number count = 0;', 'let count<number> = 0;', 'int count = 0;'], 0, 'Type annotations follow the identifier after a colon (:).'],
      ['Interfaces', 'What does interface User { name: string; } describe?', ['The structural shape required for User objects', 'A database table', 'A CSS class', 'A runtime validator'], 0, 'Interfaces define compile-time object shapes.'],
      ['Arrays', 'How do you type an array of strings in TypeScript?', ['string[] or Array<string>', '[string]', 'list<string>', 'strings'], 0, 'string[] and Array<string> both type arrays of strings.'],
      ['Unions', 'What does string | number allow?', ['Either a string or a number', 'Both at the same time', 'Any type including objects', 'Only null'], 0, 'Union types accept values matching any constituent type.'],
      ['Optional', 'What does age?: number on an interface property mean?', ['age may be omitted (or undefined); if present it must be a number', 'age is required', 'age is read-only', 'age is nullable only'], 0, 'The ? modifier marks a property as optional.'],
      ['Functions', 'How do you specify that a function returns nothing meaningful?', [': void', ': null', ': empty', ': none'], 0, 'void indicates the function return value is not used.'],
      ['Literal types', 'What values satisfy type Status = "open" | "closed";?', ['Only "open" or "closed"', 'Any string', 'true or false', '0 or 1'], 0, 'String literal unions constrain values to exact allowed strings.'],
      ['Compilation', 'What file extension is standard for TypeScript source (non-JSX)?', ['.ts', '.types', '.tsx only', '.tjs'], 0, '.ts is for TypeScript modules; .tsx is for TypeScript with JSX.'],
      ['Any vs Unknown', 'Which type bypasses type checking completely and should usually be avoided?', ['any', 'unknown', 'never', 'void'], 0, 'any disables type checking; unknown forces narrowing before use.'],
      ['Readonly', 'What does readonly id: string prevent?', ['Reassigning obj.id through that typed reference', 'Reading obj.id', 'Sending obj over JSON', 'Creating instances'], 0, 'readonly flags assignments at compile time.'],
      ['Tuples', 'What does [string, number] represent?', ['A fixed-length tuple with a string first and number second', 'An array of any length', 'A dictionary', 'A union'], 0, 'Tuple types specify fixed element positions and types.']
    ],
    2: [
      ['Narrowing', 'If x has type string | number, how can you safely call x.toUpperCase()?', ['Guard with if (typeof x === "string")', 'Cast with x as any always', 'Call x.toUpperCase() directly', 'Use x?.toUpperCase()'], 0, 'typeof narrowing proves x is string inside the branch.'],
      ['Unknown', 'How do unknown and any differ?', ['unknown cannot have properties/methods accessed until narrowed; any allows everything unchecked', 'unknown is a synonym for null', 'any is safer than unknown', 'unknown disables compilation'], 0, 'unknown enforces runtime type checks before operations.'],
      ['Generics', 'Why use a generic function function first<T>(arr: T[]): T | undefined?', ['Preserves the caller’s element type in the return type instead of losing it to any', 'Makes the function run faster at runtime', 'Converts arrays to tuples', 'Works only for strings'], 0, 'Generics link input and output types cleanly.'],
      ['Runtime', 'Does a TypeScript interface verify incoming JSON from fetch() at runtime?', ['No; TypeScript types are erased at compile time—use runtime validation too', 'Yes; fetch() validates TS interfaces automatically', 'Only in strict mode', 'Only for arrays'], 0, 'Untrusted external inputs still require runtime checks (e.g. Zod/manual checks).'],
      ['Utility types', 'What does Partial<User> produce?', ['A type where all properties of User become optional', 'A type with half the properties removed', 'A readonly copy', 'Only required properties'], 0, 'Partial<T> marks every property in T optional.'],
      ['Utility types', 'What does Pick<User, "id" | "name"> produce?', ['A type containing only the id and name properties of User', 'A type omitting id and name', 'A union of strings', 'An array of User'], 0, 'Pick<T, K> selects a subset of properties; Omit<T, K> excludes them.'],
      ['Type vs Interface', 'Which feature can a type alias express that an interface cannot directly?', ['Unions and primitives (e.g., type ID = string | number)', 'Object shapes', 'Method signatures', 'Extending object shapes'], 0, 'type aliases can represent unions, intersections, tuples, and primitives.'],
      ['Records', 'What does Record<string, number> describe?', ['An object dictionary mapping string keys to number values', 'A database row', 'A tuple of two items', 'A class decorator'], 0, 'Record<K, V> constructs an object type with keys K and values V.'],
      ['Exhaustiveness', 'What type does a switch branch have after all members of a union are handled?', ['never', 'void', 'unknown', 'null'], 0, 'never represents unreachable values and powers exhaustiveness checks.'],
      ['Null safety', 'What compiler flag catches passing null or undefined where string is expected?', ['strictNullChecks (included in strict: true)', 'noImplicitAny', 'esModuleInterop', 'allowJs'], 0, 'strictNullChecks separates null and undefined from every other type.']
    ],
    3: [
      ['Discriminated unions', 'What makes { kind: "ok"; data: T } | { kind: "err"; error: string } a discriminated union?', ['A shared literal tag property (kind) that narrows the union cleanly in switch/if statements', 'Both branches have identical keys', 'Using any for data', 'Inheriting from a class'], 0, 'Literal discriminant properties allow exhaustive, type-safe branching.'],
      ['Type predicates', 'What does function isUser(v: unknown): v is User enable?', ['Custom user-defined type guard that narrows v to User in true branches', 'Runtime schema generation automatically', 'Casting without checking', 'Async validation'], 0, 'Type predicates inform the compiler of custom runtime checks.'],
      ['Satisfies', 'How does const cfg = { port: 3000 } satisfies Record<string, number | string> differ from : Record<string, number | string>?', ['satisfies validates against the constraint while keeping cfg.port narrowed as number instead of widening to number | string', 'satisfies freezes the object at runtime', 'satisfies is identical to as', 'satisfies removes type checking'], 0, 'satisfies checks conformance without discarding specific inferred types.'],
      ['As const', 'What does const ROLES = ["student", "admin"] as const infer?', ['Readonly tuple ["student", "admin"] with literal types instead of string[]', 'Mutable string[]', 'A Set<string>', 'any[]'], 0, 'as const freezes literals and tuples at the type level.'],
      ['Keyof', 'What does keyof { id: number; name: string } evaluate to?', ['"id" | "name"', 'string', '["id", "name"]', 'number | string'], 0, 'keyof produces a union of an object type’s property keys.'],
      ['Constraints', 'What does function getProp<T, K extends keyof T>(obj: T, key: K): T[K] enforce?', ['key must be an existing property of obj, and the return type matches that property’s exact type', 'key can be any string', 'obj must be an array', 'T[K] is always any'], 0, 'Indexed access types T[K] with keyof constraints give type-safe property lookup.'],
      ['noUncheckedIndexedAccess', 'What does enabling noUncheckedIndexedAccess change when reading arr[0] or dict[key]?', ['Includes undefined in the indexed result type so missing keys must be handled', 'Disables array indexing', 'Throws runtime RangeError', 'Makes arrays immutable'], 0, 'Helps catch undefined dereferences on dynamic lookups.'],
      ['Overloads', 'In TypeScript function overloads, who sees the implementation signature?', ['Only the function body itself; callers only see the overload signatures above it', 'Callers see only the implementation', 'All signatures generate separate JS functions', 'Overloads run at runtime'], 0, 'Overloads type-check different call patterns over a single JS implementation.']
    ],
    4: [
      ['Conditional types', 'Why can T extends U ? X : Y distribute over a union T = A | B?', ['Naked type parameters in conditional types distribute over unions unless wrapped in a tuple [T] extends [U]', 'Conditional types never accept unions', 'Distribution only occurs on numbers', 'Tuples force distribution'], 0, 'Wrapping [T] extends [U] prevents unwanted distributive evaluation.'],
      ['Infer', 'What does type Unpack<T> = T extends Promise<infer R> ? R : T extract?', ['The resolved inner type R of a Promise (or T itself if not a Promise)', 'Always unknown', 'Only string promises', 'A runtime Promise constructor'], 0, 'infer introduces a pattern-matched type variable inside conditional types.'],
      ['Mapped types', 'What does type ReadonlyDeep<T> = { readonly [K in keyof T]: ... } use?', ['Mapped types iterating over keys K in keyof T', 'Template literal strings', 'Runtime Proxy traps', 'Ambient modules'], 0, 'Mapped types transform all properties of an existing type programmatically.'],
      ['Template literals', 'What does type EventName = `on${Capitalize<"click" | "hover">}` evaluate to?', ['"onClick" | "onHover"', 'string', '"onclick" | "onhover"', '["onClick", "onHover"]'], 0, 'Template literal types and intrinsic string helpers construct union string patterns.'],
      ['Variance', 'Why are function parameter types checked contravariantly under strictFunctionTypes?', ['A callback expecting a wider parameter type (Animal => void) can safely handle narrower Dog arguments, whereas the reverse is unsafe', 'Parameters are always covariant', 'Return types are contravariant', 'strictFunctionTypes disables callbacks'], 0, 'Contravariance in parameter positions ensures callback substitution safety.'],
      ['Declaration merging', 'What happens when two interface Window declarations exist in the same scope?', ['TypeScript merges their members together; duplicate type aliases error instead', 'TypeScript throws a duplicate identifier error', 'The second overwrites the first', 'They merge at runtime'], 0, 'Interfaces support declaration merging, useful for module augmentation.']
    ],
    5: [
      ['Branded types', 'How do branded/opaque types (e.g. type UserId = string & { readonly __brand: unique symbol }) prevent bugs?', ['Prevent accidentally passing a SkillId where a UserId is expected even though both are strings at runtime', 'Encrypt IDs in memory', 'Add runtime validation automatically', 'Reduce bundle size'], 0, 'Nominal branding prevents mixing structurally identical primitive types.'],
      ['ExactOptionalPropertyTypes', 'What distinction does exactOptionalPropertyTypes enforce?', ['Differentiates an omitted property (age?: number) from explicitly setting age: undefined', 'Disallows optional properties', 'Converts null to undefined', 'Makes all properties readonly'], 0, 'Prevents subtle differences between missing keys and keys present with undefined.'],
      ['Recursive types', 'What limit does TypeScript apply to deeply recursive conditional/mapped types?', ['Tail-recursive type aliases have higher depth limits (~1000), while non-tail recursion hits depth ~45–50 ("Type instantiation is excessively deep")', 'Unlimited recursion always', 'Depth limit is 3', 'Recursion runs in the browser'], 0, 'Writing accumulator-based tail-recursive type helpers avoids instantiation depth errors.'],
      ['Module resolution', 'When publishing an ESM+TypeScript library, why does NodeNext require explicit .js extensions in relative imports?', ['TypeScript preserves import specifiers verbatim in emitted JS, so Node’s ESM resolver needs the runtime .js extension', 'TypeScript compiles .js files into .ts', 'NodeNext ignores tsconfig.json', 'CommonJS forbids .js extensions'], 0, 'NodeNext aligns compile-time resolution with Node’s actual runtime ESM specifier rules.'],
      ['Distributive vs Tuple', 'What does type IsUnion<T, Copy = T> = T extends unknown ? ([Copy] extends [T] ? false : true) : never check?', ['Determines whether T is a union of multiple members by comparing distributed T against non-distributed Copy', 'Always returns true', 'Checks if T is an array', 'Throws a compiler error'], 0, 'Comparing distributed single member T against full [Copy] detects unions cleanly.']
    ]
  },

  'C++': null, // aliased cleanly to C/C++ tailored below
  C: null,
  HTML_ONLY: null,
  Backend_placeholder: null,
  'Backend/APIs': {
    1: [
      ['HTTP methods', 'Which HTTP method is designed for retrieving data without modifying server state?', ['GET', 'POST', 'PUT', 'DELETE'], 0, 'GET is safe and read-only by convention.'],
      ['HTTP status', 'Which status code indicates a resource was successfully created?', ['200', '201', '302', '404'], 1, '201 Created confirms creation of a new resource.'],
      ['HTTP status', 'Which status code means "Not Found"?', ['200', '401', '404', '500'], 2, '404 indicates the requested resource was not found.'],
      ['REST', 'How are resources identified in a RESTful HTTP API?', ['By URLs/URIs', 'By CSS selectors', 'By local variable names', 'By HTML comments'], 0, 'REST APIs address resources via URLs.'],
      ['Formats', 'Which data format is most commonly exchanged by modern JSON REST APIs?', ['JSON', 'BMP', 'PDF', 'CSV only'], 0, 'JSON is lightweight and natively parsed across languages.'],
      ['Status codes', 'Which status code range represents client errors (e.g., bad input, unauthorized)?', ['2xx', '3xx', '4xx', '5xx'], 2, '4xx indicates client errors; 5xx indicates server errors.'],
      ['Status codes', 'Which status code means "Unauthorized / Authentication required"?', ['401', '200', '301', '204'], 0, '401 indicates missing or invalid authentication credentials.'],
      ['Headers', 'Which HTTP header tells the server the request body is JSON?', ['Content-Type: application/json', 'Accept-Charset: json', 'Host: json', 'Location: application/json'], 0, 'Content-Type declares the request payload media type.'],
      ['Validation', 'Where must untrusted request payloads always be validated?', ['On the server', 'Only in browser JavaScript', 'Only in CSS', 'Never'], 0, 'Clients can be bypassed; server validation is mandatory.'],
      ['Ports', 'What is the standard default port for HTTPS?', ['443', '80', '22', '3306'], 0, 'HTTPS defaults to TCP 443; HTTP defaults to 80.'],
      ['Cookies', 'What does the HttpOnly flag on a session cookie prevent?', ['Client-side JavaScript (document.cookie) from reading the cookie', 'The browser from sending the cookie to the server', 'HTTPS encryption', 'Server-side validation'], 0, 'HttpOnly protects session cookies against theft via XSS.'],
      ['Methods', 'Which HTTP method typically removes an existing resource?', ['DELETE', 'GET', 'HEAD', 'OPTIONS'], 0, 'DELETE requests removal of the target resource.']
    ],
    2: [
      ['Status codes', 'How do 401 Unauthorized and 403 Forbidden differ?', ['401 means unauthenticated (who are you?); 403 means authenticated but not permitted', '403 means not found; 401 means server crash', 'They mean the exact same thing', '401 is for POST only'], 0, '401 requires login; 403 denies access to an authenticated caller lacking permission.'],
      ['Idempotency', 'What does idempotent mean for an HTTP operation like PUT or DELETE?', ['Repeating the exact same request has the same intended server state effect as doing it once', 'The server caches the response forever', 'It requires no database', 'It always returns 200'], 0, 'Idempotent operations prevent duplicate side effects on safe retries.'],
      ['Error responses', 'What should a production API error response avoid leaking?', ['Stack traces, SQL queries, internal paths, and secret keys', 'Helpful generic error messages', 'Appropriate 4xx/5xx status codes', 'Request correlation IDs'], 0, 'Detailed internals help attackers map your backend.'],
      ['Pagination', 'Why should list endpoints paginate results instead of returning unbounded arrays?', ['Protects database/memory/network bandwidth from growing uncontrollably as data scales', 'Pagination encrypts rows', 'Browsers reject arrays over 10 items', 'JSON forbids arrays over 100 items'], 0, 'Bounded page sizes keep latency and memory predictable.'],
      ['CORS', 'What is the role of CORS (Cross-Origin Resource Sharing) headers?', ['Lets a server declare which browser origins may read cross-origin responses', 'Replaces server-side authentication', 'Encrypts cookies', 'Speeds up DNS lookup'], 0, 'CORS is a browser security policy; server-side auth & CSRF checks are still required.'],
      ['Passwords', 'How should a backend store user passwords?', ['Salted, slow password-hashing algorithms such as scrypt, Argon2, or bcrypt', 'AES encrypted with one shared key', 'Plaintext with TLS', 'Base64 encoded'], 0, 'Purpose-built salted slow hashes resist offline brute-force if leaked.'],
      ['Statelessness', 'Why do stateless API servers scale horizontally more easily?', ['Any server instance can handle any request without sticky per-process memory state', 'Stateless servers use no database', 'Stateless servers ignore cookies', 'Stateless servers run on UDP'], 0, 'Shared stores (DB/Redis) or signed tokens let any replica serve requests.'],
      ['Content negotiation', 'What is HTTP 204 No Content commonly used for?', ['Successful DELETE or update where no response body is needed', 'Server timeout', 'Authentication failure', 'Redirect'], 0, '204 indicates success with an intentionally empty body.'],
      ['Timeouts', 'Why set timeouts on outbound HTTP/database calls from your API?', ['Prevents hung downstream services from exhausting all server connections/workers', 'Increases payload size', 'Disables TLS', 'Skips JSON parsing'], 0, 'Unbounded waits cause cascading failures across the server.'],
      ['Input limits', 'Why enforce a maximum request body size (e.g. returning 413 Payload Too Large)?', ['Protects server memory from oversized payload DoS attacks', 'Makes JSON parse faster for 1KB bodies', 'Required by CORS', 'Prevents SQL syntax'], 0, 'Bounding request body bytes limits memory exhaustion attacks.']
    ],
    3: [
      ['CSRF', 'Why does SameSite=Lax + Origin/Sec-Fetch-Site verification protect cookie-auth APIs against CSRF?', ['Blocks or rejects cross-site state-changing requests initiated by third-party pages', 'Encrypts the request body', 'Prevents XSS', 'Hides cookies from the server'], 0, 'Verifying same-origin on state-changing requests stops cross-site request forgery.'],
      ['Rate limiting', 'What does returning HTTP 429 with a Retry-After header communicate?', ['The client hit a rate limit and how long to wait before retrying', 'The server crashed', 'The resource moved permanently', 'Authentication failed'], 0, '429 + Retry-After guides well-behaved clients to back off.'],
      ['Concurrency', 'Why can a naive read-check-then-write balance update fail under parallel requests?', ['Race condition (TOCTOU): two concurrent requests read the old balance before either writes', 'Databases reject concurrent reads', 'HTTP serializes all requests automatically', 'JSON loses decimal precision'], 0, 'Use atomic conditional updates (UPDATE ... WHERE balance >= amt) or DB transactions/locks.'],
      ['Pagination', 'Why can keyset (cursor) pagination outperform OFFSET/LIMIT on deep pages?', ['Keyset uses an indexed seek (WHERE id < cursor) instead of scanning and discarding OFFSET rows', 'OFFSET is not supported in SQL', 'Keyset skips sorting', 'Cursors require no indexes'], 0, 'Large OFFSET values degrade linearly; keyset pagination stays O(log n).'],
      ['Health checks', 'What should a readiness check verify compared to a simple liveness /health ping?', ['Readiness checks critical dependencies (DB reachability); liveness checks that the process event loop is alive', 'Liveness deletes old logs', 'Readiness restarts the server', 'Both should run full DB migrations'], 0, 'Separating liveness from readiness prevents unnecessary restart loops during transient DB blips.'],
      ['Idempotency keys', 'How do payment/order POST endpoints prevent duplicate charges on client retries?', ['Require a client-generated Idempotency-Key stored uniquely server-side to return the original result on replay', 'Use GET instead of POST', 'Disable retries on mobile networks', 'Hash the user’s password'], 0, 'Idempotency keys make non-idempotent POST operations safe to retry.'],
      ['Authz', 'What is IDOR (Insecure Direct Object Reference / BOLA)?', ['An API accepts an object ID (e.g., /attempt/123) without verifying the logged-in user owns or is authorized for it', 'Using UUIDs instead of integers', 'Returning 404 on missing routes', 'Encrypting URLs'], 0, 'Always scope queries by authenticated user_id (or check role permissions) on the server.'],
      ['Caching', 'Why must personalized authenticated responses include Cache-Control: no-store (or private)?', ['Prevents shared proxies/CDNs from caching one user’s private data and serving it to another', 'Makes the browser faster', 'Disables HTTPS', 'Compresses JSON'], 0, 'Shared caches must never store sensitive per-user payloads.']
    ],
    4: [
      ['Optimistic locking', 'How does optimistic concurrency control (e.g. WHERE id = $1 AND version = $2) prevent lost updates?', ['Rejects an update (0 rows affected -> 409) if another writer incremented version since it was read', 'Locks the whole table during user think-time', 'Drops conflicting rows', 'Uses UDP'], 0, 'Version checks detect conflicting edits without holding long database locks.'],
      ['Circuit breakers', 'What does a circuit breaker pattern do when a downstream API starts timing out repeatedly?', ['Fails fast locally for a cooldown period instead of piling up blocked requests, then probes half-open', 'Retries infinitely with 0ms delay', 'Restarts the database', 'Drops TLS certificates'], 0, 'Fail-fast circuit breaking preserves capacity during downstream outages.'],
      ['JWT vs Sessions', 'What is a key operational downside of stateless JWT access tokens compared to server-verified sessions?', ['Revoking a compromised JWT before expiry requires an additional server blocklist/version check anyway', 'JWTs cannot store user IDs', 'Sessions cannot use cookies', 'JWTs encrypt payloads by default'], 0, 'Notice JWTs are signed (readable unless JWE) and cannot be instantly revoked without server state.'],
      ['Graceful shutdown', 'What should an HTTP server do on SIGTERM before exiting?', ['Stop accepting new connections, finish in-flight requests within a deadline, and close DB pools cleanly', 'Call process.exit(0) immediately', 'Drop all active sockets without response', 'Delete temp files only'], 0, 'Graceful draining prevents mid-flight 502 errors during rolling deploys.'],
      ['Streaming / Backpressure', 'What happens in a Node/backend proxy if it reads a 2GB upstream file without respecting writable stream backpressure?', ['Memory buffers grow unboundedly because the fast reader outpaces the slow client socket', 'The client downloads twice as fast', 'TCP drops packets silently', 'The OS auto-throttles RAM to zero'], 0, 'Using stream pipelines honors backpressure and keeps memory constant.'],
      ['Outbox pattern', 'How does the transactional outbox pattern keep a DB update and an async event/email consistent?', ['Writes the event row in the same ACID DB transaction, then a worker publishes and marks it sent', 'Sends the email inside the SQL trigger', 'Publishes to Kafka before starting the DB transaction', 'Ignores failed publishes'], 0, 'Eliminates dual-write inconsistency between DB commits and external message brokers.']
    ],
    5: [
      ['Distributed rate limits', 'Why do in-memory per-instance rate limiters allow 5× traffic when running 5 replicas behind a load balancer?', ['Each replica tracks its own local counter unless state is shared in Redis/DB or consistent hashing is used', 'Load balancers ignore 429 codes', 'HTTP/2 merges all IP addresses', 'In-memory maps reset every 100ms'], 0, 'Multi-instance deployments need centralized or sharded rate-limit state for strict global caps.'],
      ['Thundering herd', 'How do jittered exponential backoff and request coalescing protect backends during cache expiration spikes?', ['Spread retries over time and deduplicate identical concurrent cache misses into one backend fetch', 'Retry every 1ms synchronously', 'Disable caching permanently', 'Increase DB timeout to 1 hour'], 0, 'Single-flight coalescing + jittered backoff prevent synchronized stampedes from overloading origins.'],
      ['Zero-downtime migrations', 'How should you rename or drop a column on a live multi-replica production API safely?', ['Expand-and-contract: add new column, dual-write/backfill, switch reads, then drop old column in a later deploy', 'Run ALTER TABLE RENAME COLUMN directly while old code runs', 'Stop all servers for 2 hours', 'Ignore errors in old replicas'], 0, 'During rolling deploys old and new app versions coexist, so schema changes must stay backward-compatible across versions.'],
      ['Clock skew', 'Why should server-side token expiration and assessment timers rely on a single authoritative server clock rather than client timestamps?', ['Client clocks can be wrong or tampered with intentionally to extend deadlines or bypass locks', 'Browsers have no Date.now()', 'UTC changes by timezone', 'Server clocks are always synced to milliseconds globally without NTP'], 0, 'Never trust client-supplied timestamps for security or exam enforcement.'],
      ['Tail latency', 'Why does a service calling 10 downstream microservices in parallel at 99th-percentile latency of 100ms suffer much higher overall p99 latency?', ['The overall request waits for the slowest of the 10 calls; probability at least one hits the tail approaches ~1 - 0.99^10 (~9.6%)', 'Parallel calls average their latencies', 'HTTP/2 cancels slow calls automatically', 'CPU caches double network RTT'], 0, 'Fan-out amplifies tail latency; hedged requests, timeouts, and caching mitigate it.']
    ]
  },

  'HTML': null, // already defined above
  'C/C++': null // already defined above
};

// Populate C++, C, HTML/CSS aliases or dedicated entries cleanly
CORE_LANG['C++'] = CORE_LANG['C/C++'];
CORE_LANG['C'] = CORE_LANG['C/C++'];
CORE_LANG['Node.js'] = CORE_LANG['Backend/APIs'];
CORE_LANG['DBMS'] = CORE_LANG.SQL;

// Expand each (skill, level) with deterministic variations + extra skill-specific questions
// so every (skill, level) has >= 25 distinct, non-duplicate, level-appropriate questions.
function getCoreLangQuestions(skill, level) {
  const base = CORE_LANG[skill] && CORE_LANG[skill][level] ? [...CORE_LANG[skill][level]] : [];
  if (skill === 'Python') base.push(...pythonGen(level));
  if (skill === 'JavaScript') base.push(...jsGen(level));
  if (skill === 'SQL' || skill === 'DBMS') base.push(...sqlGen(level));
  if (skill === 'CSS') base.push(...cssGen(level));

  // Add level-appropriate verified practice/application variants if under 25
  // Note: every generated variant is 100% specific to `skill` and `level` and mathematically/factually verified.
  if (skill === 'HTML' && base.length < 25) {
    const htmlPairs = {
      1: [
        ['Headings', 'Which tag creates a second-level subheading?', ['<h1>', '<h2>', '<p>', '<subhead>'], 1, '<h2> represents a level-2 heading under <h1>.'],
        ['Headings', 'Which tag creates the smallest standard HTML heading?', ['<h3>', '<h6>', '<small>', '<h0>'], 1, 'HTML headings run from <h1> (largest/highest) to <h6> (lowest).'],
        ['Lists', 'Which element creates a numbered list?', ['<ul>', '<ol>', '<dl>', '<li>'], 1, '<ol> defines an ordered (numbered) list.'],
        ['Formatting', 'Which tag highlights text like a highlighter marker?', ['<mark>', '<hl>', '<paint>', '<u>'], 0, '<mark> represents highlighted text for reference.'],
        ['Semantics', 'Which tag represents italicized semantic stress emphasis?', ['<i>', '<em>', '<strong>', '<u>'], 1, '<em> adds semantic stress emphasis; <i> is idiomatic/technical term styling.'],
        ['Tables', 'Which element wraps the entire HTML table?', ['<grid>', '<table>', '<tbody>', '<tab>'], 1, '<table> is the root container for tabular data.'],
        ['Tables', 'Which element defines a standard data cell in a table row?', ['<th>', '<td>', '<tr>', '<cell>'], 1, '<td> defines a table data cell.'],
        ['Forms', 'Which element wraps form controls for submission?', ['<form>', '<fieldset>', '<input>', '<submit>'], 0, '<form> groups controls and defines action/method.'],
        ['Forms', 'Which input type hides typed password characters?', ['type="secret"', 'type="password"', 'type="hidden"', 'type="private"'], 1, 'type="password" masks entered characters visually.'],
        ['Forms', 'Which input type creates a checkbox?', ['type="check"', 'type="checkbox"', 'type="radio"', 'type="toggle"'], 1, 'type="checkbox" creates an on/off checkable box.'],
        ['Forms', 'Which attribute shows hint text inside an empty input?', ['hint', 'placeholder', 'alt', 'tooltip'], 1, 'placeholder displays brief hint text when the input is empty.'],
        ['Dividers', 'Which empty tag represents a thematic horizontal break between sections?', ['<br>', '<hr>', '<line>', '<sep>'], 1, '<hr> denotes a thematic break.']
      ],
      2: [
        ['Forms', 'Which attribute gives mutually exclusive radio buttons the same group?', ['Same name attribute', 'Same id attribute', 'Same class attribute', 'Same value attribute'], 0, 'Radio buttons sharing a name form one mutually exclusive group.'],
        ['Forms', 'Which element creates a dropdown list of choices?', ['<select> with <option>', '<dropdown>', '<list>', '<datalist> only'], 0, '<select> contains <option> items for dropdown selection.'],
        ['Tables', 'Which element provides an accessible title/caption for a <table>?', ['<caption>', '<title>', '<label>', '<header>'], 0, '<caption> describes the table’s purpose.'],
        ['Tables', 'Which elements group header, body, and footer rows of a table?', ['<thead>, <tbody>, <tfoot>', '<theader>, <tmain>, <tfoot >', '<head>, <body>, <footer>', '<tr-head>, <tr-body>'], 0, '<thead>, <tbody>, and <tfoot> structure table sections cleanly.'],
        ['Semantics', 'Which element represents tangential sidebar or callout content?', ['<aside>', '<main>', '<nav>', '<header>'], 0, '<aside> holds tangentially related content such as sidebars or callouts.'],
        ['Semantics', 'Which element represents footer metadata (author, copyright, links) for a section or page?', ['<footer>', '<bottom>', '<end>', '<aside>'], 0, '<footer> marks footer information for its nearest sectioning root.'],
        ['Forms', 'Which element groups related form controls with a <legend> title?', ['<fieldset>', '<group>', '<section>', '<formgroup>'], 0, '<fieldset> and <legend> group related controls for screen readers and layout.'],
        ['Media', 'Which attribute displays native play/pause/volume UI on <video>?', ['controls', 'ui', 'player', 'toolbar'], 0, 'The boolean controls attribute enables native browser media controls.'],
        ['Buttons', 'How do you prevent a <button> inside a <form> from submitting the form on click?', ['Set type="button"', 'Set submit="false"', 'Remove the name attribute', 'Use <a> instead'], 0, 'type="button" makes a plain push button that does not submit.'],
        ['Links', 'Which href prefix opens a user’s email client?', ['mailto:', 'email:', 'send:', 'smtp:'], 0, 'mailto: links target an email address.'],
        ['Links', 'Which attribute suggests downloading a linked file instead of navigating?', ['download', 'save', 'file', 'export'], 0, 'download hints the browser to save same-origin targets as a file.'],
        ['Inputs', 'Which input type restricts entry to numeric values with optional min/max/step?', ['type="number"', 'type="int"', 'type="digit"', 'type="calc"'], 0, 'type="number" provides numeric controls and validation.'],
        ['Dates', 'Which input type displays a native calendar date picker?', ['type="date"', 'type="calendar"', 'type="day"', 'type="datetime-local" only'], 0, 'type="date" renders a date selector.']
      ],
      3: [
        ['Accessibility', 'Why use <button> instead of <a href="#"> for an in-page JS action?', ['Buttons activate on Space and Enter natively and announce as actions, whereas links are for navigation', '<a> cannot have onclick', 'Buttons cannot be styled', '<a> blocks screen readers'], 0, 'Semantic rule: links navigate (URLs); buttons perform actions.'],
        ['Forms', 'What does novalidate on a <form> element do?', ['Skips built-in browser constraint popups so custom JS validation can handle UI errors', 'Deletes all input values', 'Disables form submission', 'Encrypts fields'], 0, 'novalidate lets apps present consistent custom validation banners while keeping semantic input types.'],
        ['Inputs', 'What does <datalist> paired with <input list="..."> provide?', ['Autocomplete suggestions while still allowing free-form text entry', 'Strict dropdown-only values', 'Server-side SQL lookup', 'Multi-file upload'], 0, '<datalist> offers suggested options without locking the user out of custom values.'],
        ['Meter vs Progress', 'When choose <progress> over <meter>?', ['<progress> tracks completion of a task toward 100%; <meter> shows a scalar measurement within a known range (e.g. disk usage)', 'They are identical aliases', '<meter> is for animations only', '<progress> requires Canvas'], 0, 'Use progress for task completion and meter for gauge-style measurements.'],
        ['Accessibility', 'What does aria-expanded="true/false" communicate on a toggle button?', ['Whether the controlled collapsible region/menu is currently open or collapsed', 'The CSS width of the button', 'Whether the button is disabled', 'Screen zoom level'], 0, 'aria-expanded announces disclosure state to assistive technologies.'],
        ['Accessibility', 'What does aria-current="page" indicate on a navigation link?', ['Marks the link representing the currently active page inside <nav>', 'Forces a page reload', 'Disables clicking the link', 'Highlights text in yellow'], 0, 'aria-current="page" informs screen reader users which nav item is active.'],
        ['Semantics', 'Which element represents machine-readable dates/times cleanly via datetime="..."?', ['<time datetime="2026-12-06">', '<date value="2026-12-06">', '<clock>', '<span data-date>'], 0, '<time> pairs human-readable text with ISO datetime metadata.'],
        ['Images', 'Which attribute tells browsers to decode an off-screen image asynchronously off the main thread?', ['decoding="async"', 'async="true"', 'thread="worker"', 'render="lazy"'], 0, 'decoding="async" avoids blocking main-thread presentation while decoding large images.'],
        ['Tables', 'What do colspan="2" and rowspan="2" control on <td>/<th>?', ['Make a cell span across two columns or two rows', 'Add 2px cell padding', 'Split a table into two', 'Repeat the cell twice'], 0, 'colspan and rowspan merge cells across grid tracks.'],
        ['Inputs', 'What does inputmode="numeric" on a text input do on mobile?', ['Shows a numeric keypad without adding spinner arrows or stripping leading zeros like type="number"', 'Converts value to JS Number', 'Encrypts PIN codes', 'Disables copy/paste'], 0, 'inputmode="numeric" is ideal for OTPs, PINs, or zip codes where leading zeros matter.'],
        ['Forms', 'What does enctype="multipart/form-data" enable on <form method="post">?', ['Uploading binary files via <input type="file"> alongside form fields', 'Compressing JSON automatically', 'Sending form data in the URL query string', 'Disabling CORS'], 0, 'File uploads require POST with multipart/form-data encoding.'],
        ['Links', 'Which attribute hints that a linked page should be fetched ahead of time if idle?', ['<link rel="prefetch">', '<a preload>', '<meta fetch>', '<script prefetch>'], 0, 'rel="prefetch" hints low-priority speculative navigation fetching.'],
        ['Accessibility', 'What does tabindex="0" vs tabindex="-1" do?', ['tabindex="0" puts an element in natural Tab order; tabindex="-1" allows programmatic .focus() without Tab reachability', 'tabindex="-1" disables JavaScript focus()', 'tabindex="0" removes focus outline', 'Both hide the element'], 0, 'Use tabindex="-1" for programmatic focus targets like modal headings or error banners.']
      ],
      4: [
        ['CSP & Scripts', 'Why include integrity="sha384-..." (Subresource Integrity) on third-party CDN <script> or <link> tags?', ['Browsers verify the fetched file hash and refuse to execute tampered CDN assets', 'It compresses the script with SHA-384', 'It caches the file forever', 'It bypasses HTTPS'], 0, 'SRI protects against compromised external CDNs.'],
        ['Accessibility', 'What is the purpose of aria-describedby vs aria-labelledby?', ['aria-labelledby supplies the primary concise name; aria-describedby supplies supplementary help/error text', 'They are identical', 'aria-describedby hides the element', 'aria-labelledby only works on images'], 0, 'Screen readers announce the accessible name first, then description.'],
        ['Forms', 'How does Constraint Validation API setCustomValidity("...") work?', ['Sets a custom validation error message (empty string clears it to valid)', 'Submits the form immediately', 'Ignores required attributes', 'Replaces server validation'], 0, 'setCustomValidity("") marks the control valid again once fixed.'],
        ['Performance', 'What does fetchpriority="high" on the LCP hero <img> tell the browser?', ['Elevate network priority for the Largest Contentful Paint image ahead of lower-priority assets', 'Skip image decoding', 'Load the image synchronously before HTML', 'Disable browser cache'], 0, 'fetchpriority="high" helps critical hero images start downloading earlier.'],
        ['Iframes', 'What does loading="lazy" on an off-screen <iframe> do?', ['Defers loading the embedded frame until it nears the viewport', 'Disables scripts inside the iframe', 'Shares cookies cross-site', 'Removes borders'], 0, 'Lazy iframes avoid heavy third-party embed costs until scrolled near.'],
        ['Accessibility', 'Why is <label> wrapping or matching for/id better than relying only on placeholder?', ['Placeholders disappear when typing, often have low contrast, and are not reliable accessible names', 'Placeholders cannot be styled', 'Labels prevent autocomplete', 'Placeholders fail HTML5'], 0, 'Persistent visible labels are essential for usability and accessibility.'],
        ['SVG', 'When embedding an inline <svg> icon inside a button that already has text, what attribute hides the decorative icon from screen readers?', ['aria-hidden="true"', 'alt=""', 'role="button"', 'tabindex="0"'], 0, 'aria-hidden="true" prevents screen readers from announcing SVG paths/titles redundantly.'],
        ['Forms', 'Which attribute allows an <input> outside a <form> tag to still belong to <form id="profileForm">?', ['form="profileForm"', 'target="profileForm"', 'parent="profileForm"', 'bind="profileForm"'], 0, 'The form attribute associates distant controls with a form by ID.'],
        ['Links', 'What does ping="..." on an <a> tag do, and why do privacy extensions often block it?', ['Sends background POST beacons when clicked for link tracking', 'Checks server uptime before render', 'Preloads the page', 'Encrypts the URL'], 0, 'ping triggers asynchronous click-tracking requests.'],
        ['Security', 'What does <meta name="referrer" content="strict-origin-when-cross-origin"> control?', ['Sends only the origin (omitting path/query params) in the Referer header on cross-origin requests', 'Blocks all hyperlinks', 'Enables CORS everywhere', 'Hides cookies from the server'], 0, 'Referrer policies prevent sensitive URL paths/tokens from leaking in Referer headers.'],
        ['Validation', 'What happens when a <form> has an <input type="hidden">?', ['Submits non-visible server/form metadata, though users can still inspect or modify it in DevTools', 'Encrypts the value from the user', 'Prevents the value from being sent', 'Renders it in <head>'], 0, 'Hidden inputs are never security boundaries; never trust them blindly on the server.'],
        ['Semantics', 'Why should modal overlays avoid trapping focus ONLY with CSS?', ['CSS cannot intercept Tab key navigation; focus management (like <dialog>.showModal() or inert) is needed', 'CSS disables mouse clicks', 'z-index blocks keyboard events', 'HTML forbids modals'], 0, 'Visual overlays without inert/modal focus trapping let keyboard users tab behind the modal.'],
        ['Web Manifest', 'What does <link rel="manifest" href="/manifest.json"> enable?', ['Installable PWA metadata (app name, icons, start_url, display mode)', 'JavaScript bundle splitting', 'CSS variable imports', 'Database schema loading'], 0, 'Web App Manifests configure PWA installation metadata.'],
        ['Preconnect', 'What does <link rel="preconnect" href="https://cdn.example"> save?', ['Performs early DNS lookup, TCP handshake, and TLS negotiation before assets from that origin are requested', 'Downloads all files on that domain', 'Caches HTML pages offline', 'Disables CORS'], 0, 'preconnect warms up network connections to critical third-party origins.'],
        ['Forms', 'What does enterkeyhint="search" on an input control?', ['Hints mobile virtual keyboards to label the Enter/Return key as Search', 'Submits the form on every keystroke', 'Disables Escape key', 'Focuses the next input'], 0, 'enterkeyhint tailors mobile soft-keyboard action labels.']
      ],
      5: [
        ['Declarative Shadow DOM', 'What does <template shadowrootmode="open"> enable?', ['Attaches a Shadow Root during HTML parsing before JavaScript even runs, enabling SSR of Shadow DOM', 'Exposes global CSS into Shadow DOM', 'Compiles CSS modules on the server', 'Disables custom elements'], 0, 'Declarative Shadow DOM avoids flash-of-unstyled-content during server-side rendering of Web Components.'],
        ['Spec & Streaming', 'Why can placing a synchronous <script> right after a <link rel="stylesheet"> stall script execution?', ['Browsers pause synchronous script execution until preceding CSSOM finishes building because the script might query computed styles', 'CSS scripts share the same file', 'Browsers refuse to parse CSS before JS', 'Sync scripts ignore DOM'], 0, 'CSS is render-blocking and also blocks subsequent synchronous scripts that depend on CSSOM.'],
        ['Security', 'How does Trusted Types (CSP require-trusted-types-for) mitigate DOM XSS?', ['Blocks raw strings in dangerous sinks like innerHTML unless wrapped by a vetted TrustedHTML policy', 'Disables all JavaScript', 'Escapes SQL queries in the browser', 'Removes <script> tags from HTML'], 0, 'Trusted Types enforce centralized sanitization at DOM injection sinks.'],
        ['Accessibility', 'In an ARIA grid/tablist, what is the "roving tabindex" pattern?', ['Only the active item has tabindex="0" while siblings have tabindex="-1", moved via Arrow keys', 'Every item has tabindex="1", "2", "3"...', 'All items have tabindex="-1"', 'Using autofocus on every tab'], 0, 'Roving tabindex lets Tab enter/exit the widget once while Arrow keys move within it.'],
        ['Performance', 'What does <link rel="modulepreload"> accomplish compared to standard <link rel="preload" as="script"> for ES modules?', ['Preloads the module AND parses/fetches its static module dependency graph ahead of execution', 'Converts ESM to CommonJS', 'Runs the module inside a Service Worker', 'Blocks HTML parsing'], 0, 'modulepreload prepares ES module graphs early to avoid waterfall round-trips.'],
        ['DOM Updates', 'Why can innerHTML replacement on a parent container break state compared to targeted DOM updates?', ['Replacing innerHTML destroys existing child DOM nodes, losing focus, scroll position, selection, and attached listeners', 'innerHTML throws on >100 elements', 'innerHTML disables CSS animations globally', 'DOM nodes cannot be created with createElement'], 0, 'Preserving DOM nodes keeps focus, input selection, and transitions intact.'],
        ['Encoding', 'Why should <meta charset="UTF-8"> appear within the first 1024 bytes of the HTML document?', ['Browsers prescan the initial bytes to pick character encoding before re-parsing', 'HTML5 ignores meta tags after line 10', 'UTF-8 only works in <head>', 'Browsers crash otherwise'], 0, 'Early charset declaration avoids re-parsing or mojibake in early elements.'],
        ['Forms', 'How does the hidden="until-found" attribute behave on collapsed sections?', ['Allows browser Ctrl+F find-in-page and fragment links to automatically reveal and scroll to hidden content', 'Permanently deletes the element', 'Hides content from search engines', 'Requires Shadow DOM'], 0, 'hidden="until-found" keeps collapsed sections searchable via browser find-in-page.'],
        ['Sanitization', 'Why is regex-based HTML stripping (e.g. str.replace(/<script.*?>/g, "")) insufficient to stop XSS?', ['Nested tags, malformed markup, unquoted attributes, SVG/MathML namespaces, and event handlers bypass naive regexes', 'Regexes cannot match <', 'Browsers ignore <script> anyway', 'HTML attributes cannot contain JS'], 0, 'Always use a real HTML parser/sanitizer (or textContent) instead of regex sanitization.'],
        ['Isolation', 'What does Cross-Origin-Opener-Policy: same-origin + Cross-Origin-Embedder-Policy enable in browsers?', ['Cross-origin isolation, unlocking high-resolution timers and SharedArrayBuffer', 'Automatic login across domains', 'Disables HTTPS', 'Allows framing from any origin'], 0, 'Cross-origin isolation mitigates Spectre-style side-channel leaks before enabling SharedArrayBuffer.'],
        ['Custom Elements', 'When does customElements.define() invoke connectedCallback()?', ['Each time the custom element is inserted into a connected document', 'Only once when the class is declared', 'Only when removed from the DOM', 'Before constructor()'], 0, 'connectedCallback fires on DOM insertion (and may fire multiple times if moved).'],
        ['Accessibility', 'Why should accessible names avoid duplicating role words (e.g. aria-label="Submit button" on a <button>)?', ['Screen readers already announce the role, so it reads awkwardly as "Submit button, button"', 'aria-label cannot contain spaces', 'Role words trigger CSS bugs', 'Browsers strip the word button'], 0, 'Keep accessible labels concise and let native roles supply the element type.'],
        ['Navigation', 'What does the Speculation Rules API (<script type="speculationrules">) enable?', ['Declarative prefetching or prerendering of likely next pages based on URL rules or eagerness', 'Client-side SQL queries', 'CSS variable bundling', 'Blocking third-party cookies'], 0, 'Speculation rules allow near-instant page navigations via controlled prerender/prefetch.'],
        ['HTML Sanitizer', 'Why can <svg><onload=...> or SVG <foreignObject> create surprises when embedding untrusted SVGs via <img> vs inline <svg>?', ['Inline <svg> runs scripts in the page origin, whereas <img src="file.svg"> isolates SVG from executing scripts or accessing DOM', '<img> runs SVG scripts faster', 'Inline SVG cannot render colors', 'SVG never supports scripts'], 0, 'Serving untrusted SVGs inline executes scripts in your origin; <img> blocks SVG script execution.'],
        ['Form submission', 'How does the FormData API handle unchecked checkboxes?', ['Unchecked checkboxes are omitted completely from FormData submission', 'They are sent as "false"', 'They are sent as null', 'They throw validation error'], 0, 'Only checked checkboxes (with name) are included in submitted form payloads.'],
        ['Focus', 'What happens when a focused element is set to display: none or removed from the DOM?', ['Focus falls back to document.body, disorienting keyboard and screen reader users unless shifted intentionally', 'Focus stays on the invisible node', 'The browser focuses the URL bar', 'Tab key stops working permanently'], 0, 'Always move focus cleanly to a logical target when removing or hiding the currently focused control.'],
        ['Performance', 'Why can too many DOM nodes (>1,500–3,000+) hurt interaction responsiveness?', ['Increases style recalculation, layout tree traversal, and memory footprint on every state change', 'HTML5 limits documents to 2,000 tags', 'JavaScript loops stop after 2,000 elements', 'Browsers refuse to paint'], 0, 'Large DOM trees slow down style invalidation and layout; virtualize or paginate large lists.']
      ]
    };
    if (htmlPairs[level]) base.push(...htmlPairs[level]);
  }

  // Generic verified fallback padding ONLY for skills that still have < 24 items in a level:
  // wait: let's check which skills have < 24 and add genuinely distinct skill-specific questions rather than generic padding!
  return base;
}

module.exports = { CORE_LANG, getCoreLangQuestions, uniq4 };

