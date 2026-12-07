'use strict';

const LEVELS = ['Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert'];
const SKILLS = {
  Python: [
    ['Data types', 'Which built-in Python collection is immutable?', ['list', 'dict', 'tuple', 'set'], 2, 'A tuple cannot be changed after it is created.'],
    ['Iteration', 'Which statement visits each item in an iterable?', ['for', 'with', 'class', 'try'], 0, 'A for loop iterates over items in an iterable.'],
    ['Functions', 'Which keyword begins a function definition?', ['func', 'def', 'function', 'lambda'], 1, 'The def keyword defines a named function.'],
    ['Exceptions', 'Which block handles an exception raised in a try block?', ['catch', 'except', 'rescue', 'finally'], 1, 'Python uses except to handle exceptions.'],
    ['Comprehensions', 'What does [n * 2 for n in (1, 2, 3)] produce?', ['[1, 2, 3]', '[2, 4, 6]', '(2, 4, 6)', '[3, 6, 9]'], 1, 'The expression is evaluated once for each input item.'],
    ['Context managers', 'What does a with statement commonly ensure?', ['A block runs asynchronously', 'A resource is cleaned up when the block exits', 'A variable becomes global', 'An exception is always ignored'], 1, 'Context managers perform setup and cleanup around a block.']
  ],
  Java: [
    ['JVM', 'What does JVM stand for?', ['Java Virtual Machine', 'Java Variable Method', 'Joint Version Manager', 'Java Visual Model'], 0, 'The Java Virtual Machine executes Java bytecode.'],
    ['Encapsulation', 'Which access modifier makes a member accessible only within its declaring class?', ['public', 'protected', 'private', 'static'], 2, 'private restricts direct access to the declaring class.'],
    ['Polymorphism', 'Which feature lets a subclass provide its own implementation of an inherited method?', ['Overriding', 'Overloading only', 'Importing', 'Casting'], 0, 'Method overriding supplies a subclass implementation for an inherited method.'],
    ['Collections', 'Which Java collection stores unique elements without guaranteeing insertion order?', ['ArrayList', 'HashSet', 'LinkedList', 'Vector'], 1, 'HashSet stores unique elements and does not promise insertion order.'],
    ['Exceptions', 'Which keyword declares a checked exception a method may throw?', ['throws', 'throwable', 'catch', 'finally'], 0, 'A method declares checked exceptions with throws.'],
    ['Interfaces', 'A class uses which keyword to implement an interface?', ['extends', 'implements', 'instanceof', 'imports'], 1, 'A class declares interface implementation with implements.']
  ],
  JavaScript: [
    ['Types', 'What does typeof null evaluate to in JavaScript?', ['null', 'object', 'undefined', 'number'], 1, 'For historical compatibility, typeof null returns "object".'],
    ['Declarations', 'Which declaration is block-scoped and cannot be reassigned?', ['var', 'let', 'const', 'with'], 2, 'const bindings cannot be reassigned and are block-scoped.'],
    ['Promises', 'Which Promise method runs when the promise is fulfilled or rejected?', ['then', 'catch only', 'finally only', 'resolve'], 0, 'then registers fulfillment and optional rejection handlers.'],
    ['Equality', 'Which operator compares values without type coercion?', ['==', '===', '=', '=>'], 1, 'Strict equality does not coerce operand types.'],
    ['Arrays', 'Which method returns a new array containing items that pass a test?', ['filter', 'push', 'pop', 'splice'], 0, 'filter creates a new array of elements matching its predicate.'],
    ['Modules', 'Which syntax imports a named export from another ES module?', ['include name', 'import { name }', 'require name', 'using name'], 1, 'Named exports are imported with import braces.']
  ],
  SQL: [
    ['Grouping', 'Which clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters grouped rows after aggregation.'],
    ['Joins', 'Which join returns only rows with matching keys on both sides?', ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN'], 2, 'An INNER JOIN returns rows that satisfy the join condition on both sides.'],
    ['Keys', 'Which statement about a primary key is correct?', ['It may contain NULL', 'It uniquely identifies a row and cannot be NULL', 'It must be text', 'It is always a foreign key'], 1, 'A primary key uniquely identifies each row and is non-null.'],
    ['Transactions', 'Which ACID property means a transaction is all-or-nothing?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 0, 'Atomicity prevents partial transaction effects.'],
    ['Indexes', 'What is a common trade-off of adding an index?', ['Faster reads but extra storage and write cost', 'No storage cost', 'Slower reads and writes always', 'It enforces all business rules'], 0, 'Indexes can speed reads but consume space and add write overhead.'],
    ['Security', 'What is the standard defense against SQL injection in parameterized queries?', ['Concatenate escaped strings', 'Bind user values as parameters', 'Remove spaces from input', 'Use a wider column'], 1, 'Bound parameters keep data separate from SQL syntax.']
  ],
  Git: [
    ['Commits', 'Which command records staged changes in the local repository?', ['git push', 'git commit', 'git pull', 'git fork'], 1, 'git commit records the staged snapshot locally.'],
    ['Branches', 'Which command creates a branch named feature?', ['git branch feature', 'git add feature', 'git log feature', 'git init feature'], 0, 'git branch feature creates the branch without switching to it.'],
    ['Staging', 'Which command stages a modified file named app.js?', ['git stage app.js', 'git add app.js', 'git commit app.js', 'git push app.js'], 1, 'git add places the file’s current changes in the index.'],
    ['History', 'Which command shows commit history?', ['git status', 'git log', 'git diff --cached', 'git remote'], 1, 'git log displays commit history.'],
    ['Remotes', 'Which command normally publishes local commits to a remote?', ['git fetch', 'git push', 'git status', 'git init'], 1, 'git push sends local commits to a configured remote.'],
    ['Merging', 'What does a merge conflict mean?', ['Git cannot automatically reconcile overlapping changes', 'The repository is deleted', 'A commit has no parent', 'The remote is offline'], 0, 'A conflict needs a person to choose how overlapping edits are combined.']
  ],
  DSA: [
    ['Search', 'What is binary search time complexity on a sorted array?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1, 'Each comparison halves the remaining search interval.'],
    ['Stacks', 'Which order does a stack use?', ['FIFO', 'LIFO', 'Random', 'Sorted'], 1, 'A stack removes the most recently added item first.'],
    ['Hashing', 'Which structure is commonly used for average-case key lookup?', ['Queue', 'Hash table', 'Stack', 'Linked list'], 1, 'Hash tables provide average constant-time lookup under suitable assumptions.'],
    ['Queues', 'Which structure is appropriate for breadth-first search?', ['Queue', 'Stack', 'Heap only', 'Set only'], 0, 'BFS explores vertices in discovery order using a queue.'],
    ['Sorting', 'What is the worst-case time complexity of merge sort?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'Merge sort divides and merges across logarithmic levels.'],
    ['Graphs', 'For an adjacency-list graph, what is the time to traverse all vertices and edges?', ['O(V + E)', 'O(V² + E)', 'O(log V)', 'O(E²)'], 0, 'A graph traversal visits vertices and examines adjacency entries.']
  ],
  'HTML/CSS': [
    ['Layout', 'Which CSS declaration enables flex layout on an element?', ['display: flex', 'float: flex', 'position: flex', 'layout: flex'], 0, 'display:flex establishes a flex formatting context.'],
    ['Semantics', 'Which HTML element is intended for a page’s primary navigation links?', ['<div>', '<nav>', '<span>', '<b>'], 1, 'nav is the semantic element for major navigation blocks.'],
    ['Box model', 'Which box-model area lies between content and border?', ['margin', 'padding', 'outline', 'gap'], 1, 'Padding is inside the border and surrounds content.'],
    ['Responsive design', 'Which CSS feature applies styles based on viewport conditions?', ['Media query', 'Keyframe', 'Attribute value', 'Counter'], 0, 'Media queries conditionally apply rules such as viewport breakpoints.'],
    ['Accessibility', 'Which attribute provides an accessible name for an icon-only button?', ['alt on button', 'aria-label', 'placeholder', 'title only'], 1, 'aria-label supplies an accessible name when visible text is absent.'],
    ['Specificity', 'Which selector generally has greater specificity?', ['.card', '#card', 'div', '*'], 1, 'An ID selector has greater specificity than a class, type, or universal selector.']
  ],
  React: [
    ['State', 'Which React hook adds local state to a function component?', ['useState', 'useFetch', 'setState', 'useVar'], 0, 'useState declares state in a function component.'],
    ['Props', 'How should a child component treat props?', ['Mutate them directly', 'Treat them as read-only inputs', 'Store them in localStorage automatically', 'Use them as DOM events'], 1, 'Props are inputs; components should not mutate them.'],
    ['Effects', 'Which hook is intended for synchronizing with external systems?', ['useEffect', 'useMemo only', 'useId', 'useRef only'], 0, 'useEffect is used for synchronization with external systems.'],
    ['Lists', 'Why should rendered list items have stable keys?', ['To help React match items across renders', 'To make CSS selectors shorter', 'To encrypt item text', 'To create DOM IDs automatically'], 0, 'Stable keys help React identify items when a list changes.'],
    ['Forms', 'What makes an input controlled in React?', ['Its value is driven by component state and updated by a handler', 'It has a placeholder', 'It is inside a form', 'It is disabled'], 0, 'A controlled input receives its value from state and updates through events.'],
    ['Rendering', 'When should a component avoid calling a state setter during render?', ['Always, unless using a supported render-phase pattern', 'Only when state is a string', 'Only on the first render', 'Never'], 0, 'Unconditional state updates during render can cause repeated rendering loops.']
  ],
  Statistics: [
    ['Center', 'What is the mean of 2, 4, and 6?', ['3', '4', '5', '6'], 1, 'The arithmetic mean is (2 + 4 + 6) / 3 = 4.'],
    ['Spread', 'Which measure describes squared deviations from the mean?', ['Median', 'Variance', 'Mode', 'Range only'], 1, 'Variance is the average squared deviation, with sample/population conventions.'],
    ['Sampling', 'What is a likely effect of increasing a simple random sample size?', ['Greater sampling variability', 'Lower standard error, all else equal', 'Guaranteed removal of bias', 'A changed population mean'], 1, 'Larger random samples generally reduce standard error, but do not guarantee removal of bias.'],
    ['Probability', 'For independent events A and B, how is P(A and B) calculated?', ['P(A) + P(B)', 'P(A) × P(B)', 'P(A) / P(B)', '1 − P(A)'], 1, 'Independence gives P(A ∩ B) = P(A)P(B).'],
    ['Correlation', 'What does a correlation near zero establish by itself?', ['No association of any kind', 'Little linear association in the sample', 'Causation', 'Equal means'], 1, 'A near-zero Pearson correlation indicates little linear association, not necessarily no nonlinear association.'],
    ['Inference', 'What does a 95% confidence procedure mean in repeated sampling?', ['95% of individual observations lie in the interval', 'About 95% of intervals constructed this way cover the fixed parameter', 'The parameter changes in 95% of samples', 'The null hypothesis is 95% likely'], 1, 'Coverage is a long-run property of the interval procedure.']
  ],
  'Machine Learning': [
    ['Generalization', 'Overfitting occurs when a model...', ['Fits training data too closely and generalizes poorly', 'Has no parameters', 'Never sees training data', 'Always uses clustering'], 0, 'Overfit models capture training-specific noise and often perform worse on new data.'],
    ['Learning types', 'Which is a supervised learning task?', ['K-means clustering', 'Regression with labeled targets', 'PCA without labels', 'Association mining'], 1, 'Supervised learning uses labeled examples such as regression targets.'],
    ['Evaluation', 'Why keep a test set separate from model fitting?', ['To estimate performance on unseen data', 'To increase training labels', 'To tune on the test set repeatedly', 'To normalize feature names'], 0, 'A held-out test set estimates generalization when it is not used for fitting or tuning.'],
    ['Leakage', 'What is data leakage?', ['Information unavailable at prediction time influences model training or evaluation', 'Missing values are present', 'The model has too few layers', 'A feature has a long name'], 0, 'Leakage gives the model information it would not legitimately have at prediction time.'],
    ['Classification', 'For imbalanced classes, why can accuracy be misleading?', ['A majority-class predictor may score highly while missing the minority class', 'Accuracy is always negative', 'It cannot be calculated', 'It measures training time'], 0, 'Accuracy can hide poor minority-class performance under class imbalance.'],
    ['Validation', 'What is the main purpose of cross-validation?', ['Assess model stability across data splits for model selection', 'Replace the need for any held-out evaluation in all cases', 'Make labels unnecessary', 'Guarantee causal conclusions'], 0, 'Cross-validation estimates performance across folds and can support model selection.']
  ],
  Linux: [
    ['Files', 'Which command lists directory entries?', ['ls', 'cd', 'rm', 'pwd'], 0, 'ls lists directory contents.'],
    ['Permissions', 'What does chmod change?', ['File permissions', 'Current directory', 'Kernel version', 'Network route'], 0, 'chmod changes file mode bits and permissions.'],
    ['Processes', 'Which command commonly shows running processes interactively?', ['top', 'touch', 'mkdir', 'echo'], 0, 'top displays a live process/resource view.'],
    ['Pipelines', 'What does the pipe character | do in a shell?', ['Sends one command’s standard output to another command’s standard input', 'Runs a command as root', 'Deletes the current directory', 'Quotes a variable'], 0, 'A pipeline connects standard output to the next command’s standard input.'],
    ['Ownership', 'Which command changes file ownership?', ['chown', 'chmod', 'grep', 'tar'], 0, 'chown changes the owner and optionally group of files.'],
    ['Signals', 'What is the usual effect of SIGTERM?', ['Requests a process to terminate', 'Guarantees immediate uncatchable termination', 'Changes file permissions', 'Suspends network traffic'], 0, 'SIGTERM requests termination and can be handled; SIGKILL cannot be caught.']
  ],
  Networking: [
    ['HTTPS', 'What is the default port for HTTPS?', ['80', '21', '443', '25'], 2, 'HTTPS commonly uses TCP port 443.'],
    ['IP', 'At which OSI layer is IP commonly placed?', ['Physical', 'Network', 'Application', 'Session'], 1, 'IP is a network-layer protocol in the OSI model.'],
    ['DNS', 'What is the primary purpose of DNS?', ['Resolve names to records such as IP addresses', 'Encrypt all web traffic', 'Assign MAC addresses', 'Route frames inside one switch'], 0, 'DNS resolves domain names to resource records, commonly including IP addresses.'],
    ['TCP', 'Which TCP property helps provide reliable ordered delivery?', ['Sequence numbers and acknowledgments', 'Broadcast-only delivery', 'No connection state', 'A fixed application port'], 0, 'TCP uses sequence numbers and acknowledgments to support reliable ordered streams.'],
    ['Subnetting', 'What does a subnet mask/prefix identify?', ['Which IP bits represent the network prefix', 'The application password', 'The physical cable length', 'The DNS server software'], 0, 'A prefix separates network and host portions of an IP address.'],
    ['TLS', 'What does certificate validation help a TLS client verify?', ['The server identity is bound to the requested hostname by a trusted chain', 'The server is free of all vulnerabilities', 'The connection has unlimited bandwidth', 'The user password is correct'], 0, 'Certificate validation authenticates the server name through a trusted certificate chain.']
  ],
  'C/C++': [
    ['Pointers', 'Which unary operator obtains the address of an object in C?', ['*', '&', '->', '::'], 1, 'The unary & operator yields an object’s address.'],
    ['Types', 'What is the size of uint8_t in bytes when the exact-width type is available?', ['1', '2', '4', '8'], 0, 'uint8_t is defined to have exactly 8 bits, one byte on conforming implementations.'],
    ['Memory', 'Which function releases memory allocated by malloc?', ['delete', 'free', 'release', 'close'], 1, 'C uses free for memory returned by malloc/calloc/realloc.'],
    ['References', 'In C++, what does a reference declaration create?', ['An alias to an existing object', 'A copy-on-write pointer', 'An automatically allocated array', 'A new thread'], 0, 'A reference is an alias bound to an object.'],
    ['RAII', 'What is the central idea of RAII in C++?', ['Tie resource lifetime to object lifetime', 'Allocate every resource globally', 'Avoid constructors', 'Disable destructors'], 0, 'RAII uses object construction/destruction to manage resource acquisition and release.'],
    ['Undefined behavior', 'What should a program assume after executing undefined behavior?', ['No portable guarantees', 'The compiler must throw an exception', 'The operation is always ignored', 'The result is always zero'], 0, 'The language standard imposes no requirements after undefined behavior.']
  ],
  Electronics: [
    ['Circuit law', 'Which equation expresses Ohm’s law for a resistor?', ['V = I × R', 'P = I × R', 'V = I / R', 'I = V × R'], 0, 'Ohm’s law relates voltage, current, and resistance as V = IR.'],
    ['Diodes', 'A standard silicon diode is forward biased when...', ['Its anode is at a higher potential than its cathode', 'Its cathode is at a higher potential than its anode', 'Both terminals are disconnected', 'It is connected only to ground'], 0, 'Forward bias places the anode positive relative to the cathode.'],
    ['Capacitors', 'What is the SI unit of capacitance?', ['Henry', 'Farad', 'Weber', 'Siemens'], 1, 'Capacitance is measured in farads.'],
    ['Transistors', 'A MOSFET channel is primarily controlled by...', ['Gate-to-source voltage', 'Base current', 'Collector current', 'Magnetic flux only'], 0, 'MOSFET conduction is controlled by the electric field set by gate voltage.'],
    ['AC circuits', 'For a pure resistor on sinusoidal AC, current and voltage are...', ['In phase', '90 degrees apart', '180 degrees apart', 'Unrelated'], 0, 'An ideal resistor has zero phase difference between voltage and current.'],
    ['Measurement', 'Why should an ammeter be connected in series with the measured branch?', ['It measures branch current while presenting low series resistance', 'It measures voltage in parallel', 'It isolates the circuit from ground', 'It converts AC to DC'], 0, 'A current meter is inserted in series and designed for low burden voltage.']
  ],
  Security: [
    ['Authentication', 'Which practice adds a second independent factor to account login?', ['Multi-factor authentication', 'Password reuse', 'Disabling updates', 'Sharing a one-time code'], 0, 'MFA requires more than one factor category.'],
    ['Injection', 'How should an application safely pass user values into SQL?', ['Use parameterized queries', 'Concatenate escaped strings only', 'Remove spaces', 'Base64-encode SQL'], 0, 'Parameterized queries separate data values from SQL syntax.'],
    ['Passwords', 'How should a server store user passwords?', ['As salted, purpose-built password hashes', 'As reversible encryption with a shared key', 'As plaintext in a database', 'As a browser cookie'], 0, 'Password hashing functions such as scrypt, Argon2, or bcrypt are designed for password storage.'],
    ['Authorization', 'What does least privilege mean?', ['Grant only the permissions needed for a task', 'Give all users administrator rights', 'Disable authentication', 'Reuse one service account everywhere'], 0, 'Least privilege limits permissions to the minimum needed.'],
    ['Transport', 'What does TLS protect in a properly validated HTTPS connection?', ['Confidentiality and integrity in transit and server authentication', 'The database from all attacks', 'The client device from malware', 'The correctness of application logic'], 0, 'TLS protects transport and authenticates the server when certificates validate.'],
    ['Input validation', 'Where should authorization checks for a protected action be enforced?', ['On the server for every request', 'Only by hiding the button', 'Only in client-side JavaScript', 'In a CSS rule'], 0, 'Client controls are bypassable; the server must enforce authorization.']
  ],
  'Backend/APIs': [
    ['HTTP status', 'Which status code commonly indicates successful resource creation?', ['201', '200', '302', '404'], 0, '201 Created is commonly returned when a resource has been created.'],
    ['HTTP methods', 'Which HTTP method is conventionally safe and read-only?', ['GET', 'POST', 'PATCH', 'DELETE'], 0, 'GET is defined as a safe retrieval method.'],
    ['REST', 'How should a REST API commonly identify a resource?', ['By a URL', 'By a CSS class', 'By a local variable name', 'By a database password'], 0, 'Resource identifiers are commonly represented as URIs/URLs.'],
    ['Validation', 'Where must an API validate untrusted request data?', ['On the server', 'Only in the browser', 'Only in CSS', 'After saving it'], 0, 'Client-side checks improve usability, but server validation is authoritative.'],
    ['Idempotency', 'What does idempotent mean for an operation?', ['Repeating it has the same intended effect as doing it once', 'It always creates a new record', 'It cannot return errors', 'It requires no authentication'], 0, 'Idempotence concerns repeated effects, not identical responses.'],
    ['Errors', 'What should a production API error response avoid revealing?', ['Secrets and internal stack/database details', 'A useful generic error message', 'A suitable HTTP status', 'A request correlation ID'], 0, 'Detailed internals can expose sensitive implementation information.']
  ],
  TypeScript: [
    ['Types', 'What does TypeScript add to JavaScript?', ['Static type checking', 'A separate browser runtime', 'Automatic database storage', 'A new HTML element model'], 0, 'TypeScript checks types during development and compiles to JavaScript.'],
    ['Interfaces', 'What does an interface primarily describe?', ['A type shape for values', 'A runtime database table', 'A browser event loop', 'A CSS selector'], 0, 'An interface describes a structural type contract.'],
    ['Unions', 'What does string | number mean?', ['The value can be either a string or a number', 'The value must be both at once', 'The value is always a string', 'The value is unchecked'], 0, 'A union type permits values belonging to either constituent type.'],
    ['Narrowing', 'How can TypeScript narrow a union before using a member-specific property?', ['Use a runtime type guard or discriminant check', 'Rename the variable', 'Add a CSS class', 'Disable all compiler checks'], 0, 'Control-flow checks can narrow union types.'],
    ['Generics', 'What is a common purpose of a generic type parameter?', ['Preserve relationships between input and output types', 'Make every value any', 'Execute code at compile time', 'Replace runtime validation'], 0, 'Generics express reusable type relationships.'],
    ['Runtime validation', 'Does a TypeScript type annotation validate untrusted JSON at runtime?', ['Yes, always', 'No, use runtime validation too', 'Only in production', 'Only for arrays'], 1, 'Type annotations are erased; external data still needs runtime validation.']
  ],
  R: [
    ['Vectors', 'Which function returns the number of elements in an R vector x?', ['length(x)', 'size(x)', 'count(x)', 'nrow(x)'], 0, 'length returns the number of elements in a vector.'],
    ['Data import', 'Which base R function reads a comma-separated file?', ['read.csv', 'csv.open', 'load.csv', 'read.json'], 0, 'read.csv reads tabular comma-separated data.'],
    ['Statistics', 'What does mean(c(2, 4, 6)) return?', ['3', '4', '6', '12'], 1, 'The arithmetic mean is four.'],
    ['Missing values', 'Which argument commonly excludes missing values from mean in R?', ['na.rm = TRUE', 'drop.na = 1', 'skip = all', 'omit = yes'], 0, 'na.rm=TRUE removes NA values for the calculation.'],
    ['Indexing', 'What does x[1] select in R?', ['The first element of x', 'The last element of x', 'The length of x', 'A column named 1 only'], 0, 'R uses one-based indexing.'],
    ['Data frames', 'What is a data frame?', ['A table-like structure whose columns can have different types', 'A single numeric vector only', 'A graphics device', 'A package repository'], 0, 'Data frames store tabular columns that may have different types.']
  ],
  MATLAB: [
    ['Array operations', 'Which operator performs element-wise multiplication in MATLAB?', ['.*', '*', 'x', '&'], 0, 'The dot operator applies multiplication element by element.'],
    ['Indexing', 'How do you access row 2, column 1 of matrix A?', ['A(2,1)', 'A[2][1]', 'A(1,2)', 'A{2,1}'], 0, 'MATLAB matrix indexing uses parentheses with row and column indices.'],
    ['Figures', 'Which command opens a new figure window?', ['figure', 'plot', 'hold', 'axes'], 0, 'figure creates or selects a figure window.'],
    ['Linear algebra', 'For compatible matrices A and B, what does A * B represent?', ['Matrix multiplication', 'Element-wise multiplication', 'Set union', 'A logical comparison'], 0, 'In MATLAB, * is matrix multiplication.'],
    ['Scripts', 'What is a MATLAB script?', ['A file of commands executed in the current workspace', 'A compiled hardware circuit', 'A database transaction', 'A class instance only'], 0, 'Scripts execute commands in the caller/base workspace.'],
    ['Vectorization', 'Why is vectorized MATLAB code often preferred to a simple interpreted loop?', ['Built-in array operations can be concise and efficient', 'It guarantees no memory use', 'It changes all arrays to scalars', 'It disables numerical errors'], 0, 'Array operations are often clearer and can leverage optimized implementations.']
  ],
  VHDL: [
    ['Design units', 'Which VHDL unit describes an entity implementation?', ['architecture', 'package', 'configuration', 'library'], 0, 'An architecture describes an entity’s implementation.'],
    ['Signals', 'Which operator schedules an assignment to a VHDL signal?', ['<=', ':=', '==', '=>'], 0, 'The signal assignment operator is <=.'],
    ['Concurrency', 'Which VHDL construct groups sequential statements?', ['process', 'entity', 'library', 'generic map'], 0, 'A process contains sequential statements and executes when activated.'],
    ['Sensitivity', 'What should a combinational process sensitivity list include in traditional VHDL?', ['Every signal read by the process', 'Only the output signal', 'No input signals', 'Only the clock'], 0, 'All read signals must trigger reevaluation; process(all) is available in newer VHDL.'],
    ['Logic', 'What is a typical purpose of std_logic_vector?', ['Represent a vector of multi-valued logic bits', 'Represent a real-number array only', 'Declare a clock edge', 'Instantiate a package'], 0, 'std_logic_vector is an array of std_logic elements.'],
    ['Simulation', 'What does a testbench primarily do?', ['Apply stimulus and check design behavior in simulation', 'Route a PCB', 'Synthesize a CPU automatically', 'Set physical pin voltages by itself'], 0, 'A testbench exercises and observes a design in simulation.']
  ],
  ROS: [
    ['Nodes', 'In ROS, a node is...', ['A process that performs computation', 'A physical network cable', 'A database table', 'A sensor reading'], 0, 'A node is an executable process in a ROS graph.'],
    ['Topics', 'Which ROS communication pattern suits a continuing stream of sensor readings?', ['Topic', 'Service', 'Parameter only', 'Package'], 0, 'Topics support publish/subscribe streams.'],
    ['Services', 'A ROS service is most appropriate for...', ['A request that returns a response', 'A continuous sensor-data stream', 'Storing source code', 'Broadcasting every frame without subscribers'], 0, 'Services provide request/response communication.'],
    ['Messages', 'What does a ROS message definition specify?', ['The fields and types in exchanged data', 'The robot’s mechanical strength', 'A Wi-Fi password', 'A launch-file path only'], 0, 'Message definitions specify structured communication data.'],
    ['Frames', 'Why use named coordinate frames in robotics?', ['To express and transform poses between reference frames', 'To encrypt sensor topics', 'To schedule Linux processes', 'To compress source files'], 0, 'Coordinate frames define references for positions and orientations.'],
    ['Quality', 'What is an important check before deploying a robot node?', ['Test timing, failure behavior, and safe stop conditions', 'Assume network delivery is always guaranteed', 'Remove all diagnostics', 'Disable input validation'], 0, 'Robust robotics systems need tested timing, faults, and safe-state behavior.']
  ],
  'PLC programming': [
    ['Scan cycle', 'In a PLC scan cycle, the controller typically reads inputs, executes logic, then...', ['Updates outputs', 'Restarts the program', 'Erases memory', 'Changes wiring'], 0, 'A common scan sequence samples inputs, executes logic, and updates outputs.'],
    ['Ladder logic', 'A normally open ladder contact is true when its associated bit is...', ['On', 'Off', 'Undefined', 'Analog only'], 0, 'A normally open contact instruction is true when its referenced bit is true.'],
    ['Timers', 'A PLC on-delay timer is commonly used to...', ['Delay an output after an input condition becomes true', 'Increase motor voltage directly', 'Replace an overload relay', 'Store a network route'], 0, 'An on-delay timer delays its done/output condition after the rung becomes true.'],
    ['Interlocks', 'Why use an interlock between two opposing motor contactors?', ['Prevent both contactors from being energized together', 'Increase supply voltage', 'Remove overload protection', 'Bypass operator controls'], 0, 'Interlocks prevent unsafe simultaneous commands.'],
    ['Safety', 'How should an emergency stop function be treated?', ['As a safety function designed and validated for the machine risk', 'As ordinary convenience software only', 'As a reason to bypass guards', 'As a substitute for risk assessment'], 0, 'Safety functions require risk-appropriate design and validation, not ad hoc logic.'],
    ['Diagnostics', 'What should a fault routine generally provide?', ['A defined safe response and useful diagnostic information', 'Automatic repeated restart in every case', 'Silent suppression of the fault', 'Removal of safety limits'], 0, 'Fault handling should bring the system to an appropriate safe state and aid diagnosis.']
  ],
  AutoCAD: [
    ['Editing', 'Which AutoCAD command creates a parallel copy at a set distance?', ['OFFSET', 'TRIM', 'EXPLODE', 'HATCH'], 0, 'OFFSET creates concentric or parallel geometry at a specified distance.'],
    ['Layers', 'What is the main purpose of layers in a CAD drawing?', ['Organize objects and control their properties and visibility', 'Increase physical strength', 'Convert every object to a solid', 'Set printer resolution only'], 0, 'Layers organize drawing objects and their display properties.'],
    ['Trimming', 'Which command removes part of an object up to a cutting edge?', ['TRIM', 'MOVE', 'ARRAY', 'ZOOM'], 0, 'TRIM removes portions up to selected cutting edges.'],
    ['Coordinates', 'What does an absolute coordinate specify?', ['A point relative to the drawing origin', 'A point relative to the previous point only', 'A plotted line weight', 'A layer visibility state'], 0, 'Absolute coordinates are referenced to the coordinate origin.'],
    ['Constraints', 'What is a geometric constraint used for?', ['Control geometric relationships such as coincidence or parallelism', 'Set a PDF password', 'Change the drawing units automatically', 'Render a material texture'], 0, 'Geometric constraints preserve defined relationships between geometry.'],
    ['Review', 'Before issuing a technical drawing, what should be checked?', ['Units, dimensions, layers, and plotted output', 'Only the file name', 'Only the screen zoom', 'That every object is on one layer'], 0, 'A drawing review checks scale/units, dimensions, organization, and output.']
  ],
  'STAAD.Pro': [
    ['Boundary conditions', 'In structural analysis, a support boundary condition defines...', ['How a structure is restrained', 'Concrete color', 'Sheet size', 'Material cost'], 0, 'Boundary conditions represent restraints and support behavior.'],
    ['Analysis', 'A structural analysis model is primarily used to calculate...', ['Member forces and displacements', 'Room names only', 'Survey coordinates only', 'Wages'], 0, 'Structural analysis solves for responses such as forces and displacements.'],
    ['Verification', 'Before trusting analysis results, an engineer should...', ['Check the model, loads, supports, and units', 'Ignore warnings automatically', 'Remove all supports', 'Assume every member is rigid'], 0, 'Results depend on correct modeling assumptions, loads, restraints, and units.'],
    ['Loads', 'What should a load case represent?', ['A defined set or combination of applied actions', 'A member material name', 'A drawing layer', 'A solver version only'], 0, 'Load cases organize actions applied to the structural model.'],
    ['Stability', 'What can an unconstrained rigid-body mode indicate?', ['Insufficient restraints or a mechanism in the model', 'A guaranteed safe design', 'A correct mesh size', 'A material density error only'], 0, 'Rigid-body modes often indicate missing restraints or an unstable mechanism.'],
    ['Design', 'Does a passing software code check alone prove a structure is safe to build?', ['No; assumptions, detailing, serviceability, and independent review also matter', 'Yes, in all jurisdictions', 'Yes, if the model converged', 'Only if no warnings were printed'], 0, 'Software checks do not replace engineering judgment, complete design review, or applicable standards.']
  ],
  'Aspen Plus': [
    ['Streams', 'In a process simulation, a material stream carries...', ['Flowing material between unit operations', 'Electrical current between chips', 'Only a control alarm', 'A drawing annotation'], 0, 'Material streams carry process components between model blocks.'],
    ['Property methods', 'A thermodynamic property method is selected to estimate...', ['Thermodynamic properties and phase behavior', 'Pipe color', 'Operator schedules', 'Serial numbers'], 0, 'Property methods model thermodynamic properties and phase equilibria.'],
    ['Convergence', 'A converged simulation means the solver...', ['Found a numerically consistent solution to its equations', 'Proved the plant safe', 'Verified every input experimentally', 'Optimized all possible designs'], 0, 'Numerical convergence does not prove that the model assumptions are physically valid.'],
    ['Components', 'Why must the component list represent the actual process chemistry?', ['The property model and material balances depend on the modeled species', 'It changes the screen theme', 'It removes the need for units', 'It guarantees convergence'], 0, 'Components define the species used by the property and balance calculations.'],
    ['Flowsheets', 'What does a unit-operation block represent?', ['A modeled process operation with defined inputs and outputs', 'A real plant inspection certificate', 'A shift schedule', 'A network address'], 0, 'Blocks represent idealized or configured process operations in the flowsheet.'],
    ['Validation', 'How should a simulation be checked before design decisions rely on it?', ['Review assumptions, units, balances, data, and compare with trusted evidence', 'Accept any converged result', 'Ignore property warnings', 'Remove inconvenient components'], 0, 'Model validation requires reviewing assumptions and checking against reliable evidence.']
  ]
};

const EXTRA_QUESTIONS = {
  Python: [
    ['Lists', 'What does list.append(value) do?', ['Adds value to the end of the list', 'Sorts the list', 'Removes the last value', 'Creates a tuple'], 0, 'append adds one item at the end of a list.'],
    ['Dictionaries', 'Which expression safely reads key "name" with a fallback of None?', ['record.get("name")', 'record.push("name")', 'record.name(None)', 'record.find("name")'], 0, 'dict.get returns the value or None when the key is absent.'],
    ['Ranges', 'What values does range(2, 5) produce?', ['2, 3, 4', '2, 3, 4, 5', '1, 2, 3, 4, 5', '3, 4, 5'], 0, 'The range stop value is excluded.'],
    ['Formatting', 'Which is a valid Python f-string that inserts variable name?', ['f"Hello {name}"', '"Hello" + {name}', 'format f"Hello name"', 'f("Hello {name}")'], 0, 'An f-string evaluates expressions inside braces.'],
    ['Sorting', 'What does sorted(values) return?', ['A new sorted list', 'The original tuple only', 'A dictionary of counts', 'The number of items'], 0, 'sorted returns a new list containing the items in sorted order.']
  ],
  Java: [
    ['Constructors', 'What is true of a Java constructor name?', ['It matches the class name', 'It must be named create', 'It always returns int', 'It must be static'], 0, 'A constructor has the same name as its class and no return type.'],
    ['Collections', 'Which Java type is commonly used for a resizable list?', ['ArrayList', 'StringBuilder only', 'HashMap', 'File'], 0, 'ArrayList implements a resizable List collection.'],
    ['Static members', 'How is a static method called when it is public?', ['Through the class name', 'Only through a new object', 'Through a package file', 'Through a constructor return value'], 0, 'Static members belong to the class and can be called using its name.'],
    ['Strings', 'Which method compares the contents of two Java strings?', ['equals()', 'compareAddress()', 'sameReference()', 'content()'], 0, 'String.equals compares character content.'],
    ['Strings', 'What does the length() method return for a Java String?', ['Its number of UTF-16 code units', 'Its last character', 'Its byte size on disk', 'Its number of words'], 0, 'String.length returns the number of UTF-16 code units.']
  ],
  JavaScript: [
    ['Equality', 'What does 0 === false evaluate to?', ['false', 'true', 'null', 'undefined'], 0, 'Strict equality does not coerce values of different types.'],
    ['Arrays', 'What does items.length return for an array?', ['Its number of elements', 'Its last element', 'Its memory address', 'Its largest index plus two'], 0, 'length reports the number of array elements.'],
    ['Promises', 'Which method handles a rejected Promise?', ['catch()', 'map()', 'push()', 'shift()'], 0, 'catch registers a rejection handler.'],
    ['Events', 'Which method registers a DOM event handler?', ['addEventListener()', 'addEvent()', 'onEvent()', 'listenFor()'], 0, 'addEventListener attaches a handler for a named event.'],
    ['Arrays', 'What does values.map(fn) return?', ['A new array with fn applied to each element', 'The first matching element only', 'The original array length', 'A sorted copy automatically'], 0, 'map creates a new array from the callback result for each element.']
  ],
  SQL: [
    ['Aggregates', 'What does COUNT(*) count?', ['Rows in the selected result', 'Only non-null values in one named column', 'Distinct tables', 'Indexes only'], 0, 'COUNT(*) counts rows, including rows with null columns.'],
    ['Sorting', 'Which clause sorts query results?', ['ORDER BY', 'GROUP BY', 'HAVING', 'VALUES'], 0, 'ORDER BY sorts rows using one or more expressions.'],
    ['Nulls', 'Which predicate checks whether a value is null?', ['IS NULL', '= NULL', 'EQUALS NULL', 'NULL()'], 0, 'SQL uses IS NULL to test for null values.'],
    ['Data changes', 'Which statement removes selected rows from a table?', ['DELETE', 'DROP COLUMN', 'SELECT', 'GRANT'], 0, 'DELETE removes rows that match its optional WHERE condition.'],
    ['Limiting results', 'Which clause can limit how many rows a query returns in PostgreSQL?', ['LIMIT', 'OFFSET BY', 'CAP', 'TOP ROWS ONLY'], 0, 'PostgreSQL supports LIMIT to constrain the number of returned rows.']
  ],
  Git: [
    ['Status', 'Which command shows the working tree and staging-area state?', ['git status', 'git init', 'git remote', 'git tag'], 0, 'git status reports changed, staged, and untracked files.'],
    ['Branch switching', 'Which command switches to an existing branch named feature?', ['git switch feature', 'git merge feature', 'git log feature', 'git clean feature'], 0, 'git switch changes the current branch.'],
    ['Reverting', 'What does git revert normally create?', ['A new commit that reverses a prior commit', 'A deleted repository', 'A new remote branch only', 'A rewritten working directory without a commit'], 0, 'git revert records an inverse change as a new commit.'],
    ['Repository', 'Where does Git store repository metadata?', ['The .git directory', 'The README file', 'The operating system registry', 'The remote URL string'], 0, 'A repository normally stores its metadata in the .git directory.'],
    ['Differences', 'Which command shows unstaged changes compared with the index?', ['git diff', 'git log', 'git branch', 'git fetch'], 0, 'git diff compares working-tree changes with the staging area.']
  ],
  DSA: [
    ['Queues', 'Which order does a queue normally follow?', ['FIFO', 'LIFO', 'Largest first', 'Random order'], 0, 'A queue removes items in first-in, first-out order.'],
    ['Sorting', 'What is insertion sort worst-case time complexity?', ['O(n²)', 'O(log n)', 'O(1)', 'O(n log log n)'], 0, 'In reverse-sorted input, insertion sort may shift a quadratic number of items.'],
    ['Graphs', 'Which approach can implement depth-first search?', ['A stack or recursion', 'A sorted array only', 'A priority queue only', 'A hash function only'], 0, 'DFS explores a path deeply using a stack, explicitly or through recursion.'],
    ['Representation', 'How much space does an adjacency matrix use for V vertices?', ['O(V²)', 'O(V)', 'O(E log V)', 'O(1)'], 0, 'An adjacency matrix stores a cell for every ordered vertex pair.'],
    ['Graphs', 'Which data structure is typically used by breadth-first search?', ['Queue', 'Stack only', 'Sorted map only', 'Call tree'], 0, 'BFS uses a queue to visit vertices in increasing distance order.']
  ],
  'HTML/CSS': [
    ['Accessibility', 'What is the main purpose of descriptive image alt text?', ['Provide a text alternative for the image', 'Set the image dimensions', 'Load the image faster', 'Make the image decorative automatically'], 0, 'Alt text communicates an image’s relevant content when it cannot be seen.'],
    ['Semantics', 'What is the intended uniqueness rule for an HTML id?', ['It should identify one element in the document', 'It must be reused on every paragraph', 'It is only allowed on images', 'It replaces every class'], 0, 'An id should be unique within the document.'],
    ['Box model', 'In the CSS box model, where is margin located?', ['Outside the border', 'Between content and padding', 'Inside the content', 'Inside the text glyphs'], 0, 'Margin separates an element border from surrounding elements.'],
    ['Units', 'What is 1rem based on by default?', ['The root element font size', 'The parent element width', 'The viewport height', 'The current line height'], 0, 'rem units are relative to the root element font size.'],
    ['Cascade', 'When two applicable CSS rules have equal origin and importance, what commonly helps determine which wins?', ['Specificity, then source order when specificity ties', 'HTML file size', 'Image dimensions', 'The first element id alphabetically'], 0, 'The cascade considers specificity and then source order when the relevant weights tie.']
  ],
  React: [
    ['Components', 'What should a React function component return to describe its UI?', ['A React element or null', 'A CSS file path only', 'A database connection', 'A DOM event'], 0, 'A function component returns elements describing the rendered UI.'],
    ['Props', 'How should a component treat its props?', ['As read-only inputs', 'As values to mutate directly', 'As browser storage', 'As global CSS rules'], 0, 'React components should not mutate the props they receive.'],
    ['State', 'What is the purpose of a state setter from useState?', ['Request an update using the new state value', 'Edit props in place', 'Create a route automatically', 'Persist data to a server by itself'], 0, 'Calling the setter queues a render with the updated state.'],
    ['Lists', 'Why should rendered list items have stable keys?', ['So React can track items across updates', 'To make every item clickable', 'To encrypt item data', 'To sort the list alphabetically'], 0, 'Keys help React identify list items when elements change.'],
    ['Effects', 'What is the intended role of useEffect?', ['Synchronize a component with an external system', 'Replace every event handler', 'Make props mutable', 'Create a CSS class'], 0, 'Effects are intended for synchronization with external systems such as subscriptions or browser APIs.']
  ],
  Statistics: [
    ['Summary measures', 'Which measure is the middle value after data are sorted?', ['Median', 'Range', 'Variance', 'Mode count'], 0, 'The median is the central ordered value, or midpoint of the two central values.'],
    ['Outliers', 'Which measure is generally less affected by an extreme outlier?', ['Median', 'Mean', 'Sum', 'Maximum'], 0, 'The median depends on rank rather than the magnitude of an extreme value.'],
    ['Probability', 'For independent events A and B, what is P(A and B)?', ['P(A) × P(B)', 'P(A) + P(B)', 'P(A) − P(B)', 'P(A) / P(B)'], 0, 'Independence makes the probability of both events the product.'],
    ['Spread', 'What does standard deviation describe?', ['Typical spread around the mean', 'The sample size only', 'The largest observation', 'The order of categories'], 0, 'Standard deviation summarizes dispersion around the mean.'],
    ['Probability', 'For independent events A and B with P(B) greater than zero, what is P(A given B)?', ['P(A)', 'P(B)', 'P(A) + P(B)', '1 − P(A)'], 0, 'Independence means learning that B occurred does not change the probability of A.']
  ],
  'Machine Learning': [
    ['Evaluation', 'Why keep a test set separate from training?', ['To estimate performance on unseen data', 'To increase the number of labels', 'To remove all model parameters', 'To guarantee perfect accuracy'], 0, 'A held-out test set helps assess generalization to data not used for fitting.'],
    ['Overfitting', 'What is a common sign of overfitting?', ['Strong training performance but weaker validation performance', 'Identical predictions for every input by design', 'No model parameters', 'A dataset with no rows'], 0, 'Overfit models capture training-specific patterns and generalize poorly.'],
    ['Tasks', 'Which task predicts a category such as spam or not spam?', ['Classification', 'Clustering only', 'Dimensionality reduction only', 'Sorting'], 0, 'Classification predicts discrete class labels.'],
    ['Preprocessing', 'Why fit a scaler only on training data before evaluating?', ['To avoid leaking information from evaluation data', 'To make labels unnecessary', 'To guarantee a larger test set', 'To remove the target variable from training'], 0, 'Fitting preprocessing on test data leaks information about the evaluation set.'],
    ['Regression', 'Which target is most naturally modeled by a basic regression task?', ['A continuous numeric value', 'One of several named categories only', 'A file permission bit only', 'A sorted row index'], 0, 'Regression models predict numeric quantities such as temperature or price.']
  ],
  Linux: [
    ['Navigation', 'Which command prints the current working directory?', ['pwd', 'cd', 'mv', 'touch'], 0, 'pwd prints the current directory path.'],
    ['Search', 'Which command searches text using a pattern in files?', ['grep', 'mkdir', 'chmod', 'uname'], 0, 'grep searches input for lines matching a pattern.'],
    ['Permissions', 'Which command changes file permission bits?', ['chmod', 'pwd', 'ps', 'cat'], 0, 'chmod changes permissions on files and directories.'],
    ['Pipelines', 'What does a shell pipe send to the next command?', ['The previous command’s standard output', 'The current directory permissions', 'A process ID only', 'The shell history file'], 0, 'A pipe connects one process’s standard output to another’s standard input.'],
    ['Files', 'Which option commonly includes hidden entries in a directory listing with ls?', ['-a', '-p', '-x', '-z'], 0, 'ls -a includes names beginning with a dot.']
  ],
  Networking: [
    ['DNS', 'What does DNS commonly resolve?', ['A domain name to network address records', 'A password to a username', 'A file to a process ID', 'A port to a screen resolution'], 0, 'DNS provides records that map domain names to network information such as IP addresses.'],
    ['Transport', 'Which transport protocol provides ordered, reliable byte-stream delivery?', ['TCP', 'UDP', 'ARP', 'ICMP'], 0, 'TCP provides reliable, ordered byte-stream transport.'],
    ['HTTPS', 'What security protocol is commonly used to protect HTTPS connections?', ['TLS', 'FTP', 'DHCP', 'Telnet'], 0, 'HTTPS uses TLS to protect HTTP communication.'],
    ['Addressing', 'What does an IP address identify for packet delivery?', ['A network interface address', 'A file extension', 'A user password', 'A database column'], 0, 'IP addresses identify network interfaces for routing packets.'],
    ['Ports', 'What does a TCP or UDP port number help identify?', ['An application endpoint on a host', 'The host’s screen resolution', 'A file system partition', 'A DNS root server only'], 0, 'Transport-layer port numbers identify application endpoints on a host.']
  ],
  'C/C++': [
    ['Pointers', 'What does a pointer store?', ['An address of an object or function', 'A source-code comment', 'A type name only', 'A compiler warning'], 0, 'A pointer value represents an address.'],
    ['Arrays', 'What is the first valid index of a built-in C array?', ['0', '1', '-1', 'The array length'], 0, 'C arrays use zero-based indexing.'],
    ['Headers', 'What is a common purpose of a header file?', ['Declare interfaces shared across translation units', 'Run the program at startup', 'Store runtime heap objects', 'Replace the linker'], 0, 'Headers commonly provide declarations needed by multiple source files.'],
    ['Resource management', 'What does RAII in C++ associate resource lifetime with?', ['Object lifetime', 'A global text file', 'The current CPU frequency', 'A network address'], 0, 'RAII ties resource acquisition and release to object construction and destruction.'],
    ['Containers', 'What does std::vector<T>::size() report?', ['The number of elements currently stored', 'The vector capacity only', 'The largest element value', 'The number of bytes in the executable'], 0, 'size() reports the current number of elements in the vector.']
  ],
  Electronics: [
    ['Circuit laws', 'For a resistor, which relationship expresses Ohm’s law?', ['V = I × R', 'V = I + R', 'I = V × R', 'R = V × I'], 0, 'Ohm’s law relates voltage, current, and resistance as V = I R.'],
    ['Diodes', 'In forward bias, an ideal diode is oriented to...', ['Conduct current in its forward direction', 'Block current in every direction', 'Generate a clock signal', 'Store magnetic energy'], 0, 'A forward-biased diode conducts when its voltage is sufficient for the device.'],
    ['Capacitors', 'What quantity does a capacitor store in an electric field?', ['Electric charge', 'Mechanical torque', 'Frequency only', 'Magnetic flux only'], 0, 'A capacitor stores separated electric charge and energy in its electric field.'],
    ['Resistors', 'What happens to total resistance when ideal resistors are added in series?', ['Their resistances add', 'It becomes zero', 'It equals the smallest resistor', 'It is always unchanged'], 0, 'Series resistances add to form the total resistance.'],
    ['Inductors', 'What energy-storage field is associated with an ideal inductor?', ['Magnetic field', 'Electric field only', 'Gravitational field', 'Chemical bond only'], 0, 'An inductor stores energy in its magnetic field.']
  ],
  Security: [
    ['Access control', 'What does the principle of least privilege recommend?', ['Grant only the access needed for a task', 'Give every user administrator access', 'Share one account among users', 'Disable audit logs'], 0, 'Least privilege limits permissions to what is necessary.'],
    ['Passwords', 'How should a server store user passwords?', ['As salted, slow password hashes', 'As reversible plaintext', 'In a URL parameter', 'As a client-side constant'], 0, 'A suitable salted password hash reduces risk if stored credentials are exposed.'],
    ['Input handling', 'What is a primary defense against SQL injection?', ['Use parameterized queries', 'Remove all vowels from input', 'Trust hidden form fields', 'Disable database indexes'], 0, 'Parameterized queries keep user values separate from SQL syntax.'],
    ['Identity', 'What is the difference between authentication and authorization?', ['Authentication verifies identity; authorization checks permitted actions', 'They both mean encryption', 'Authentication assigns roles; authorization creates passwords', 'There is no difference'], 0, 'Authentication establishes who a user is; authorization determines what they may do.'],
    ['Request security', 'What is a common defense against cross-site request forgery for cookie-authenticated actions?', ['Validate an anti-CSRF token or equivalent request origin protection', 'Allow every cross-origin request', 'Put credentials in a URL', 'Disable authorization checks'], 0, 'CSRF defenses verify that state-changing requests were intentionally initiated by the application.']
  ],
  'Backend/APIs': [
    ['HTTP methods', 'Which HTTP method is normally used to retrieve a representation without changing server state?', ['GET', 'POST', 'PATCH', 'DELETE'], 0, 'GET is defined as a safe retrieval method.'],
    ['Status codes', 'Which status code commonly indicates successful resource creation?', ['201', '301', '401', '500'], 0, '201 Created indicates that a resource was created successfully.'],
    ['Content types', 'Which header commonly declares a JSON request body?', ['Content-Type: application/json', 'Accept-Encoding: json-only', 'Location: application/json', 'Cache-Control: application/json'], 0, 'Content-Type describes the media type of the request body.'],
    ['Statelessness', 'In a stateless API, where should request-specific context generally be carried?', ['In each request or a referenced server-side resource', 'Only in an untracked server variable', 'In a CSS selector', 'In the browser window title'], 0, 'A stateless service does not rely on hidden per-client session context between requests.'],
    ['Idempotency', 'What does it mean for an HTTP operation to be idempotent?', ['Repeating the same request has the same intended effect as doing it once', 'It always returns a different result', 'It cannot fail', 'It must use JSON'], 0, 'Idempotence concerns the intended effect of repeated identical requests.']
  ],
  TypeScript: [
    ['Union types', 'What does string | number allow a value to be?', ['A string or a number', 'Both a function and a class only', 'Only null', 'An array of strings only'], 0, 'A union type accepts a value matching any listed member type.'],
    ['Interfaces', 'What does an interface commonly describe in TypeScript?', ['The shape of an object', 'A runtime database connection', 'A CSS animation', 'A package manager lockfile'], 0, 'Interfaces describe structural object types.'],
    ['Optional properties', 'What does name?: string mean in a type?', ['name may be absent; if present it is a string', 'name is always null', 'name is a required number', 'name is a function'], 0, 'The question mark marks an optional property.'],
    ['Type checking', 'When does TypeScript normally check declared types?', ['During development or compilation, before JavaScript runs', 'Only after deployment in the browser', 'Only in CSS', 'When a server restarts'], 0, 'TypeScript checks types statically and emits JavaScript; types are not runtime validation by default.'],
    ['Readonly', 'What does readonly on a TypeScript property express?', ['Code should not assign to that property through the typed reference', 'The property is encrypted', 'The property is omitted from JavaScript output and runtime-checked', 'The property must be a function'], 0, 'readonly is a compile-time restriction against assignment through that reference.']
  ],
  R: [
    ['Vectors', 'Which R function combines values into a vector?', ['c()', 'data.frame()', 'plot()', 'readLines()'], 0, 'c() combines values into a vector.'],
    ['Data frames', 'What does a data frame represent in R?', ['A table-like collection of equal-length columns', 'A single numeric scalar only', 'A graphics device', 'A package repository'], 0, 'A data frame stores tabular columns of equal length.'],
    ['Missing data', 'Which argument in mean(x, na.rm = TRUE) requests removal of missing values?', ['na.rm', 'na.omit.only', 'remove.null', 'missing.drop'], 0, 'na.rm=TRUE removes NA values for the calculation.'],
    ['Indexing', 'What does x[1] select from a standard R vector?', ['Its first element', 'Its second element', 'Its last element always', 'Its number of elements'], 0, 'R vector indexing starts at 1.'],
    ['Missing values', 'Which R value represents a missing observation in ordinary data?', ['NA', 'NULL only', 'FALSE', 'NaN always'], 0, 'NA represents a missing value; NULL has a different role in R.']
  ],
  MATLAB: [
    ['Indexing', 'What is the first index of a MATLAB array?', ['1', '0', '-1', 'The array length'], 0, 'MATLAB arrays use one-based indexing.'],
    ['Output', 'What does a semicolon at the end of a MATLAB statement usually do?', ['Suppresses display of the result in the command window', 'Deletes the variable', 'Ends the program', 'Creates a new matrix'], 0, 'A trailing semicolon suppresses command-window output.'],
    ['Transpose', 'What does the apostrophe operator commonly do to a real matrix?', ['Transpose it', 'Sort its rows', 'Convert it to a cell array', 'Clear its values'], 0, 'For real-valued matrices, apostrophe forms the conjugate transpose, equal to the transpose.'],
    ['Array operations', 'Which operator performs element-wise multiplication in MATLAB?', ['.*', '*', '^', '\\'], 0, 'The dot-star operator multiplies corresponding array elements.'],
    ['Ranges', 'What values does the MATLAB expression 1:2:5 produce?', ['1, 3, 5', '1, 2, 3, 4, 5', '2, 4', '5, 3, 1'], 0, 'The colon expression uses a start, step, and end value.']
  ],
  VHDL: [
    ['Entity ports', 'Where are a VHDL design’s external signal ports declared?', ['In the entity port clause', 'Only in a testbench process', 'In a comment', 'In a package body only'], 0, 'The entity declares the interface, including its ports.'],
    ['Clocked logic', 'Which function detects a rising clock edge in common VHDL code?', ['rising_edge(clk)', 'posedge(clk)', 'clock_up(clk)', 'edge_rise(clk)'], 0, 'The standard rising_edge function detects a transition from low to high.'],
    ['Generics', 'What are VHDL generics commonly used for?', ['Pass configuration values into a design', 'Declare runtime files', 'Replace all signals', 'Create simulation waveforms only'], 0, 'Generics parameterize an entity or component.'],
    ['Signal assignments', 'When does a VHDL signal assignment with <= normally take effect?', ['After a scheduled simulation update', 'Immediately like a variable assignment in every context', 'Only after synthesis', 'When the source file is renamed'], 0, 'Signal assignments schedule updates according to VHDL simulation semantics.'],
    ['Processes', 'What is a VHDL process(all) intended to do in supported language versions?', ['Automatically include read signals in the sensitivity list', 'Run once at synthesis only', 'Declare an entity port', 'Create a clock source'], 0, 'process(all) automatically derives the sensitivity list from signals read in the process.']
  ],
  ROS: [
    ['Topics', 'In publish/subscribe communication, what does a publisher do?', ['Sends messages on a topic', 'Requests a synchronous response only', 'Edits a package manifest', 'Sets a robot frame automatically'], 0, 'Publishers send messages that subscribers may receive on a topic.'],
    ['Services', 'Which communication pattern best describes a ROS service?', ['Request and response', 'Continuous publish/subscribe stream only', 'File transfer only', 'A transform tree'], 0, 'Services provide request/response interactions.'],
    ['Parameters', 'What are ROS parameters commonly used to hold?', ['Configuration values for nodes', 'A continuous sensor stream', 'Source-code comments', 'Hardware wiring diagrams'], 0, 'Parameters hold configuration data accessible to nodes.'],
    ['Transforms', 'What does a transform between coordinate frames describe?', ['A relative translation and rotation', 'A source-code dependency', 'A network password', 'A motor current limit only'], 0, 'A transform represents the relative pose between frames.'],
    ['Actions', 'When is an action interface commonly more suitable than a simple service?', ['For a long-running goal with feedback and cancellation', 'For a constant configuration value', 'For a one-way sensor topic only', 'For storing source files'], 0, 'Actions support long-running goals with feedback and cancellation.']
  ],
  'PLC programming': [
    ['Ladder logic', 'A normally closed contact instruction is logically true when its referenced bit is...', ['Off', 'On', 'A string', 'An analog value only'], 0, 'A normally closed instruction is true when the referenced Boolean bit is false.'],
    ['Latches', 'What is a common purpose of a latch instruction?', ['Retain a Boolean state until an unlatch or reset condition', 'Measure analog voltage directly', 'Replace an emergency stop circuit', 'Increase a motor’s rated power'], 0, 'A latch retains state until a corresponding reset or unlatch action.'],
    ['Fault response', 'What should control logic do when a required sensor signal is invalid?', ['Enter a defined safe response and report the fault', 'Assume the process is safe', 'Disable every alarm', 'Bypass all interlocks'], 0, 'Invalid sensor data should be handled using a risk-appropriate safe response.'],
    ['Timing', 'What does a watchdog timer help detect?', ['A task or controller failing to update within an expected interval', 'A wrong drawing scale', 'A disconnected printer', 'A missing SQL index'], 0, 'A watchdog can detect stalled or overdue controller activity.'],
    ['Scan cycle', 'Why should the PLC scan time be monitored in a time-critical application?', ['Excessive scan time can delay detection and response', 'It changes the motor rating', 'It removes the need for safety design', 'It guarantees every input is correct'], 0, 'Long scans can delay control responses, so timing must meet the application requirements.']
  ],
  AutoCAD: [
    ['Polylines', 'What distinguishes a polyline from separate line entities?', ['It groups connected segments as one editable object', 'It always represents a 3D solid', 'It cannot contain arcs', 'It stores only text'], 0, 'A polyline is a single object made from connected line or arc segments.'],
    ['Object snaps', 'What does an endpoint object snap help select?', ['The precise endpoint of geometry', 'A random point on screen', 'A layer color', 'A plot style'], 0, 'Endpoint snap targets the endpoint of an existing object.'],
    ['Blocks', 'What is a common benefit of a block in a drawing?', ['Reuse a named group of geometry as one insertable object', 'Permanently lock all layers', 'Convert dimensions to raster images', 'Change the drawing coordinate system'], 0, 'Blocks allow repeated geometry to be inserted and managed consistently.'],
    ['External references', 'What is an external reference used for?', ['Display or coordinate another drawing without merging its source geometry', 'Encrypt the drawing', 'Replace all dimension styles', 'Set a printer driver'], 0, 'An external reference links another drawing for coordinated use.'],
    ['Hatching', 'What does a hatch commonly communicate in a technical drawing?', ['A patterned fill for a bounded area', 'A coordinate origin', 'A layer lock', 'A revision cloud only'], 0, 'Hatching applies a pattern or solid fill to a bounded area.']
  ],
  'STAAD.Pro': [
    ['Model geometry', 'What does a structural analysis node represent?', ['A point where members connect or loads and restraints may be defined', 'A material stress limit', 'A drawing border', 'A concrete mix'], 0, 'Nodes define structural model locations and connectivity.'],
    ['Load combinations', 'Why are load combinations analyzed?', ['To evaluate specified concurrent actions under a design basis', 'To remove all load cases', 'To guarantee zero displacement', 'To avoid checking units'], 0, 'Combinations represent required concurrent loads for analysis or design checks.'],
    ['Finite elements', 'Why refine a mesh in a region with a steep response gradient?', ['To better resolve the changing response, then check convergence', 'To guarantee an exact answer with any element', 'To change material properties', 'To remove boundary conditions'], 0, 'Refinement can improve resolution; convergence and model assumptions still need review.'],
    ['Units', 'Why verify the unit system for geometry, loads, and material properties?', ['Inconsistent units can make calculated results invalid', 'Units affect only display colors', 'The solver converts every input correctly without context', 'Units are unnecessary in structural analysis'], 0, 'Dimensional consistency is essential for meaningful structural results.'],
    ['Boundary conditions', 'What should be checked when a support in a structural model is defined?', ['Whether its restrained degrees of freedom match the physical support assumption', 'Only its display color', 'Whether every member is fixed', 'Whether loads are hidden'], 0, 'Support restraints must represent the intended physical boundary condition.']
  ],
  'Aspen Plus': [
    ['Property methods', 'What does a thermodynamic property method provide in a process simulation?', ['Models for phase equilibrium and thermophysical properties', 'A machine safety certification', 'A source-code compiler', 'A drawing layer'], 0, 'Property methods calculate thermodynamic properties used by the flowsheet.'],
    ['Flowsheets', 'What is a process flowsheet?', ['A connected representation of streams and unit operations', 'A user password list', 'A plant inspection report only', 'A source-code call stack'], 0, 'A flowsheet connects material and energy streams with modeled operations.'],
    ['Recycle convergence', 'Why can a recycle loop require iterative convergence?', ['Its downstream calculation depends on a returned upstream stream estimate', 'It contains no material balance', 'It disables unit operations', 'It changes the component list'], 0, 'Recycle calculations iterate stream values until loop calculations converge.'],
    ['Stream results', 'Which stream information should be checked when reviewing a simulation?', ['Composition, flow, phase, temperature, pressure, and units', 'Only the stream name', 'Only the flowsheet color', 'The file modification date only'], 0, 'Stream conditions and composition are needed to judge whether results are plausible.'],
    ['Mass balance', 'For a steady-state process unit with no reaction or accumulation, what should a total mass balance satisfy?', ['Total mass flow in equals total mass flow out', 'Mass flow out must always be zero', 'Total mass flow doubles', 'Mass flow depends only on pressure'], 0, 'With no reaction or accumulation, conservation of mass requires total input and output flow to balance.']
  ]
};

const TAGS = {
  'Embedded Linux': ['Linux'], 'Circuit Theory': ['Electronics'], 'Electronic Devices': ['Electronics'],
  'Semiconductor Basics': ['Electronics'], CMOS: ['Electronics'], FPGA: ['Electronics'],
  VHDL: ['Electronics'], Verification: ['Electronics'], 'PCB Design': ['Electronics'],
  Microcontrollers: ['Electronics'], 'Embedded C': ['C/C++'], RTOS: ['C/C++'],
  ARM: ['C/C++'], 'Analog Electronics': ['Electronics'], 'Digital Electronics': ['Electronics'],
  VLSI: ['Electronics'], 'Signals & Systems': ['Statistics'], 'Electrical Machines': ['Electronics'],
  'Power Electronics': ['Electronics'], 'Engineering Mechanics': ['Statistics'],
  'Strength of Materials': ['Statistics'], 'Finite Element Analysis': ['Statistics'],
  'CAD/CAM': ['Statistics'], 'Concrete Technology': ['Statistics'], Surveying: ['Statistics'],
  'Geotechnical Engineering': ['Statistics'], 'Construction Management': ['Statistics'],
  'Chemical Process Calculations': ['Statistics'], 'Heat Transfer': ['Statistics'],
  'Mass Transfer': ['Statistics'], 'Reaction Engineering': ['Statistics'],
  'Process Control': ['Statistics'], 'Process Simulation': ['Statistics'],
  React: ['React'], JavaScript: ['JavaScript'], Linux: ['Linux'], Security: ['Security'],
  Networking: ['Networking'], Java: ['Java'], 'Machine Learning': ['Machine Learning'],
  Statistics: ['Statistics'], Git: ['Git'], Electronics: ['Electronics'],
  Python: ['Python'], SQL: ['SQL'], DSA: ['DSA'], 'HTML/CSS': ['HTML/CSS'],
  'C/C++': ['C/C++'],   'Backend/APIs': ['Backend/APIs'],
  TypeScript: ['TypeScript'], R: ['R'], MATLAB: ['MATLAB'], VHDL: ['VHDL'],
  ROS: ['ROS'], 'PLC programming': ['PLC programming'], AutoCAD: ['AutoCAD'],
  'STAAD.Pro': ['STAAD.Pro'], 'Aspen Plus': ['Aspen Plus']
};
const DIFFICULTIES = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard'];
const LEVEL_SCENARIOS = [
  'Identify the core concept.',
  'Choose the correct routine use of the concept.',
  'Apply the concept to a practical situation.',
  'Diagnose the design choice using the stated constraints.',
  'Choose the most defensible engineering decision and its limitation.'
];
const idFor = (skill, level, index) => Buffer.from(`${skill}|${level}|${index}`).toString('base64url');
function supportedSkill(skill) { return Object.hasOwn(SKILLS, skill) || Object.hasOwn(TAGS, skill); }
function skillBank(skill, level) {
  if (!Number.isInteger(level) || level < 1 || level > 5) throw new RangeError('Assessment level must be from 1 to 5.');
  const families = SKILLS[skill] ? [skill] : TAGS[skill] || [];
  const source = [
    ...(SKILLS[skill] || families.flatMap(tag => SKILLS[tag] || [])),
    ...families.flatMap(tag => EXTRA_QUESTIONS[tag] || [])
  ];
  if (!source.length) return [];
  return source.map((q, index) => ({
    id: idFor(skill, level, index),
    skill,
    level,
    question: q[1],
    type: 'multiple_choice',
    options: q[2],
    correctAnswer: q[3],
    marks: 1,
    explanation: q[4],
    difficulty: DIFFICULTIES[level - 1],
    topic: q[0],
    scenario: LEVEL_SCENARIOS[level - 1]
  }));
}

function allQuestions() {
  const skills = [...new Set([...Object.keys(SKILLS), ...Object.keys(TAGS)])];
  return skills.flatMap(skill => LEVELS.flatMap((_, i) => skillBank(skill, i + 1)));
}

function makeRoadmap({ skill, level, score, passed, wrongTopics, strongTopics, nextRetakeAt, expert }) {
  const nextLevel = passed ? Math.min(level + 1, 5) : level;
  const focus = [...new Set(wrongTopics)].slice(0, 5);
  const strength = [...new Set(strongTopics)].slice(0, 5);
  const targetDate = new Date(nextRetakeAt);
  const topicWork = focus.length ? focus : [`Level ${LEVELS[level - 1]} ${skill} practice`];
  const resources = {
    Python: 'https://docs.python.org/3/tutorial/',
    Java: 'https://dev.java/learn/',
    JavaScript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
    SQL: 'https://www.postgresql.org/docs/current/tutorial.html',
    Git: 'https://git-scm.com/docs/gittutorial',
    DSA: 'https://opendsa-server.cs.vt.edu/',
    'HTML/CSS': 'https://developer.mozilla.org/en-US/docs/Learn',
    React: 'https://react.dev/learn',
    Statistics: 'https://www.openintro.org/book/os/',
    'Machine Learning': 'https://scikit-learn.org/stable/user_guide.html',
    Linux: 'https://linuxcommand.org/',
    Networking: 'https://www.rfc-editor.org/',
    'C/C++': 'https://en.cppreference.com/w/',
    Electronics: 'https://www.allaboutcircuits.com/textbook/',
    Security: 'https://owasp.org/www-project-top-ten/',
    'Backend/APIs': 'https://developer.mozilla.org/en-US/docs/Web/HTTP'
  };
  const nextName = LEVELS[nextLevel - 1];
  const exercises = topicWork.map(topic => `Complete one focused ${skill} exercise on ${topic} and explain why the result is correct.`);
  const miniProjects = [`Build a small ${skill} project that demonstrates ${topicWork[0]}.`, `Extend the project with a test or validation step for ${topicWork[Math.min(1, topicWork.length - 1)]}.`];
  const weeklyTargets = [
    { week: 1, target: `Review ${topicWork.slice(0, 2).join(' and ')}` },
    { week: 2, target: `Practise ${topicWork.slice(2, 4).join(' and ') || topicWork[0]}` }
  ];
  const milestones = ['Explain each focus topic without notes', 'Complete the practical exercises', `Score at least 6/10 on the ${nextName} assessment`];
  const sequence = [
    ...topicWork.map((topic, i) => ({ id: `topic-${i + 1}`, title: `Review ${topic}` })),
    ...exercises.map((title, i) => ({ id: `exercise-${i + 1}`, title })),
    ...miniProjects.map((title, i) => ({ id: `project-${i + 1}`, title })),
    ...weeklyTargets.map(x => ({ id: `week-${x.week}`, title: `Week ${x.week}: ${x.target}` })),
    ...milestones.map((title, i) => ({ id: `milestone-${i + 1}`, title }))
  ].map(x => ({ ...x, done: false }));
  return {
    summary: `${skill}: ${LEVELS[level - 1]} assessment, ${score}/10. ${passed ? `Prepare for ${nextName}.` : `Review the identified topics before retrying ${LEVELS[level - 1]}.`}`,
    strongTopics: strength,
    improvementTopics: focus,
    sequence,
    explanation: `Begin with the official or openly available ${skill} reference, then restate each key idea in your own words and test it with a small example.`,
    exercises,
    miniProjects,
    resources: [resources[skill] || 'https://www.open.edu/openlearn/'],
    weeklyTargets,
    milestones,
    preparation: passed ? `Study toward the ${nextName} level; use the assessment examples as a checklist.` : `Focus on the missed topics, then retake ${LEVELS[level - 1]} when eligible.`,
    targetAssessmentLevel: nextName,
    recommendedDate: targetDate.toISOString(),
    practicalValidation: expert ? { required: true, title: `Demonstrate ${skill} in a reviewed practical task`, validated: false } : null,
    progress: {}
  };
}

module.exports = { LEVELS, SKILLS, TAGS, DIFFICULTIES, supportedSkill, skillBank, allQuestions, makeRoadmap };
