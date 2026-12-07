'use strict';

const { uniq4 } = require('./core-lang');

function dsaGen(level) {
  const out = [];
  if (level === 1) {
    for (const [n, ans] of [[8, 3], [16, 4], [32, 5], [64, 6], [128, 7], [256, 8]]) {
      const [o, idx] = uniq4(String(ans), [String(n), String(n / 2), String(ans + 2), String(ans * 2)]);
      out.push(['Binary Search', `Approximately how many comparisons does binary search take in the worst case on a sorted array of ${n} elements (log2 ${n})?`, o, idx, `Binary search halves the range each step, so log2(${n}) = ${ans} comparisons (+1 for boundary check).`, 'code_output']);
    }
    for (const [items, order, ans] of [
      ['10, 20, 30', 'Stack (LIFO)', '30'],
      ['5, 15, 25', 'Stack (LIFO)', '25'],
      ['10, 20, 30', 'Queue (FIFO)', '10'],
      ['7, 14, 21', 'Queue (FIFO)', '7']
    ]) {
      const [o, idx] = uniq4(ans, [ans === '30' ? '10' : ans === '25' ? '5' : ans === '10' ? '30' : '21', '20', '0', 'Error']);
      out.push(['Linear Structures', `If you push/enqueue [${items}] in order into an empty ${order}, which value is removed first?`, o, idx, `${order} removes the ${order.includes('LIFO') ? 'most recently added' : 'earliest added'} item first: ${ans}.`, 'code_output']);
    }
  } else if (level === 2) {
    for (const [h, maxNodes] of [[2, 7], [3, 15], [4, 31], [5, 63]]) {
      const [o, idx] = uniq4(String(maxNodes), [String(maxNodes + 1), String(2 * h), String(h * h), String(maxNodes - 2)]);
      out.push(['Trees', `What is the maximum number of nodes in a binary tree of height ${h} (counting root at level 0, 2^(${h}+1) - 1)?`, o, idx, `A full binary tree of height ${h} has 2^(${h}+1) - 1 = ${maxNodes} nodes.`, 'code_output']);
    }
    for (const [arr, target, ansIdx] of [
      [[2, 5, 8, 12, 16], 12, 3],
      [[1, 4, 9, 15, 20], 4, 1],
      [[3, 6, 10, 14, 18], 18, 4],
      [[5, 11, 17, 23, 29], 5, 0]
    ]) {
      const [o, idx] = uniq4(`Index ${ansIdx}`, [`Index ${(ansIdx + 1) % 5}`, `Index ${(ansIdx + 2) % 5}`, '-1 (not found)', `Index ${arr.length}`]);
      out.push(['Searching', `In array [${arr.join(', ')}], at which 0-based index does binary search find ${target}?`, o, idx, `0-based indexing places ${target} at index ${ansIdx}.`, 'code_output']);
    }
  } else if (level === 3) {
    for (const [v, e] of [[5, 7], [6, 9], [8, 12], [10, 15]]) {
      const [o, idx] = uniq4(`O(${v} + ${e}) -> O(V + E)`, [`O(${v} * ${e}) -> O(V * E)`, `O(${v}^2) -> O(V^2)`, `O(log ${v})`, `O(${e}^2)`]);
      out.push(['Graph Traversal', `Running BFS or DFS on an adjacency-list graph with V=${v} vertices and E=${e} edges takes what asymptotic time?`, o, idx, 'Adjacency-list traversal visits each vertex and inspects each edge list once: O(V + E).', 'scenario']);
    }
    for (const [pre, ino, root] of [
      ['[A, B, D, E, C]', '[D, B, E, A, C]', 'A'],
      ['[10, 5, 2, 7, 15]', '[2, 5, 7, 10, 15]', '10'],
      ['[M, K, P, R]', '[K, M, P, R]', 'M']
    ]) {
      const [o, idx] = uniq4(root, ['B / 5 / K', 'C / 15 / R', 'D / 2 / P', 'Cannot be determined']);
      out.push(['Trees', `Given preorder ${pre} and inorder ${ino}, which node is the root of the binary tree?`, o, idx, `The first element of a preorder traversal is always the tree root (${root}).`, 'code_output']);
    }
  } else if (level === 4) {
    for (const [w1, w2] of [[3, 5], [4, 7], [2, 8], [6, 9]]) {
      const [o, idx] = uniq4('Dijkstra fails with negative edge weights; use Bellman-Ford (or SPFA) to handle negative weights and detect negative cycles', [
        'Run standard Dijkstra because priority queues always recover from negative edges',
        'Use unweighted BFS regardless of edge weights',
        'Add 1 to all edges without adjusting path lengths',
        'Use Kruskal MST instead'
      ]);
      out.push(['Shortest Paths', `A directed graph has edge weights including -${w1} and +${w2}. Why is standard Dijkstra unsuitable for single-source shortest paths?`, o, idx, 'Dijkstra greedily finalizes popped vertices assuming non-negative weights never shorten already-settled paths.', 'scenario']);
    }
  } else if (level === 5) {
    for (const [cap] of [[10000], [100000], [1000000]]) {
      const [o, idx] = uniq4('Use an LSM-tree / B+Tree on disk or consistent-hashing sharded structures depending on read/write pattern; single-machine RAM hash tables hit capacity/GC limits', [
        'Use a recursive linked-list bubble sort on every query',
        'Store everything in a single unsorted array with linear scan',
        'Increase recursion depth to ' + cap,
        'Replace keys with random floats without collision handling'
      ]);
      out.push(['Systems & Complexity', `When indexing ${cap}+ dynamic ordered range-queried keys per partition in storage systems, why are B+Trees or LSM-trees chosen over plain hash tables?`, o, idx, 'Hash tables do not preserve sort order for efficient range scans [k1..k2], whereas B+Trees and LSM-trees support ordered range queries.', 'scenario']);
    }
  }
  return out;
}

function statsGen(level) {
  const out = [];
  if (level === 1) {
    for (const [a, b, c] of [[2, 4, 6], [3, 6, 9], [10, 20, 30], [5, 10, 15], [4, 8, 12]]) {
      const mean = (a + b + c) / 3;
      const [o, idx] = uniq4(String(mean), [String(mean + 1), String(a + b + c), String(Math.max(1, mean - 2)), String(c)]);
      out.push(['Central Tendency', `What is the arithmetic mean of ${a}, ${b}, and ${c}?`, o, idx, `(${a} + ${b} + ${c}) / 3 = ${mean}.`, 'code_output']);
    }
    for (const [nums, med] of [[[1, 3, 9, 12, 50], 9], [[2, 7, 8, 14, 99], 8], [[4, 5, 11, 20, 30], 11], [[3, 10, 15, 25, 100], 15]]) {
      const [o, idx] = uniq4(String(med), [String(nums[0]), String(nums[4]), String(Math.round(nums.reduce((a, b) => a + b, 0) / 5)), String(nums[1])]);
      out.push(['Central Tendency', `What is the median of the sorted dataset [${nums.join(', ')}]?`, o, idx, `The middle (3rd of 5) sorted value is ${med}.`, 'code_output']);
    }
  } else if (level === 2) {
    for (const [pa, pb] of [[0.5, 0.4], [0.2, 0.5], [0.6, 0.3], [0.4, 0.4]]) {
      const prod = Number((pa * pb).toFixed(2));
      const [o, idx] = uniq4(String(prod), [String(Number((pa + pb).toFixed(2))), String(Number(Math.abs(pa - pb).toFixed(2))), String(Number((1 - prod).toFixed(2))), '1']);
      out.push(['Probability', `If A and B are independent with P(A)=${pa} and P(B)=${pb}, what is P(A and B)?`, o, idx, `Independence gives P(A ∩ B) = P(A) × P(B) = ${prod}.`, 'code_output']);
    }
  }
  return out;
}

function netGen(level) {
  const out = [];
  if (level === 1) {
    for (const [proto, port, desc] of [
      ['HTTPS', 443, 'encrypted web traffic'],
      ['HTTP', 80, 'unencrypted web traffic'],
      ['SSH', 22, 'secure remote shell'],
      ['DNS', 53, 'domain name resolution'],
      ['SMTP', 25, 'mail transfer']
    ]) {
      const [o, idx] = uniq4(String(port), ['21', '110', '8080', '3306'].filter(p => p !== String(port)));
      out.push(['Ports', `What is the well-known default port for ${proto} (${desc})?`, o, idx, `${proto} uses standard port ${port}.`]);
    }
  } else if (level === 2) {
    for (const [cidr, hosts] of [[24, 254], [25, 126], [26, 62], [27, 30], [28, 14]]) {
      const [o, idx] = uniq4(String(hosts), [String(hosts + 2), String(hosts * 2), String(Math.max(2, Math.floor(hosts / 2))), '256']);
      out.push(['Subnetting', `How many usable IPv4 host addresses exist in a /${cidr} subnet (excluding network and broadcast addresses)?`, o, idx, `A /${cidr} leaves ${32 - cidr} host bits, giving 2^${32 - cidr} - 2 = ${hosts} usable hosts.`, 'code_output']);
    }
  }
  return out;
}

const CORE_CS = {
  Git: {
    1: [
      ['Commits', 'Which command records staged changes in the local repository?', ['git push', 'git commit', 'git pull', 'git fork'], 1, 'git commit creates a snapshot from the staging area.'],
      ['Staging', 'Which command stages changes in app.js for the next commit?', ['git stage app.js', 'git add app.js', 'git commit app.js', 'git push app.js'], 1, 'git add updates the staging index.'],
      ['Status', 'Which command inspects modified, staged, and untracked files?', ['git status', 'git log', 'git branch', 'git init'], 0, 'git status summarizes working tree and index state.'],
      ['Branches', 'Which command creates a new branch named feature without switching?', ['git branch feature', 'git add feature', 'git log feature', 'git clone feature'], 0, 'git branch <name> creates a branch pointer at HEAD.'],
      ['History', 'Which command displays commit history?', ['git status', 'git log', 'git remote', 'git diff'], 1, 'git log shows commit history.'],
      ['Remotes', 'Which command uploads local commits to a remote repository?', ['git fetch', 'git push', 'git pull', 'git init'], 1, 'git push sends local commits to a remote branch.'],
      ['Init', 'Which command initializes a new empty Git repository in the current folder?', ['git start', 'git init', 'git create', 'git new'], 1, 'git init creates the .git metadata directory.'],
      ['Cloning', 'Which command copies an existing remote repository locally?', ['git clone <url>', 'git copy <url>', 'git pull <url>', 'git fork <url>'], 0, 'git clone downloads history and checks out the default branch.'],
      ['Ignoring files', 'Which file lists patterns of untracked files Git should ignore (such as .env or node_modules)?', ['.gitignore', '.gitexclude', '.gitskip', 'ignore.txt'], 0, '.gitignore keeps secrets and build artifacts out of commits.'],
      ['Metadata', 'Where does Git store repository history and objects locally?', ['The .git directory', 'The README file', 'The system temp folder', 'package.json'], 0, 'All local Git objects and refs live inside .git.'],
      ['Differences', 'Which command shows unstaged changes between the working directory and staging area?', ['git diff', 'git log', 'git show', 'git tag'], 0, 'git diff compares working tree against the index.'],
      ['Switching', 'Which modern command switches to an existing branch named dev?', ['git switch dev', 'git move dev', 'git open dev', 'git branch dev'], 0, 'git switch switches branches cleanly (replacing overloaded git checkout).']
    ],
    2: [
      ['Fetch vs Pull', 'How do git fetch and git pull differ?', ['git fetch downloads remote updates without merging; git pull fetches and immediately merges/rebases into your current branch', 'git pull deletes local changes; git fetch pushes', 'They are identical aliases', 'git fetch uploads local commits'], 0, 'git fetch lets you inspect remote commits before integrating them.'],
      ['Merging', 'What is a merge conflict in Git?', ['Two branches modified overlapping lines (or file states) and Git needs a human to choose the final resolution', 'The remote server is offline', 'The repository ran out of disk', 'A branch has zero commits'], 0, 'Git stops and marks conflict markers when automatic three-way merge cannot decide.'],
      ['Reverting', 'Why prefer git revert <commit> over git reset --hard on a shared public branch?', ['git revert creates a new inverse commit preserving shared history instead of rewriting commits others already pulled', 'git revert deletes history faster', 'git reset cannot undo commits', 'git revert skips commit messages'], 0, 'Rewriting shared history forces collaborators into divergent histories.'],
      ['Stashing', 'What does git stash do?', ['Temporarily saves uncommitted working/staged changes onto a stack and cleans the working tree', 'Permanently deletes uncommitted work', 'Creates a release tag', 'Pushes changes to origin'], 0, 'git stash lets you switch branches cleanly and reapply work later with git stash pop.'],
      ['Staging', 'Which command compares staged changes against the last commit (HEAD)?', ['git diff --staged', 'git diff', 'git status -u', 'git log -1'], 0, 'git diff --staged (or --cached) shows what will be committed next.'],
      ['Tags', 'What is a Git tag typically used for?', ['Marking a specific immutable point in history such as a release version v1.0.0', 'Creating a temporary work branch', 'Hiding secret keys', 'Deleting old commits'], 0, 'Tags label fixed release commits.'],
      ['Amend', 'What does git commit --amend do on an unpushed local commit?', ['Replaces the most recent commit (e.g., to add a forgotten file or fix its message)', 'Deletes the last 5 commits', 'Merges two branches', 'Pushes to main automatically'], 0, '--amend rewrites only the latest local commit (avoid on already-shared commits).'],
      ['Unstaging', 'Which command removes file.js from the staging area while keeping working-tree edits intact?', ['git restore --staged file.js', 'git rm file.js', 'git reset --hard', 'git clean -f file.js'], 0, 'git restore --staged unstages without discarding file edits.']
    ],
    3: [
      ['Rebase vs Merge', 'How does git rebase main differ from git merge main?', ['Rebase replays your feature commits sequentially on top of main for linear history; merge creates a two-parent merge commit', 'Merge deletes feature commits', 'Rebase creates a merge commit', 'Both keep identical commit hashes'], 0, 'Rebasing rewrites commit hashes onto a new base commit.'],
      ['Cherry-pick', 'When is git cherry-pick <sha> useful?', ['Applying one specific commit (such as a hotfix) from another branch onto the current branch', 'Deleting a branch', 'Squashing 20 commits into one', 'Comparing two remotes'], 0, 'cherry-pick copies an individual commit’s patch onto HEAD.'],
      ['Reset modes', 'How do git reset --soft, --mixed, and --hard differ?', ['--soft keeps changes staged; --mixed unstages them to working tree; --hard discards working tree changes too', '--hard keeps staged changes', '--soft deletes uncommitted files', 'All three behave identically'], 0, '--hard permanently discards uncommitted working-tree changes.'],
      ['Reflog', 'How can git reflog save you after an accidental git reset --hard?', ['Reflog records local HEAD and branch movements so you can recover dangling commit SHAs before GC', 'Reflog restores files from GitHub automatically', 'Reflog backs up untracked files too', 'Reflog emails your team'], 0, 'Committed snapshots remain reachable in reflog until garbage collection expires them.'],
      ['Interactive rebase', 'What does git rebase -i HEAD~3 allow?', ['Squashing, reordering, rewording, or dropping your last 3 local commits before opening a PR', 'Fetching 3 remotes at once', 'Creating 3 branches', 'Deleting the .git folder'], 0, 'Interactive rebase cleans up local feature branch history before sharing.'],
      ['Fast-forward', 'When does git merge feature perform a fast-forward merge?', ['When main has no new commits since feature branched off, so main simply advances to feature’s tip', 'When there are merge conflicts', 'Only when --no-ff is passed', 'When merging unrelated repositories'], 0, 'Fast-forward moves the branch pointer forward without creating a merge commit.']
    ],
    4: [
      ['Bisect', 'How does git bisect find which commit introduced a regression across 1,000 commits?', ['Binary searches commit history between a known good and bad commit in ~10 steps', 'Runs git blame on every file line by line', 'Reverts every commit one by one', 'Scans only the last 5 commits'], 0, 'git bisect automates O(log N) binary search over history.'],
      ['Worktrees', 'Why use git worktree add ../hotfix main instead of stashing and switching?', ['Checks out multiple branches simultaneously in separate directories sharing one .git object store', 'Clones the entire repository history twice', 'Bypasses commit hooks', 'Syncs with Jira automatically'], 0, 'Worktrees let you test or fix another branch without disturbing running builds or editors.'],
      ['Force push', 'Why is git push --force-with-lease safer than git push --force after a rebase?', ['--force-with-lease aborts if the remote branch received unexpected new commits from someone else since your last fetch', '--force-with-lease never rewrites history', '--force encrypts the push', 'They are identical'], 0, 'Protects teammates’ commits from being silently overwritten.'],
      ['Object model', 'In Git’s internal object model, what are the four object types?', ['blob (file content), tree (directory), commit (snapshot + parents + metadata), and annotated tag', 'file, folder, diff, branch', 'patch, delta, branch, remote', 'index, stash, head, origin'], 0, 'Git stores snapshots via content-addressed SHA-1/SHA-256 objects, not per-commit file diffs.'],
      ['Submodules vs Subtrees', 'What common trap do teams hit with Git submodules?', ['Superproject tracks a pinned submodule commit SHA, so forgetting recursive update or pushing the submodule separately leaves broken pointers', 'Submodules cannot point to tags', 'Submodules delete .gitignore', 'Submodules auto-merge every night'], 0, 'Submodule pointer updates require explicit commit and coordinated push.']
    ],
    5: [
      ['Sparse / Partial clone', 'How do partial clone (--filter=blob:none) and sparse-checkout speed up massive monorepos?', ['Fetch commit/tree metadata lazily without downloading unnecessary historical blobs or checking out unrelated directories', 'Compress .git into SQLite', 'Delete commit history older than 1 week', 'Disable SHA hashing'], 0, 'Treeless/blobless clones + sparse checkout scale Git to multi-gigabyte monorepos.'],
      ['GC & Reachability', 'After accidentally committing a secret key and amending/rebasing, why is the secret still risky locally/on remotes?', ['The old commit object may remain reachable via reflog, tags, or remote PR refs until history rewrite + GC/pruning + key rotation', 'Git encrypts old commits permanently', 'Rebase overwrites old blobs in place automatically', 'git log hides it everywhere'], 0, 'Always rotate exposed credentials immediately; history rewrites (git filter-repo) + remote GC are secondary cleanup.'],
      ['Merge strategies', 'What does git rerere ("reuse recorded resolution") do?', ['Remembers how you resolved a recurring conflict hunk and automatically applies the same resolution later', 'Reverts failed merges silently', 'Skips pre-commit hooks', 'Deletes untracked files'], 0, 'rerere saves huge effort during long-lived rebases or repeated conflict merges.'],
      ['Signed commits', 'What does GPG/SSH commit signing (git commit -S) prove?', ['Cryptographically verifies that the commit was created by the holder of the matching private key rather than a spoofed git config user.email', 'Encrypts the source code in the repository', 'Prevents merge conflicts', 'Bypasses branch protection'], 0, 'Anyone can set arbitrary user.name/email in git config; cryptographic signatures prove authorship.'],
      ['Three-way merge base', 'How does Git compute a merge between two branches A and B?', ['Finds their Lowest Common Ancestor (merge base) and reconciles diffs (base->A vs base->B)', 'Compares only tips A and B without history', 'Replays commits from initial commit', 'Picks the newer timestamp per line'], 0, 'The merge base explains why deleted lines on one side conflict only if modified on the other.']
    ]
  },

  DSA: {
    1: [
      ['Search', 'What is the time complexity of binary search on a sorted array of size n?', ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 1, 'Halving the search interval each step gives O(log n).'],
      ['Stacks', 'Which access order does a stack follow?', ['FIFO', 'LIFO', 'Random', 'Priority'], 1, 'Last-In, First-Out: push and pop at the top.'],
      ['Queues', 'Which access order does a standard queue follow?', ['FIFO', 'LIFO', 'Sorted', 'LIFO only on integers'], 0, 'First-In, First-Out: enqueue at rear, dequeue from front.'],
      ['Arrays', 'What is the time complexity to access arr[i] by index in an array?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 0, 'Contiguous memory allows constant-time address calculation.'],
      ['Hashing', 'Which data structure provides O(1) average-case lookup by key?', ['Hash table', 'Singly linked list', 'Queue', 'Stack'], 0, 'Hash functions map keys directly to bucket positions on average.'],
      ['Recursion', 'What happens if a recursive function lacks a reachable base case?', ['Infinite recursion leading to stack overflow', 'It returns 0 automatically', 'The compiler converts it to O(1)', 'It stops after 10 calls'], 0, 'Every recursive path must reach a base case.'],
      ['Linked lists', 'What does each node in a singly linked list store?', ['A data value and a pointer/reference to the next node', 'Only an array index', 'Pointers to both root and tail always', 'Sorted hashes'], 0, 'Singly linked nodes chain via next pointers.'],
      ['Graphs', 'Which data structure is standard for Breadth-First Search (BFS)?', ['Queue', 'Stack', 'Heap only', 'Trie'], 0, 'BFS explores vertices level by level using a FIFO queue.'],
      ['Sorting', 'What is the worst-case time complexity of Merge Sort?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'Divide-and-conquer splitting and linear merging take O(n log n) even in worst case.']
    ],
    2: [
      ['Sorting', 'What is the worst-case time complexity of Insertion Sort (e.g. reverse-sorted input)?', ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], 0, 'Each element may shift across all preceding elements: O(n²).'],
      ['Sorting', 'What is the best-case time complexity of Insertion Sort on an already sorted array?', ['O(n)', 'O(n²)', 'O(n log n)', 'O(1)'], 0, 'Each element compares once and requires zero shifts: O(n).'],
      ['Trees', 'In a Binary Search Tree (BST), which traversal prints node values in sorted ascending order?', ['Inorder (Left, Root, Right)', 'Preorder (Root, Left, Right)', 'Postorder (Left, Right, Root)', 'Level-order'], 0, 'Inorder traversal visits smaller left subtrees, root, then larger right subtrees.'],
      ['Heaps', 'What is the time complexity to insert an element into a binary min-heap of size n?', ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], 0, 'Sifting up along the tree height takes O(log n).'],
      ['Heaps', 'What is the time complexity to read (peek) the minimum element of a binary min-heap?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'The minimum element always sits at the root index 0.'],
      ['Two pointers', 'On a sorted array, how fast can two pointers find whether two numbers sum to a target?', ['O(n) time, O(1) extra space', 'O(n²) time', 'O(n log n) extra space', 'O(log n) time'], 0, 'Moving left/right pointers inward inspects each element at most once.'],
      ['Graphs', 'How much memory does an adjacency matrix require for V vertices?', ['O(V²)', 'O(V + E)', 'O(E)', 'O(log V)'], 0, 'An adjacency matrix allocates a V × V grid regardless of edge count.'],
      ['Stacks', 'Which problem is classically solved in one pass using a stack?', ['Validating balanced parentheses ()[]{}', 'Finding shortest path in weighted graphs', 'Sorting floats in O(n)', 'Building a Bloom filter'], 0, 'Opening brackets push and closing brackets verify the top match.']
    ],
    3: [
      ['Quicksort', 'When does naive Quicksort (choosing first/last element as pivot) degrade to O(n²)?', ['On already-sorted or reverse-sorted inputs with unbalanced partitions', 'On random inputs always', 'When n is a power of 2', 'Never'], 0, 'Unbalanced partitions leave 0 and n-1 items; randomized/median-of-three pivots avoid this in practice.'],
      ['Trees', 'Why can an unbalanced BST degrade search from O(log n) to O(n)?', ['Inserting sorted keys skews the tree into a linked list of height n', 'BSTs do not store integers', 'Inorder traversal deletes nodes', 'Nodes only hold 1 child'], 0, 'Self-balancing trees (AVL, Red-Black) maintain O(log n) height.'],
      ['Dynamic Programming', 'What two properties qualify a problem for Dynamic Programming?', ['Optimal substructure and overlapping subproblems', 'Greedy choice and zero cycles', 'Sorted input and prime size', 'Disjoint subproblems only'], 0, 'Memoization/tabulation caches overlapping subproblems instead of recomputing them.'],
      ['Tries', 'Why use a Trie (prefix tree) over a hash map for autocomplete?', ['Supports O(L) prefix lookups (words starting with "pre") in lexical order', 'Uses less RAM for random UUIDs', 'Runs in O(1) regardless of key length', 'Requires no pointers'], 0, 'Tries branch by character, making prefix enumeration fast.'],
      ['Union-Find', 'What two optimizations make Disjoint Set Union (Union-Find) nearly O(1) amortized (inverse Ackermann α(n))?', ['Path compression and union by rank/size', 'Bubble sort and binary search', 'Hash chaining and rehashing', 'DFS and BFS'], 0, 'Both together flatten trees dramatically across find/union operations.'],
      ['Sliding window', 'When does the variable-size sliding window technique work for subarray sum >= target?', ['When all elements are non-negative so expanding increases sum and shrinking decreases it monotonically', 'With arbitrary negative numbers too', 'Only on sorted arrays', 'Only when target is 0'], 0, 'Negative values break monotonicity; use prefix sums + hash map/deque instead.'],
      ['Graphs', 'Which algorithm finds a Topological Ordering of a Directed Acyclic Graph (DAG)?', ['Kahn’s in-degree queue algorithm or DFS post-order reversal', 'Dijkstra’s algorithm', 'Prim’s MST', 'Binary search'], 0, 'Cycles prevent topological ordering; Kahn’s algorithm also detects cycles if fewer than V nodes finish.']
    ],
    4: [
      ['Amortized analysis', 'Why is appending n elements to a dynamic array (doubling capacity when full) O(1) amortized per push?', ['Each resize copies ≤ k elements only after k/2 cheap O(1) appends, totaling O(n) copies over n pushes', 'Memory allocation is free in OS kernels', 'Arrays never copy elements', 'Capacity increases by +1 each time'], 0, 'Geometric growth (×2 or ×1.5) bounds total copy work to O(n).'],
      ['Segment trees', 'What operations does a Segment Tree (or Fenwick/BIT) accelerate over an array of size n?', ['Point updates and range queries (sum/min/max) both in O(log n) time', 'O(1) arbitrary string matching', 'Sorting in O(n)', 'O(1) graph shortest paths'], 0, 'Prefix sums give O(1) queries but O(n) updates; Segment/Fenwick trees balance both at O(log n).'],
      ['MST', 'How do Prim’s and Kruskal’s algorithms differ in finding a Minimum Spanning Tree?', ['Kruskal sorts edges and uses Union-Find (great for sparse graphs); Prim grows one tree with a priority queue (great for dense graphs)', 'Prim handles negative cycles; Kruskal does not', 'Kruskal works only on directed graphs', 'Prim outputs shortest paths from source'], 0, 'Both produce an MST of equal total weight on connected undirected graphs.'],
      ['Monotonic stack', 'What class of problems does a monotonic stack solve in O(n) time?', ['Next Greater / Smaller Element and Largest Rectangle in Histogram', 'All-pairs shortest paths', 'Longest common subsequence', 'Matrix multiplication'], 0, 'Each index is pushed and popped at most once, guaranteeing linear time.'],
      ['String matching', 'How does KMP (Knuth-Morris-Pratt) avoid O(n*m) worst-case string search?', ['Uses an LPS (longest proper prefix-suffix) failure table so the text pointer never backtracks', 'Hashes every substring with MD5', 'Sorts the pattern characters', 'Splits text into 2-char pairs'], 0, 'KMP guarantees O(n + m) deterministic worst-case time.'],
      ['NP-Completeness', 'What does it mean practically if a scheduling or routing problem is NP-hard?', ['No known polynomial-time exact algorithm exists for all inputs; consider DP over small bounds, ILP, or approximation/heuristics', 'The problem is unsolvable for n = 5', 'Sorting solves it in O(n log n)', 'Hash maps solve it in O(1)'], 0, 'Recognizing NP-hardness prevents wasting time searching for a general O(n²) exact solution.']
    ],
    5: [
      ['Bitmasks & DP', 'What is the time complexity of TSP (Traveling Salesperson) solved via Held-Karp bitmask DP over n cities?', ['O(n² · 2^n)', 'O(n!)', 'O(n³)', 'O(n log n)'], 0, 'Bitmask DP reduces O(n!) brute force to O(n² · 2^n) over visited subsets.'],
      ['Max Flow', 'According to the Max-Flow Min-Cut theorem, what equals the maximum s-t flow value in a capacitated network?', ['The minimum capacity sum across any s-t cut partitioning source and sink', 'The longest simple path from s to t', 'The number of vertices minus 1', 'The MST weight'], 0, 'Ford-Fulkerson / Dinic saturate a bottleneck cut whose capacity equals max flow.'],
      ['Cache locality', 'Why can iterating a contiguous array / flat CSR graph beat a pointer-rich linked structure with the same Big-O complexity?', ['Spatial locality keeps sequential memory in L1/L2 CPU cache lines and avoids pointer-chasing cache misses', 'Big-O ignores memory completely', 'Arrays skip CPU registers', 'Linked lists use more CPU instructions per comparison'], 0, 'Modern memory hierarchies make cache misses far costlier than simple ALU ops.'],
      ['Probabilistic', 'What false-positive / false-negative guarantee does a Bloom Filter provide?', ['Zero false negatives (if it says absent, definitely absent), with tunable small false positives (may say present when absent)', 'Zero false positives, possible false negatives', 'Exact frequency counts of elements', 'Supports O(1) deletion without counting'], 0, 'Bloom filters trade tiny false-positive rates for compact membership filtering.'],
      ['Persistent DS', 'How do persistent segment trees allow querying any historical version k after m updates without copying the whole tree?', ['Path copying: each update allocates only O(log n) new nodes along the root-to-leaf path, sharing unchanged subtrees', 'Deep copies the array on every write in O(n)', 'Stores diffs in JSON', 'Replays all updates from 0 on each query'], 0, 'Structural sharing gives O(log n) time and space per versioned update.']
    ]
  },

  Linux: {
    1: [
      ['Files', 'Which command lists files and directories in the current folder?', ['ls', 'cd', 'rm', 'pwd'], 0, 'ls lists directory entries.'],
      ['Navigation', 'Which command prints the full path of the current working directory?', ['pwd', 'cd', 'mv', 'cat'], 0, 'pwd stands for print working directory.'],
      ['Permissions', 'What does the chmod command modify?', ['File and directory permission mode bits', 'File owner user only', 'CPU clock speed', 'Disk partition size'], 0, 'chmod changes read/write/execute permissions.'],
      ['Ownership', 'Which command changes the user/group owner of a file?', ['chown', 'chmod', 'chgrp only', 'ls -l'], 0, 'chown updates file owner and optionally group.'],
      ['Processes', 'Which command interactively displays live running processes and CPU/RAM usage?', ['top', 'touch', 'mkdir', 'echo'], 0, 'top (or htop) shows live process resource utilization.'],
      ['Pipelines', 'What does the pipe symbol | do between cmd1 | cmd2?', ['Sends cmd1 standard output into cmd2 standard input', 'Runs both commands as root', 'Copies cmd1 to disk', 'Ignores errors in cmd1'], 0, 'Pipes chain stdout of the left command to stdin of the right command.'],
      ['Search', 'Which command searches files for lines matching a text pattern?', ['grep', 'find only', 'chmod', 'uname'], 0, 'grep matches regex/text patterns across lines.'],
      ['Files', 'Which flag makes ls include hidden files starting with a dot (e.g. .env)?', ['-a', '-h', '-r', '-t'], 0, 'ls -a shows all entries including dotfiles.'],
      ['Directories', 'Which command creates a new directory?', ['mkdir', 'touch', 'rmdir', 'cat'], 0, 'mkdir creates directories; touch creates/updates empty files.'],
      ['Reading files', 'Which command outputs file contents or paginates large logs safely without loading all into RAM?', ['less', 'rm', 'mv', 'cp'], 0, 'less paginates large files interactively forward and backward.'],
      ['Help', 'Which command opens the manual page for a Linux command such as grep?', ['man grep', 'help grep', 'doc grep', 'info-only'], 0, 'man displays official manual pages.'],
      ['Removal', 'Which command moves or renames a file?', ['mv', 'cp', 'rm', 'ln'], 0, 'mv renames or moves files/directories.']
    ],
    2: [
      ['Permissions', 'What permissions does chmod 750 script.sh grant (Owner / Group / Others)?', ['Owner: rwx (7), Group: r-x (5), Others: none (0)', 'Owner: r-x, Group: rwx, Others: rwx', 'Everyone gets read/write', 'Only root can read'], 0, 'Octal digits sum r=4, w=2, x=1: 7=rwx, 5=r-x, 0=---.'],
      ['Redirection', 'How do > and >> differ when redirecting stdout to log.txt?', ['> overwrites/truncates log.txt; >> appends to the end', '>> overwrites; > appends', '> redirects stderr only', 'Both fail if log.txt exists'], 0, '> truncates and writes fresh; >> appends safely.'],
      ['Redirection', 'What does 2>&1 mean in a shell command?', ['Redirects stderr (fd 2) to the same destination as stdout (fd 1)', 'Runs the command 2 times', 'Redirects stdin to stderr', 'Kills process 2'], 0, 'File descriptors: 0=stdin, 1=stdout, 2=stderr.'],
      ['Signals', 'How do SIGTERM (15) and SIGKILL (9) differ?', ['SIGTERM asks a process to terminate gracefully (catchable for cleanup); SIGKILL forces immediate kernel termination (uncatchable)', 'SIGTERM cannot be caught', 'SIGKILL lets the process flush DB buffers first', 'Both are identical'], 0, 'Prefer SIGTERM first so services can close sockets and flush files cleanly.'],
      ['Links', 'How does a symbolic link (ln -s target link) differ from a hard link?', ['A symlink stores a path reference (breaks if target moves, works across filesystems); a hard link points directly to the inode', 'Hard links work across different disks', 'Symlinks duplicate all file bytes', 'Hard links work on directories freely'], 0, 'Symlinks reference paths; hard links share the same underlying inode on one filesystem.'],
      ['Finding files', 'Which find command locates all .log files under /var/log modified in the last 7 days?', ['find /var/log -name "*.log" -mtime -7', 'grep -r "*.log" /var/log', 'ls /var/log/*.log -7', 'locate -days 7'], 0, 'find traverses directory trees matching metadata predicates like -name and -mtime.'],
      ['Processes', 'Which command inspects open network sockets and listening ports on modern Linux?', ['ss -tulnp', 'ping -p', 'chmod -n', 'df -h'], 0, 'ss (socket statistics) replaced legacy netstat on modern Linux.'],
      ['Disk usage', 'How do df -h and du -sh * differ?', ['df shows mounted filesystem free/used space; du measures disk usage of specific files/folders', 'du shows RAM; df shows CPU', 'Both print the exact same table', 'df deletes unused files'], 0, 'Use df for filesystem capacity and du to hunt down large directories.']
    ],
    3: [
      ['Exit codes', 'In bash, what does $? hold and why does set -e matter in scripts?', ['$? is the previous command’s exit status (0 = success); set -e exits the script on non-zero failures', '$? is the current PID', 'set -e ignores all errors', 'Non-zero exit codes mean success'], 0, 'Checking exit statuses (and set -euo pipefail carefully) prevents silent cascading script failures.'],
      ['Systemd', 'Which command checks logs for a systemd service named nextstep?', ['journalctl -u nextstep', 'systemctl list nextstep', 'cat /etc/systemd/nextstep', 'top -u nextstep'], 0, 'journalctl queries structured systemd unit logs.'],
      ['Processes', 'What is a zombie process (state Z) in ps/top?', ['A terminated child whose exit status has not yet been reaped by wait() in its parent', 'A virus consuming 100% CPU', 'A kernel thread waiting for disk', 'A sleeping SSH session'], 0, 'Zombies occupy only a process-table slot until the parent calls wait() or exits.'],
      ['Filesystems', 'Why can df report 100% disk full even after you rm a huge open log file?', ['An active process still holds an open file descriptor to the deleted inode; space frees once closed/restarted', 'rm moves files to a hidden Trash on servers', 'Linux caches deleted files forever', 'df only updates once a day'], 0, 'lsof +L1 shows unlinked-yet-open files holding disk blocks.'],
      ['SSH', 'Why is SSH key-based authentication with PasswordAuthentication no recommended on servers?', ['Prevents password brute-forcing and binds login to asymmetric private keys', 'Encrypts files on disk', 'Disables TCP port 22', 'Bypasses firewalls'], 0, 'Public-key auth eliminates password guessing attacks.'],
      ['Text processing', 'How does xargs (or find ... -exec ... +) safely handle filenames containing spaces?', ['Use null-delimited streams: find ... -print0 | xargs -0 ...', 'Quote $0 in echo', 'Replace spaces with underscores in ls', 'xargs splits only on newlines by default'], 0, '-print0 and -0 use NUL bytes, which cannot appear in POSIX filenames.']
    ],
    4: [
      ['Containers / Isolation', 'Which two Linux kernel primitives power container isolation and resource limits?', ['Namespaces (isolate PID, net, mount, user views) and cgroups (limit CPU, memory, I/O)', 'VirtualBox and BIOS VT-x', 'chmod and chown', 'cron and systemd'], 0, 'Containers share the host kernel while namespaces isolate views and cgroups meter resources.'],
      ['Memory', 'In free -h, why is high "buff/cache" with low "available" different from high "buff/cache" with high "available"?', ['Linux uses free RAM for reclaimable page cache; "available" estimates RAM usable without swapping', 'buff/cache is always leaked memory', 'Swap is faster than RAM', 'Used RAM never gets freed'], 0, 'Page cache improves I/O speed and is reclaimed cleanly when apps need memory.'],
      ['I/O & File descriptors', 'How can ulimit -n ("Too many open files") break a busy web server?', ['Every socket and file uses a file descriptor; hitting the per-process limit rejects new connections', 'ulimit -n caps CPU cores', 'It limits HTTP header bytes', 'It deletes temp files'], 0, 'Production servers raise nofile limits (LimitNOFILE) so sockets don’t exhaust descriptors.'],
      ['OOM Killer', 'What happens when a Linux host or cgroup exhausts physical memory + swap?', ['The kernel OOM killer scores processes and terminates high-memory/low-priority victims to keep the kernel alive', 'Linux automatically buys cloud RAM', 'All processes pause cleanly forever', 'CPU frequency drops to zero'], 0, 'Setting memory limits and monitoring OOM events prevents surprise kills of critical databases.'],
      ['Networking', 'What does /etc/resolv.conf (or systemd-resolved) configure?', ['DNS nameservers and search domains used for hostname resolution', 'Firewall NAT rules', 'SSH private keys', 'Ethernet MAC addresses'], 0, 'DNS resolver configuration tells glibc/apps where to send DNS queries.']
    ],
    5: [
      ['Load average', 'Why can a Linux server show a load average of 12 on a 4-core machine while CPU usage is only 10%?', ['Load average counts runnable PLUS uninterruptible-sleep (D-state, e.g. blocked disk/NFS I/O) tasks, not just CPU work', 'Load average measures RAM gigabytes', '12 means 12% CPU', '4 cores can only run 4 threads total'], 0, 'High load with low CPU + high iowait points to storage/I/O bottlenecks rather than CPU saturation.'],
      ['eBPF / Tracing', 'How does strace help diagnose a stalled process, and what is its production caveat?', ['Traces syscalls (open, connect, futex, read) in real time, though ptrace stops the target twice per syscall adding heavy overhead', 'strace compiles kernel modules', 'strace has zero performance impact', 'strace only inspects JavaScript'], 0, 'Use strace carefully on hot production paths; prefer perf or eBPF tools for low-overhead tracing.'],
      ['Epoll', 'Why does epoll (used by Node.js/nginx) scale to tens of thousands of idle sockets far better than select/poll?', ['epoll monitors registered fds in the kernel in O(ready fds) per wait instead of scanning all fds in O(N) on every call', 'epoll removes TCP handshakes', 'select only works on UDP', 'epoll disables kernel context switches'], 0, 'Event-driven readiness notification avoids linear scans over huge fd sets.'],
      ['Copy-on-Write', 'When fork() creates a child process on Linux, why doesn’t it immediately double RAM usage?', ['Page tables are marked Copy-on-Write (CoW); physical pages are duplicated only when either process writes to them', 'fork() shares all writable globals forever', 'Linux compresses child memory to swap', 'fork() clears parent heap'], 0, 'CoW makes process creation fast, though heavy writes (e.g. Redis BGSAVE during high churn) still trigger page copies.'],
      ['Capabilities', 'Why grant CAP_NET_BIND_SERVICE to a binary instead of running the whole service as root?', ['Lets a non-root process bind ports < 1024 (80/443) under least privilege without full UID 0 powers', 'Allows any user to read /etc/shadow', 'Disables SELinux/AppArmor', 'Encrypts socket traffic'], 0, 'Linux capabilities split root privileges into fine-grained units.']
    ]
  },

  Networking: {
    1: [
      ['IP', 'At which OSI layer does IP (Internet Protocol) operate?', ['Physical', 'Network', 'Application', 'Session'], 1, 'IP handles logical addressing and routing at Layer 3 (Network).'],
      ['DNS', 'What is the primary job of DNS?', ['Translate human-readable domain names into IP records', 'Encrypt web pages', 'Assign hardware MAC addresses', 'Compress HTTP payloads'], 0, 'DNS resolves domain names to IP addresses and service records.'],
      ['TCP vs UDP', 'Which transport protocol guarantees ordered, reliable byte-stream delivery?', ['TCP', 'UDP', 'ICMP', 'ARP'], 0, 'TCP uses sequence numbers, ACKs, and retransmissions for reliable ordered streams.'],
      ['Addresses', 'What is the loopback IPv4 address pointing to the local machine itself?', ['127.0.0.1', '192.168.1.1', '0.0.0.0', '255.255.255.255'], 0, '127.0.0.1 (::1 in IPv6) is localhost loopback.'],
      ['MAC vs IP', 'At which layer do Ethernet switches forward frames using MAC addresses?', ['Data Link (Layer 2)', 'Network (Layer 3)', 'Transport (Layer 4)', 'Application (Layer 7)'], 0, 'Switches operate primarily at Layer 2 using MAC tables.'],
      ['ICMP', 'Which tool uses ICMP Echo Request/Reply packets to test basic host reachability and RTT?', ['ping', 'nslookup', 'chmod', 'curl'], 0, 'ping measures round-trip time and packet loss via ICMP.'],
      ['DHCP', 'What does DHCP automatically assign to devices joining a network?', ['IP address, subnet mask, default gateway, and DNS servers', 'TLS certificates', 'SSH passwords', 'CPU clock speeds'], 0, 'DHCP automates host IP configuration.'],
      ['HTTP', 'Which protocol wraps HTTP inside encrypted transport?', ['HTTPS (HTTP over TLS)', 'FTP', 'Telnet', 'ARP'], 0, 'HTTPS secures HTTP over TLS.'],
      ['Bandwidth vs Latency', 'What does network latency (RTT) measure?', ['The time for a packet to travel to a destination and back', 'Maximum bits transferred per second', 'Cable diameter', 'Number of router ports'], 0, 'Latency is delay (ms); bandwidth/throughput is capacity (Mbps/Gbps).']
    ],
    2: [
      ['TCP handshake', 'What sequence of flags opens a TCP connection?', ['SYN -> SYN-ACK -> ACK', 'ACK -> SYN -> FIN', 'HELLO -> OK -> DATA', 'RST -> SYN -> ACK'], 0, 'TCP establishes connections via a 3-way handshake.'],
      ['Subnetting', 'What does a subnet mask (or /24 prefix) identify in an IPv4 address?', ['Which bits represent the network prefix vs the host identifier', 'The DNS server software', 'The TLS cipher suite', 'Cable length'], 0, 'Routers use network prefixes to decide local delivery vs forwarding to a gateway.'],
      ['NAT', 'Why do home/office routers use NAT (Network Address Translation)?', ['Allows many private RFC1918 LAN devices (192.168.x.x) to share a public IPv4 address', 'Replaces DNS', 'Encrypts all Wi-Fi traffic', 'Doubles TCP speed'], 0, 'NAT rewrites private source IP/port tuples to public endpoints.'],
      ['TLS', 'What does validating a server’s TLS certificate protect against?', ['Impersonation / man-in-the-middle servers lacking a trusted CA chain for that hostname', 'Weak user passwords', 'SQL injection', 'DDoS floods'], 0, 'Certificate verification binds the server’s public key to the requested domain name.'],
      ['UDP', 'Why do real-time voice/video calls and DNS queries often use UDP instead of TCP?', ['Avoids connection handshake and head-of-line retransmission delays when low latency matters more than replaying stale packets', 'UDP encrypts automatically', 'UDP guarantees zero packet loss', 'TCP cannot send binary data'], 0, 'UDP avoids stalling fresh frames behind a lost packet.'],
      ['Ports', 'What does a TCP/UDP port number identify on a host?', ['A specific socket/application endpoint on that host', 'The physical router model', 'The MAC address', 'The DNS registrar'], 0, 'IP addresses reach the host; ports demultiplex traffic to processes.'],
      ['ARP', 'What does ARP (Address Resolution Protocol) map on an IPv4 LAN?', ['An IPv4 address to its local Layer-2 MAC address', 'A domain name to IPv6', 'A port to a PID', 'A URL to HTML'], 0, 'Hosts ARP for the gateway/peer MAC before sending Ethernet frames.']
    ],
    3: [
      ['TCP Flow vs Congestion', 'How do TCP Flow Control (rwnd) and Congestion Control (cwnd) differ?', ['Flow control prevents overwhelming the receiver’s buffer; congestion control prevents overwhelming intermediate network links', 'Both measure DNS latency', 'Congestion control only runs on UDP', 'Flow control drops packets intentionally'], 0, 'The sender limits unacknowledged bytes by min(rwnd, cwnd).'],
      ['DNS Records', 'How do A, AAAA, and CNAME DNS records differ?', ['A maps name to IPv4, AAAA maps to IPv6, and CNAME aliases one domain name to another', 'CNAME maps directly to IPv4', 'AAAA is for mail servers', 'A is for TLS keys'], 0, 'Mail routing uses MX; domain verification often uses TXT.'],
      ['HTTP/2', 'How does HTTP/2 solve HTTP/1.1 application-level head-of-line blocking?', ['Multiplexes multiple concurrent request/response streams over a single TCP connection', 'Uses UDP instead of TCP', 'Opens 50 TCP sockets per image', 'Disables TLS'], 0, 'HTTP/2 multiplexing eliminates opening 6+ parallel TCP connections per origin (though TCP-level HOL remains until HTTP/3 QUIC).'],
      ['Traceroute', 'How does traceroute discover intermediate routers along a path?', ['Sends packets with incrementing IP TTL (1, 2, 3...) and logs ICMP Time Exceeded replies', 'Asks DNS for router names directly', 'Broadcasts ARP across the internet', 'Reads BGP tables from the client'], 0, 'Each hop decrements TTL and returns Time Exceeded when TTL reaches 0.'],
      ['Keep-Alive', 'Why do HTTP clients reuse persistent TCP connections (connection pooling / Keep-Alive)?', ['Avoids paying repeated TCP 3-way handshake + TLS handshake + TCP slow-start penalties on every request', 'Skips DNS validation permanently', 'Forces single-threaded requests', 'Eliminates HTTP headers'], 0, 'Connection reuse drastically lowers tail latency for APIs.']
    ],
    4: [
      ['HTTP/3 & QUIC', 'Why does QUIC (HTTP/3) run over UDP instead of TCP?', ['Implements independent multiplexed streams with built-in TLS 1.3 so packet loss in one stream does not stall unrelated streams', 'UDP is encrypted without keys', 'TCP does not support IPv6', 'QUIC skips congestion control'], 0, 'Eliminates TCP-layer head-of-line blocking across multiplexed streams and supports connection migration across Wi-Fi/5G.'],
      ['BGP', 'What is the role of BGP (Border Gateway Protocol) on the Internet?', ['Exchanges inter-domain reachability routes between Autonomous Systems (ASes)', 'Assigns LAN IP addresses', 'Resolves .com names to IPs', 'Monitors switch VLAN tags'], 0, 'BGP is the policy-driven routing protocol gluing Internet networks together.'],
      ['TIME_WAIT', 'Why can a server rapidly opening/closing thousands of outbound TCP connections hit ephemeral port exhaustion in TIME_WAIT?', ['Closed sockets linger in TIME_WAIT (typically 60–120s) to absorb delayed duplicate packets before reusing the 4-tuple', 'TIME_WAIT means the kernel crashed', 'Ports are limited to 100 per OS', 'TCP forgets port numbers immediately'], 0, 'Connection pooling avoids burning through ephemeral ports.'],
      ['TLS 1.3', 'How does TLS 1.3 improve handshake latency and security over TLS 1.2?', ['Cuts full handshake to 1-RTT (with optional 0-RTT resumption) and removes legacy weak/non-PFS ciphers', 'Removes certificates completely', 'Uses RC4 for speed', 'Requires 4 round trips'], 0, 'TLS 1.3 enforces forward secrecy (ECDHE) and faster connection setup.'],
      ['MTU / Fragmentation', 'What happens when a packet exceeds a link’s MTU with the Don’t Fragment (DF) bit set and ICMP Fragmentation Needed is blocked by a firewall?', ['Path MTU blackhole: large TLS/data transfers hang silently even though small pings succeed', 'TCP doubles speed', 'Routers shrink HTTP headers', 'DNS switches to UDP'], 0, 'Blocking all ICMP breaks Path MTU Discovery (PMTUD).']
    ],
    5: [
      ['Anycast', 'How do global CDNs and root DNS servers route users to the nearest PoP using the same IP address?', ['BGP Anycast announces the same IP prefix from multiple PoPs worldwide so routing selects topologically close paths', 'Round-robin ARP', 'Hardcoded browser tables', 'Multicast MAC flooding'], 0, 'Anycast provides low latency and resilience, though stateful TCP relies on stable routing during a flow.'],
      ['Bufferbloat', 'What causes "bufferbloat" and how do AQM algorithms like FQ-CoDel fix it?', ['Oversized router/modem queues fill up under bulk downloads, inflating latency to seconds; FQ-CoDel keeps queues short and isolates flows', 'Insufficient RAM on web browsers', 'Small TCP receive windows', 'DNS TTL expiration'], 0, 'Smart queue management drops/ECN-marks packets early before latency spikes.'],
      ['mTLS', 'In service-to-service zero-trust architectures, what does mutual TLS (mTLS) add beyond standard server TLS?', ['Both client and server present and verify X.509 certificates, authenticating both workloads cryptographically', 'Replaces TCP with UDP', 'Disables cipher suites', 'Stores JWTs in DNS'], 0, 'mTLS authenticates both endpoints at the transport layer.'],
      ['SYN Flood', 'How do SYN cookies defend servers against TCP SYN flood DoS attacks?', ['Encodes connection state cryptographically into the initial sequence number without allocating TCB memory until the final ACK arrives', 'Drops all TCP traffic', 'Blocks port 443', 'Increases backlog queue to infinity'], 0, 'Defers server state allocation until 3-way handshake completion proves a real peer IP.'],
      ['TCP BBR vs Cubic', 'How does BBR congestion control differ philosophically from loss-based algorithms like Cubic?', ['BBR models bottleneck bandwidth and minimum RTT to pace sending rather than waiting for packet drops to back off', 'BBR ignores packet loss forever', 'Cubic uses UDP', 'BBR disables ACKs'], 0, 'Loss-based algorithms fill buffers until drops occur; BBR aims for high throughput with minimal queue buildup.']
    ]
  },

  Security: {
    1: [
      ['Authentication', 'What does Multi-Factor Authentication (MFA) require?', ['Two or more independent verification factors (something you know, have, or are)', 'Two different passwords', 'A longer username', 'Sharing an OTP by email with support'], 0, 'MFA pairs independent factor categories to block password-only compromise.'],
      ['SQL Injection', 'How should applications prevent SQL injection when querying a database?', ['Use parameterized queries / prepared statements', 'Remove spaces from user input', 'Use longer database column names', 'Validate only in HTML'], 0, 'Parameter binding keeps untrusted data strictly separate from SQL commands.'],
      ['Passwords', 'How must servers store user passwords in a database?', ['As salted, slow password hashes (scrypt, Argon2, or bcrypt)', 'In plaintext inside a private table', 'Encrypted with a reversible shared key', 'As Base64 strings'], 0, 'Salted slow hashing resists rainbow tables and offline brute-force cracking.'],
      ['Authorization', 'What is the principle of least privilege?', ['Grant each user or service only the minimum permissions required for its task', 'Give every developer admin rights', 'Share one root password', 'Disable audit logs'], 0, 'Least privilege limits blast radius if an account or component is compromised.'],
      ['Transport', 'What does HTTPS (TLS) protect between browser and server?', ['Confidentiality, integrity in transit, and server authenticity', 'The server database from SQL injection', 'The user’s PC from local malware', 'Code correctness'], 0, 'TLS protects data on the wire, not application authorization logic.'],
      ['Secrets', 'Where must secret API keys (like database service keys or GROQ_API_KEY) NEVER be placed?', ['In frontend browser JavaScript/HTML or committed public Git repos', 'In server-side environment variables', 'In a secrets manager', 'In server memory only'], 0, 'Anything sent to the browser is readable by any user.'],
      ['Updates', 'Why is timely patching of dependencies and OS packages critical?', ['Applies fixes for publicly known vulnerabilities (CVEs) before attackers exploit them', 'Makes HTML smaller', 'Removes need for HTTPS', 'Speeds up CSS'], 0, 'Known vulnerabilities are rapidly scanned and exploited in the wild.'],
      ['Access control', 'Where must permission checks for protected actions be enforced?', ['On the server for every API request', 'Only by hiding buttons in the UI', 'Only in client-side JS', 'In CSS rules'], 0, 'Attackers can send HTTP requests directly, bypassing any UI hiding.'],
      ['XSS', 'What is Cross-Site Scripting (XSS)?', ['Injecting untrusted JavaScript that executes inside another user’s browser session', 'Guessing a database password', 'Sending too many ping packets', 'Encrypting disk files'], 0, 'XSS lets attacker scripts act as the victim inside the origin.']
    ],
    2: [
      ['XSS defense', 'How do you safely render untrusted user strings (like a student’s name) in HTML/DOM?', ['Context-aware HTML escaping or textContent (never raw innerHTML)', 'Strip <script> with a single regex', 'Wrap in <div> tags', 'Store in localStorage first'], 0, 'Proper escaping / textContent ensures text is never parsed as markup or event attributes.'],
      ['Authn vs Authz', 'What is the distinction between Authentication and Authorization?', ['Authentication verifies who you are; authorization checks what actions/resources you are permitted to access', 'They are synonyms', 'Authorization checks passwords; authentication checks roles', 'Neither runs on the server'], 0, 'Both must be checked cleanly on protected routes.'],
      ['Cookies', 'What do HttpOnly, Secure, and SameSite=Lax flags on a session cookie protect against?', ['HttpOnly blocks JS access (XSS theft); Secure restricts to HTTPS; SameSite=Lax mitigates cross-site CSRF', 'They encrypt the database', 'They prevent weak passwords', 'They block SQL injection'], 0, 'Hardened cookie attributes provide defense-in-depth for sessions.'],
      ['CSRF', 'What is Cross-Site Request Forgery (CSRF)?', ['A malicious site tricks an authenticated user’s browser into sending an unintended state-changing request with their cookies', 'Stealing a password via SQL', 'Brute-forcing a login form', 'Scanning open ports'], 0, 'Anti-CSRF tokens, SameSite cookies, and Origin validation defeat CSRF.'],
      ['Rate limiting', 'Why apply rate limits on login, signup, and password-reset endpoints?', ['Slows down credential stuffing, brute-force password/OTP guessing, and account spam', 'Improves CSS rendering', 'Encrypts cookies', 'Prevents XSS'], 0, 'Rate limiting + generic error messages protect authentication flows.'],
      ['Enumeration', 'Why should failed login and forgot-password endpoints return identical generic messages for unknown vs existing emails?', ['Prevents account enumeration (attackers discovering which emails are registered)', 'Saves database CPU', 'Required by JSON syntax', 'Helps users guess passwords'], 0, 'Uniform error responses and timing avoid leaking account existence.'],
      ['Password reset', 'How should 6-digit password reset codes be stored and bounded?', ['Store an HMAC/hash of the code with short expiry (e.g. 15 min) and a strict attempt limit (e.g. 5 tries)', 'Store plaintext code forever', 'Print the code in the HTTP response', 'Allow unlimited guesses'], 0, 'Short TTL + capped attempts prevent brute-forcing 6-digit codes.']
    ],
    3: [
      ['Timing attacks', 'Why use crypto.timingSafeEqual when comparing HMAC signatures or password hashes?', ['Standard === returns early on the first mismatched byte, which can leak secret bytes via timing side channels', 'timingSafeEqual encrypts the buffer', '=== cannot compare Buffers', 'timingSafeEqual skips length checks'], 0, 'Constant-time comparison prevents timing leakage.'],
      ['CSP', 'What does a strict Content-Security-Policy (CSP) without external script-src or frame-ancestors help stop?', ['Limits script execution sources against XSS and blocks clickjacking framing', 'Replaces server SQL parameterization', 'Compresses JS files', 'Hashes passwords'], 0, 'CSP acts as a strong browser-enforced defense-in-depth layer.'],
      ['IDOR / BOLA', 'A student changes /attempt/abc to /attempt/xyz in an API URL. How must the server prevent reading another student’s exam?', ['Filter the query by BOTH attempt_id AND authenticated session user_id (404/403 if mismatched)', 'Hide the URL in the sidebar', 'Use sequential integer IDs', 'Check only if logged in'], 0, 'Object-level authorization must bind every resource lookup to the authenticated owner or authorized role.'],
      ['RLS', 'In Supabase/PostgreSQL architectures where only a backend Node service accesses tables, why enable RLS and revoke anon/authenticated grants?', ['Ensures anyone holding the public anon key cannot read or mutate tables directly via PostgREST', 'Makes SQL queries 10x faster', 'Automatically logs users in', 'Encrypts backups'], 0, 'Defense in depth: even if public keys are exposed, database permissions block direct client access.'],
      ['Session invalidation', 'What happens if you change a password or log out, yet an attacker holds a copy of an old stateless cookie?', ['Without server-side revocation (e.g., session_version check or session table), old tokens stay valid until expiry; bumping session_version invalidates them immediately', 'Browsers notify attackers to delete cookies', 'HTTPS revokes cookies automatically', 'Cookies self-destruct after 1 request'], 0, 'Checking sessionVersion against the DB on every request enables instant global revocation.'],
      ['SSRF', 'What is Server-Side Request Forgery (SSRF)?', ['Tricking a server into fetching attacker-chosen internal URLs (e.g. cloud metadata 169.254.169.254 or localhost admin ports)', 'Injecting HTML into a blog comment', 'Flooding DNS with UDP packets', 'Guessing JWT secrets'], 0, 'Validate/allowlist outbound target hosts and block private/link-local IP ranges after DNS resolution.']
    ],
    4: [
      ['OAuth CSRF', 'Why is an unpredictable HMAC-signed state parameter mandatory in OAuth 2.0 login flows?', ['Prevents login CSRF where an attacker links their own Google/OAuth identity or session into a victim’s browser', 'Encrypts the OAuth access token', 'Speeds up redirects', 'Replaces client_secret'], 0, 'Binding state to an HttpOnly cookie verifies the callback matches the initiating browser session.'],
      ['Prototype pollution', 'Why reject keys "__proto__", "constructor", and "prototype" when validating untrusted JSON state objects?', ['Recursive object operations on those keys can corrupt Object.prototype across the server runtime', 'JSON.parse forbids those strings', 'SQLite crashes on underscores', 'React uses __proto__ for keys'], 0, 'Explicitly guarding prototype-pollution keys protects Node services handling arbitrary JSON.'],
      ['Privilege escalation', 'Why must server signup/profile endpoints ignore user-supplied "role": "admin" fields?', ['Mass assignment vulnerabilities let attackers self-promote to admin if request bodies are spread directly into DB writes', 'Admins cannot have emails', 'PostgreSQL rejects role strings', 'Cookies cannot store roles'], 0, 'Always allowlist mutable fields explicitly on the server.'],
      ['Crypto', 'Why is AES-GCM (authenticated encryption) preferred over unauthenticated AES-CBC without an HMAC?', ['AES-GCM provides both confidentiality and integrity/authenticity tags, preventing padding-oracle and ciphertext tampering attacks', 'AES-CBC cannot encrypt strings', 'AES-GCM needs no key', 'AES-GCM is a password hash'], 0, 'Authenticated encryption (AEAD) detects any ciphertext modification before decryption.'],
      ['Fail closed', 'What does "fail closed" mean in security engineering?', ['If an auth check, signature verification, or policy lookup errors out, deny access by default rather than allowing through', 'Shut down the database permanently', 'Hide all error logs on the server', 'Disable HTTPS on timeout'], 0, 'Failure paths must never grant unintended access.']
    ],
    5: [
      ['Supply chain', 'How do lockfiles (package-lock.json with integrity hashes), minimal dependencies, and CI pinning defend against supply-chain attacks?', ['Pin exact reviewed versions and cryptographic tarballs so compromised upstream minor/patch releases are not silently pulled in', 'They scan passwords at login', 'They encrypt node_modules at runtime', 'They block all network calls'], 0, 'Zero/minimal-dependency servers + pinned integrity hashes dramatically shrink supply-chain exposure.'],
      ['Key rotation', 'How should a production system rotate HMAC signing secrets or encryption keys without instantly breaking active sessions or encrypted data?', ['Tag tokens/ciphertexts with a key ID (kid), verify against current + prior key during a transition window, and sign new ones with the new key', 'Overwrite the key immediately and wipe the DB', 'Hardcode two identical keys', 'Disable signatures during deploy'], 0, 'Key versioning enables zero-downtime secret rotation.'],
      ['Side channels', 'Besides password comparison, where else can subtle side-channel leaks occur in web APIs?', ['Different error messages or response latency between "email exists" vs "email missing" during login/signup/forgot-password', 'CSS animation frame rates', 'Using 200 OK on health checks', 'Using UTF-8'], 0, 'Constant-shape responses and dummy work (e.g. hashing dummy password on unknown email) mitigate timing enumeration.'],
      ['TOCTOU', 'Give an example of a Time-of-Check to Time-of-Use (TOCTOU) security flaw in an assessment or banking API.', ['Checking submitted_at IS NULL in JS, then updating later without WHERE submitted_at IS NULL, letting two parallel requests double-submit or double-spend', 'Using HTTPS instead of HTTP', 'Storing UUIDs in uppercase', 'Using prepared statements'], 0, 'Enforce invariants atomically inside the database transaction/conditional UPDATE + unique partial index.'],
      ['Zero Trust', 'What core assumption differentiates Zero Trust network architecture from perimeter-only security?', ['Never implicitly trust traffic solely because it originates inside a private VPC/LAN; authenticate, authorize, and encrypt every hop', 'Disable all firewalls', 'Store secrets in client cookies', 'Trust all internal IPs permanently'], 0, 'Assuming potential breach inside the perimeter limits lateral movement.']
    ]
  },

  'Machine Learning': {
    1: [
      ['Overfitting', 'What does overfitting mean in machine learning?', ['The model memorizes training noise and performs poorly on unseen test data', 'The model has zero parameters', 'The model trains too quickly', 'The dataset has too many test samples'], 0, 'Overfitting hurts generalization to new data.'],
      ['Supervised vs Unsupervised', 'Which task is supervised learning?', ['Predicting house prices or spam labels from labeled training examples', 'K-means clustering without labels', 'PCA dimensionality reduction', 'Market basket association without targets'], 1 === 0 ? 0 : 0, 'Supervised learning learns from input-label pairs (X, y).'],
      ['Evaluation', 'Why keep a held-out test set untouched during training and hyperparameter tuning?', ['To get an unbiased estimate of generalization on unseen data', 'To make training faster', 'To increase label noise', 'To avoid feature scaling'], 0, 'Tuning on the test set leaks evaluation information and inflates apparent accuracy.'],
      ['Tasks', 'Predicting a continuous numeric quantity like temperature or salary is called...', ['Regression', 'Classification', 'Clustering', 'Tokenization'], 0, 'Regression outputs continuous values; classification outputs discrete classes.'],
      ['Tasks', 'Predicting whether an email is spam or not spam is called...', ['Classification', 'Clustering', 'Regression', 'PCA'], 0, 'Classification predicts discrete categorical labels.'],
      ['Underfitting', 'What is a typical sign of underfitting?', ['Poor performance on BOTH training and validation data', '100% training accuracy and 50% test accuracy', 'Zero training samples', 'Too many epochs'], 0, 'Underfit models lack capacity or features to capture the underlying pattern.'],
      ['Features', 'What are features (X) vs target (y) in tabular ML?', ['Features are input variables; target is the output value to predict', 'Target is always an image', 'Features are hidden weights', 'They are synonyms'], 0, 'Models learn a mapping from input features X to target y.'],
      ['Splitting', 'In train/validation/test splitting, what is the validation set used for?', ['Model selection and tuning hyperparameters before final test evaluation', 'Final unbiased reporting after shipping', 'Deleting outliers', 'Generating synthetic labels'], 0, 'Validation guides tuning while keeping the test set untouched until the end.'],
      ['Clustering', 'Which algorithm groups unlabeled data into K clusters around centroids?', ['K-Means', 'Logistic Regression', 'Decision Tree Classifier', 'Linear Regression'], 0, 'K-Means partitions unlabeled data into K clusters.']
    ],
    2: [
      ['Data leakage', 'Why must scalers (StandardScaler) and imputers be fitted ONLY on training folds before transforming validation/test data?', ['Fitting on all data leaks test distribution statistics (mean/std) into training', 'Test sets cannot be scaled', 'It reduces dataset rows', 'Python throws TypeError otherwise'], 0, 'Use sklearn Pipelines so preprocessing fits strictly inside each training split.'],
      ['Metrics', 'Why can accuracy be misleading on a dataset where 99% of transactions are legitimate and 1% are fraud?', ['Predicting "legitimate" for every row gets 99% accuracy while catching 0% of fraud', 'Accuracy cannot be computed on binary classes', 'Accuracy is always negative', 'Fraud labels are strings'], 0, 'Imbalanced classification needs precision, recall, F1, or PR-AUC.'],
      ['Cross-validation', 'What is the main benefit of k-fold cross-validation?', ['Uses every sample for both training and validation across folds to estimate performance more reliably', 'Eliminates the need for any held-out test set in all cases', 'Makes models 10x smaller', 'Fixes label errors automatically'], 0, 'k-fold CV reduces variance of validation estimates on modest datasets.'],
      ['Metrics', 'In binary classification, what does Recall measure?', ['Of all actual positive cases, what fraction did the model correctly detect (TP / (TP + FN))?', 'Of all predicted positives, how many were right', 'Overall fraction correct', 'Training loss'], 0, 'High recall is critical when missing positives (e.g. disease/fraud) is costly.'],
      ['Metrics', 'What does Precision measure?', ['Of all predicted positive cases, what fraction were actually positive (TP / (TP + FP))?', 'Fraction of actual negatives caught', 'Area under ROC curve', 'Mean squared error'], 0, 'Precision vs recall trades off false positives against false negatives.'],
      ['Encoding', 'Why use one-hot encoding instead of integer encoding (0, 1, 2) for nominal unordered categories like City?', ['Linear/distance models would otherwise assume false ordinal ordering/distances (e.g. Paris > London)', 'Strings cannot be stored in CSV', 'One-hot encoding reduces columns', 'Integers cause NaN'], 0, 'Ordinal integers imply numeric spacing that does not exist for nominal categories.'],
      ['Regularization', 'What does L2 (Ridge) or L1 (Lasso) regularization add to the training objective?', ['A penalty on parameter magnitude to discourage overly complex weights and reduce overfitting', 'Extra training rows', 'Higher learning rate', 'Test labels'], 0, 'L1 also promotes sparsity by driving weak feature weights to zero.']
    ],
    3: [
      ['Bias-Variance', 'How do high bias and high variance relate to underfitting and overfitting?', ['High bias corresponds to underfitting (oversimplified assumptions); high variance corresponds to overfitting (sensitivity to training noise)', 'High variance means underfitting', 'Both mean zero training error', 'Bias only affects test sets'], 0, 'Model complexity trades off bias against variance.'],
      ['Trees & Ensembles', 'How do Random Forests and Gradient Boosted Trees (XGBoost/LightGBM) differ in training ensembles?', ['Random Forest trains independent trees on bootstrapped samples (bagging, reducing variance); Boosting trains trees sequentially correcting prior residuals (reducing bias)', 'Random Forest trains sequentially; Boosting is parallel', 'Both train a single deep tree', 'Boosting averages random linear models only'], 0, 'Bagging reduces variance; boosting iteratively lowers bias.'],
      ['Time series', 'Why is random k-fold CV invalid for time-series forecasting?', ['Random splitting lets future observations leak into training to predict the past', 'Time series has no features', 'Models cannot read timestamps', 'Cross-validation requires 100 folds'], 0, 'Use walk-forward / expanding-window time-series splits respecting temporal order.'],
      ['ROC vs PR', 'When is Precision-Recall AUC (PR-AUC) much more informative than ROC-AUC?', ['On severely imbalanced datasets where false positives matter against rare positives', 'Only when classes are 50/50', 'Only for regression', 'When probabilities are uncalibrated'], 0, 'ROC-AUC can look deceptively high when true negatives dominate the false-positive rate denominator.'],
      ['Feature scaling', 'Which models are most sensitive to unscaled features (e.g. income in 100,000s vs age 0–100)?', ['Distance-based (KNN, SVM, K-Means) and gradient-descent models (Logistic Regression, Neural Nets); tree splits are largely scale-invariant', 'Decision Trees only', 'Naive Bayes only', 'Random Forest splits break without scaling'], 0, 'Tree thresholds depend only on feature ordering, not linear scale.'],
      ['Leakage', 'A churn model achieves 99.5% AUC using a column "cancellation_email_sent_at". What is wrong?', ['Target/future leakage: that column is created only after churn happens and won’t exist at prediction time', 'The model needs more layers', 'AUC should be 100%', 'Dates cannot be parsed'], 0, 'Audit every feature against what is strictly known at inference time.']
    ],
    4: [
      ['Calibration', 'Why might a tree ensemble or SVM output poorly calibrated probabilities even with high AUC, and how do you fix it?', ['Rank-ordering can be good while probability scale is distorted; apply Platt scaling or isotonic regression on a held-out calibration split', 'Normalize features again', 'Threshold at 0.5 always', 'Increase tree depth'], 0, 'Probability calibration ensures predicted 0.80 actually corresponds to ~80% empirical event rate.'],
      ['SHAP & Interpretability', 'Why can permutation feature importance mislead when two features are strongly collinear?', ['Permuting one correlated feature leaves its twin intact so importance appears artificially small or split arbitrarily', 'Permutation takes O(1) time', 'Collinear features always have 0 correlation', 'Tree models ignore collinear features completely'], 0, 'Correlated predictors share signal; inspect correlation clusters and conditional/grouped importance.'],
      ['Optimization', 'What happens in gradient descent if the learning rate is set far too high?', ['Updates overshoot the minimum and loss oscillates or diverges to NaN', 'Training converges in 1 step accurately', 'Weights stay frozen at zero', 'Overfitting disappears'], 0, 'Use learning-rate schedules, warmup, and gradient clipping as needed.'],
      ['Class weights & Thresholds', 'Why tune the decision threshold separately from training loss when false negatives cost 10× more than false positives?', ['Optimal Bayes decision threshold shifts below 0.5 according to the asymmetric cost ratio without distorting calibrated probabilities', 'Threshold tuning changes model weights', '0.5 is optimal for all costs', 'Softmax requires 0.5'], 0, 'Separate probability estimation from cost-sensitive thresholding.'],
      ['Distribution shift', 'How do covariate shift and concept drift differ in deployed ML systems?', ['Covariate shift changes input distribution P(X); concept drift changes the relationship P(Y|X) itself', 'They are identical', 'Concept drift only happens in training', 'Covariate shift changes labels only'], 0, 'Monitoring both feature drift and live outcome labels catches silent production decay.']
    ],
    5: [
      ['Double descent / Regularization', 'Why must modern ML pipelines monitor validation loss carefully when scaling capacity, and use early stopping / weight decay?', ['Controls effective complexity and generalization gap even in overparameterized regimes', 'Weight decay deletes training data', 'Early stopping increases training error intentionally to 100%', 'Capacity never affects variance'], 0, 'Explicit regularization and validation monitoring anchor real-world generalization.'],
      ['Causal vs Predictive', 'Why can deploying a high-accuracy predictive churn model to trigger discounts backfire causally?', ['Correlation != uplift: offering discounts to "persuadable" vs "sure-thing" vs "lost-cause" users requires uplift/causal modeling (CATE), not just raw churn risk', 'Random Forests cannot predict probabilities', 'Discounts increase training accuracy', 'Uplift models need no data'], 0, 'Intervention policies optimize treatment effect (uplift), not baseline outcome probability.'],
      ['Evaluation / Leakage', 'When users appear multiple times across rows (sessions/transactions), why use GroupKFold by user_id instead of StratifiedKFold?', ['Prevents the same user’s quirks/history from appearing in both train and validation, which leaks user identity across splits', 'GroupKFold is faster', 'StratifiedKFold ignores labels', 'GroupKFold balances classes automatically'], 0, 'Entity-grouped splits mirror real unseen-user generalization.'],
      ['Serving skew', 'What causes training-serving skew in production ML?', ['Different feature computation logic, missing-value handling, or stale offline vs online joins between training pipelines and live inference', 'Using Python 3.11 instead of 3.10', 'Using float32 weights', 'Logging predictions'], 0, 'Shared feature definitions/stores eliminate subtle offline-online parity bugs.'],
      ['Active learning / Labeling', 'When labeling budget is scarce, what does uncertainty sampling prioritize?', ['Queries human labels for unlabeled samples near the model’s decision boundary (highest entropy/margin uncertainty) while auditing for outlier traps', 'Randomly drops 90% of samples', 'Labels only 100%-confident predictions', 'Duplicates training labels'], 0, 'Focuses expensive labeling effort where model uncertainty is highest.']
    ]
  },

  Statistics: {
    1: [
      ['Center', 'What is the mean of 2, 4, and 6?', ['3', '4', '5', '6'], 1, '(2 + 4 + 6) / 3 = 4.'],
      ['Outliers', 'Which measure of center is far less distorted by one extreme outlier?', ['Median', 'Mean', 'Sum', 'Range'], 0, 'Median depends on middle rank rather than outlier magnitude.'],
      ['Spread', 'What is the range of a dataset?', ['Maximum minus minimum value', 'Mean minus median', 'Standard deviation squared', 'Count of values'], 0, 'Range = max - min.'],
      ['Mode', 'What is the mode of [3, 5, 5, 8, 9]?', ['5', '6', '3', '9'], 0, '5 appears most frequently (twice).'],
      ['Probability', 'Probability values for any valid event always lie between...', ['0 and 1 (inclusive)', '-1 and 1', '0 and 100 only', '1 and infinity'], 0, 'Probabilities satisfy 0 ≤ P(E) ≤ 1.'],
      ['Complement', 'If P(rain) = 0.3, what is P(no rain)?', ['0.7', '0.3', '0.09', '1.3'], 0, 'P(not E) = 1 - P(E) = 0.7.'],
      ['Spread', 'What does standard deviation summarize?', ['Typical spread/dispersion of values around the mean', 'The smallest value', 'Sample size', 'Number of categories'], 0, 'Standard deviation is the square root of variance in original units.'],
      ['Variance', 'How are variance and standard deviation related?', ['Variance is standard deviation squared', 'Standard deviation is variance squared', 'They are unrelated', 'Variance is always smaller than 1'], 0, 'Var(X) = SD(X)².'],
      ['Visualization', 'Which chart displays the distribution of a single continuous numeric variable in bins?', ['Histogram', 'Pie chart', 'Line chart of IDs', 'Radar chart'], 0, 'Histograms bin numeric values to show distribution shape.']
    ],
    2: [
      ['Probability', 'For independent events A and B with P(B) > 0, what is P(A | B)?', ['P(A)', 'P(B)', 'P(A) + P(B)', '0'], 0, 'Independence means observing B does not change the probability of A.'],
      ['Sampling', 'What typically happens to the standard error of the sample mean when random sample size increases 4×?', ['Standard error halves (scales as 1/√n)', 'Standard error quadruples', 'Standard error stays identical', 'Population mean changes'], 0, 'SE = σ / √n, so 4× n reduces SE by √4 = 2.'],
      ['Correlation', 'What does a Pearson correlation r near 0 establish by itself?', ['Little linear association in the sample (nonlinear relationships can still exist)', 'Zero relationship of any kind', 'Causation', 'Equal means'], 0, 'Correlation measures linear association only.'],
      ['Causation', 'Why does observational correlation between ice cream sales and drownings not prove ice cream causes drownings?', ['Confounding variable (hot summer weather increases both independently)', 'Sample size is too small', 'Correlation cannot exceed 0.5', 'Variance is zero'], 0, 'Confounders create spurious associations without causal links.'],
      ['Percentiles', 'What does the Interquartile Range (IQR = Q3 - Q1) capture?', ['The middle 50% spread of the ordered distribution', 'The top 10% only', 'The full min-to-max span', 'The sample mean'], 0, 'IQR is robust to extreme tails.'],
      ['Mutually exclusive', 'If A and B are mutually exclusive (disjoint), what is P(A or B)?', ['P(A) + P(B)', 'P(A) × P(B)', 'P(A) - P(B)', '1'], 0, 'Disjoint events cannot happen together, so probabilities add directly.'],
      ['Normal dist', 'In a normal distribution, roughly what percentage of values fall within ±1 standard deviation of the mean?', ['About 68%', 'About 95%', 'About 99.7%', '50%'], 0, '68-95-99.7 empirical rule for ±1σ, ±2σ, ±3σ.'],
      ['Sampling bias', 'Why can an optional online poll of 10,000 visitors give a worse estimate than a true random sample of 1,000?', ['Self-selection / response bias is not cured by simply making a biased sample larger', '10,000 is too big to average', 'Random samples have zero variance', 'Online polls always have negative p-values'], 0, 'More biased data yields high-precision bias, not accuracy.']
    ],
    3: [
      ['Confidence intervals', 'What is the frequentist meaning of a 95% confidence interval procedure?', ['Across repeated random samples, ~95% of intervals built by this procedure cover the fixed population parameter', 'There is a 95% chance the parameter moves inside this interval', '95% of individual data points fall inside the interval', 'The null hypothesis is 95% true'], 0, 'Confidence refers to long-run coverage of the interval procedure.'],
      ['Hypothesis testing', 'What does a p-value measure?', ['Probability of observing a test statistic at least as extreme as yours assuming the null hypothesis is true', 'Probability that the null hypothesis is true', 'Probability the result is practically important', '1 minus sample accuracy'], 0, 'A p-value is P(data >= observed | H0), NOT P(H0 | data).'],
      ['Errors', 'What are Type I and Type II errors?', ['Type I: false positive (rejecting true H0); Type II: false negative (failing to reject false H0)', 'Type I: syntax error; Type II: rounding error', 'Type I: false negative; Type II: false positive', 'Both mean biased sampling'], 0, 'α bounds Type I error rate; power = 1 - β measures avoiding Type II error.'],
      ['Central Limit Theorem', 'What does the Central Limit Theorem (CLT) state about sample means for sufficiently large i.i.d. samples with finite variance?', ['The sampling distribution of the sample mean approaches normality even when the underlying population is skewed', 'Every individual data point becomes normal', 'Variance drops to 0 at n=30', 'Median equals mode'], 0, 'CLT underpins t-tests and normal approximations for sample averages.'],
      ['Bayes theorem', 'A rare disease affects 1% of people; a test has 95% sensitivity and 5% false-positive rate. Why is a positive test result still often <20% likely to be truly diseased?', ['Low base rate (1% prevalence) means false positives from the 99% healthy population outnumber true positives', 'Sensitivity is too low', 'Bayes theorem ignores specificity', 'Test accuracy is 0%'], 0, 'Base-rate neglect mistakes P(+|disease) for P(disease|+).'],
      ['Regression', 'What does R² (coefficient of determination) measure in linear regression?', ['Fraction of variance in the target explained by the linear model', 'Slope of the line', 'Causal effect size', 'Whether residuals are independent'], 0, 'High R² does not verify linearity or rule out omitted confounders.']
    ],
    4: [
      ['Multiple testing', 'If you run 20 independent hypothesis tests at α = 0.05 where all nulls are true, what is the chance of at least one false positive?', ['1 - 0.95^20 ≈ 64%', 'Still 5%', '0%', '100%'], 0, 'Multiple comparisons inflate family-wise error; apply Bonferroni or Benjamini-Hochberg (FDR) corrections.'],
      ['Statistical power', 'What increases the statistical power of an A/B test?', ['Larger sample size, larger true effect size, lower outcome variance, or higher α', 'Smaller sample size', 'Noisy measurements', 'Lowering α to 0.0001'], 0, 'Underpowered studies miss real effects and exaggerate effect sizes among significant hits.'],
      ['Simpson’s paradox', 'What happens in Simpson’s paradox?', ['An aggregate trend reverses direction when data are stratified by a confounding subgroup variable', 'Mean equals standard deviation', 'Sample variance becomes negative', 'p-value exceeds 1'], 0, 'Always inspect subgroup sizes and causal structure before trusting pooled percentages.'],
      ['Bootstrap', 'How does non-parametric bootstrapping estimate confidence intervals without assuming normality?', ['Repeatedly resamples n observations WITH replacement from the observed sample to approximate the sampling distribution', 'Generates synthetic Gaussian noise only', 'Splits data 50/50 once', 'Drops outliers'], 0, 'Bootstrapping works flexibly for medians, ratios, and custom estimators (assuming i.i.d. data).'],
      ['Regression diagnostics', 'What does heteroscedasticity in linear regression residuals indicate?', ['Residual variance changes across predicted values, making standard OLS standard errors unreliable unless robust (HC) SEs or transforms are used', 'Features are categorical', 'R² equals 1', 'The slope is always zero'], 0, 'Plot residuals vs fitted values to check linearity and homoscedasticity.']
    ],
    5: [
      ['Bayesian vs Frequentist', 'How does a 95% Bayesian credible interval differ conceptually from a frequentist confidence interval?', ['Conditional on the observed data and prior, there is 95% posterior probability the parameter lies inside the credible interval', 'Credible intervals ignore observed data', 'Confidence intervals require priors', 'Both have identical interpretations'], 0, 'Bayesian inference treats parameters as random variables updated via likelihood × prior.'],
      ['Peeking in A/B tests', 'Why does repeatedly checking a fixed-horizon p-value daily and stopping the moment p < 0.05 inflate false positives badly?', ['Optional stopping violates fixed-sample error guarantees; use sequential testing (alpha spending / always-valid p-values) or fixed sample sizes', 'Daily checks reduce sample size', 'p-values only work on Tuesdays', 'Randomization breaks overnight'], 0, 'Peeking without sequential correction can push false-positive rates well above 20–30%.'],
      ['MLE vs MAP', 'How does Maximum A Posteriori (MAP) estimation relate to Maximum Likelihood Estimation (MLE) + regularization?', ['MAP maximizes prior × likelihood; a Gaussian prior yields L2 regularization and a Laplace prior yields L1 regularization', 'MAP ignores the likelihood', 'MLE uses stronger priors', 'They are unrelated'], 0, 'Regularization penalties have exact Bayesian prior equivalents under MAP.'],
      ['Survivorship bias', 'Give a classic real-world consequence of survivorship bias in statistical analysis.', ['Analyzing only surviving companies/students/aircraft omits failed cases, systematically overestimating success rates and misidentifying protective traits', 'Using median instead of mean', 'Sorting samples chronologically', 'Rounding decimals'], 0, 'Check who is missing from the dataset before drawing conclusions from survivors.'],
      ['MCMC / Posteriors', 'Why are MCMC samplers (like HMC/NUTS) used in complex hierarchical Bayesian models?', ['Closed-form normalizing integrals over high-dimensional parameter spaces are intractable, so MCMC draws correlated samples from the posterior', 'MCMC runs faster than closed-form addition', 'MCMC removes the need for a likelihood', 'MCMC guarantees zero variance'], 0, 'Diagnostics like R-hat and effective sample size (ESS) verify MCMC convergence.']
    ]
  }
};

// Also give R, MATLAB, Data Analysis, Data Science, Docker, Cloud Computing, Computer Architecture, Operating Systems,
// Computer Vision, Deep Learning, Object-Oriented Programming dedicated level-differentiated banks!
// To keep code concise while guaranteeing zero cross-skill pollution and >=24 distinct questions per level,
// let's generate curated + verified domain-specific questions cleanly in `question-banks/extra-skills.js`!

function getCoreCsQuestions(skill, level) {
  const base = CORE_CS[skill] && CORE_CS[skill][level] ? [...CORE_CS[skill][level]] : [];
  if (skill === 'DSA') base.push(...dsaGen(level));
  if (skill === 'Statistics') base.push(...statsGen(level));
  if (skill === 'Networking') base.push(...netGen(level));
  return base;
}

module.exports = { CORE_CS, getCoreCsQuestions };

