/* Chapters 26-27 — Graph applications; weighted graph applications. */

window.CURRICULUM.add({
  id: 26,
  part: 3,
  title: "Graph Applications",
  subtitle: "Vertices, edges, and the two traversals that answer most graph questions.",
  objectives: [
    "Represent a graph as an adjacency list and as an adjacency matrix, and choose between them.",
    "Traverse a graph with depth-first search and with breadth-first search.",
    "Find the shortest path in an unweighted graph and rebuild it from parent links.",
    "Find connected components, detect cycles, and order tasks with a topological sort."
  ],
  sections: [
    {
      id: "26.1",
      title: "Graphs and Their Representations",
      body: [
        "A **graph** is a set of **vertices** (also called nodes) and a set of **edges** that join pairs of vertices. A road map, a friendship network, a course catalogue, and the legal moves of a puzzle are all graphs.",
        "An edge can be **directed** (one way, drawn with an arrow) or **undirected** (both ways). It can carry a **weight**, which is a number such as a distance or a cost. A **path** is a sequence of edges that joins one vertex to another. A **cycle** is a path that returns to its start. A graph is **connected** when a path joins every pair of vertices.",
        "Two representations cover almost every program you will write.",
        "| | Adjacency list | Adjacency matrix |\n| --- | --- | --- |\n| Shape | `vector<vector<int>>` | `int m[n][n]` |\n| Memory | O(V + E) | O(V^2) |\n| Test edge (u, v) | O(degree of u) | O(1) |\n| List all neighbours | O(degree of u) | O(V) |\n| Best for | sparse graphs | dense graphs, small V |",
        "The adjacency list wins for most real graphs, because real graphs are sparse: a road network with a million junctions has only a few million edges, not a million million.",
        "The listings below use the same six-vertex graph throughout the chapter, so you can compare the traversals directly. Vertices are numbered 0 to 5 and named A to F. The edges are A-B, A-C, B-D, C-D, D-E, and E-F."
      ],
      code: [
        {
          title: "Listing 26.1 — an adjacency list",
          code: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        int u = e[0], v = e[1];\n        adj[u].push_back(v);\n        adj[v].push_back(u);   // undirected: add both directions\n    }\n\n    for (int v = 0; v < N; v++) {\n        cout << name[v] << \":\";\n        for (int w : adj[v]) cout << \" \" << name[w];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "A: B C\nB: A D\nC: A D\nD: B C E\nE: D F\nF: E"
        },
        {
          title: "Listing 26.2 — the same graph as a matrix",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    string name[N] = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    int m[N][N] = {0};\n\n    for (auto& e : edges) {\n        int u = e[0], v = e[1];\n        m[u][v] = 1;\n        m[v][u] = 1;\n    }\n\n    for (int i = 0; i < N; i++) {\n        cout << name[i] << \":\";\n        for (int j = 0; j < N; j++) cout << \" \" << m[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "A: 0 1 1 0 0 0\nB: 1 0 0 1 0 0\nC: 1 0 0 1 0 0\nD: 0 1 1 0 1 0\nE: 0 0 0 1 0 1\nF: 0 0 0 0 1 0"
        }
      ],
      callout: {
        type: "warning",
        title: "Undirected means two entries",
        text: "For an undirected edge you must add both `adj[u].push_back(v)` and `adj[v].push_back(u)`. Forget the second line and half the graph disappears, which looks like a broken traversal rather than a broken build."
      },
      keypoints: [
        "A graph is vertices plus edges; edges may be directed and weighted.",
        "An adjacency list costs O(V + E) memory and suits sparse graphs.",
        "An adjacency matrix answers \"is there an edge?\" in O(1) and costs O(V^2)."
      ]
    },
    {
      id: "26.2",
      title: "Depth-First Search",
      body: [
        "**Depth-first search** (DFS) follows one edge as far as it can go, then backs up and tries the next edge. It is the natural way to answer \"what can I reach from here?\" and \"is there a cycle?\".",
        "The algorithm needs a `visited` array. Without it, a cycle makes the search run forever. The recursive form is three lines: mark the vertex, visit it, then recurse on every unvisited neighbour.",
        "```cpp\nvoid dfs(int v) {\n    seen[v] = true;\n    visit(v);\n    for (int w : adj[v]) if (!seen[w]) dfs(w);\n}\n```",
        "The iterative form uses an explicit `stack`. Push the start vertex, then repeat: pop, skip it if it was already seen, mark it, and push its unvisited neighbours. Push the neighbours in reverse order if you want the same visiting order as the recursive version.",
        "DFS visits every vertex once and looks at every edge twice (once from each end), so it costs O(V + E). The recursion depth can reach V, which matters on a long path: a million-vertex chain will overflow the call stack. Chapter 17 covers that limit."
      ],
      code: [
        {
          title: "Listing 26.3 — recursive DFS",
          code: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nvoid dfs(int v, const vector<vector<int>>& adj, vector<bool>& seen,\n         const vector<string>& name, vector<string>& order) {\n    seen[v] = true;\n    order.push_back(name[v]);\n    for (int w : adj[v]) {\n        if (!seen[w]) dfs(w, adj, seen, name, order);\n    }\n}\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<bool> seen(N, false);\n    vector<string> order;\n    dfs(0, adj, seen, name, order);\n\n    for (size_t i = 0; i < order.size(); i++) cout << (i ? \" \" : \"\") << order[i];\n    cout << endl;\n    return 0;\n}",
          output: "A B D C E F"
        },
        {
          title: "Listing 26.4 — the same search with an explicit stack",
          code: "#include <iostream>\n#include <vector>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<bool> seen(N, false);\n    vector<string> order;\n    stack<int> st;\n    st.push(0);\n\n    while (!st.empty()) {\n        int v = st.top();\n        st.pop();\n        if (seen[v]) continue;\n        seen[v] = true;\n        order.push_back(name[v]);\n        for (int i = (int)adj[v].size() - 1; i >= 0; i--) {\n            int w = adj[v][i];\n            if (!seen[w]) st.push(w);\n        }\n    }\n\n    for (size_t i = 0; i < order.size(); i++) cout << (i ? \" \" : \"\") << order[i];\n    cout << endl;\n    return 0;\n}",
          output: "A B D C E F"
        }
      ],
      callout: {
        type: "tip",
        title: "Mark on push, or mark on pop?",
        text: "The recursive version marks when it enters a vertex. The iterative version above marks when it pops, and skips duplicates. Both are correct; marking on push avoids duplicate stack entries but needs the mark in two places."
      },
      walkthrough: {
        title: "Following the recursion into the graph",
        code: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nvoid dfs(int v, const vector<vector<int>>& adj, vector<bool>& seen,\n         const vector<string>& name) {\n    seen[v] = true;\n    cout << name[v] << \" \";\n    for (int w : adj[v]) {\n        if (!seen[w]) dfs(w, adj, seen, name);\n    }\n}\n\nint main() {\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\"};\n    vector<vector<int>> adj(4);\n    adj[0] = {1, 2};\n    adj[1] = {0, 3};\n    adj[2] = {0, 3};\n    adj[3] = {1, 2};\n    vector<bool> seen(4, false);\n    dfs(0, adj, seen, name);\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 23, vars: { v: "0", seen: "none" }, note: "`main` calls `dfs(0)`. The call stack holds one frame." },
          { line: 8, vars: { v: "0", seen: "A" }, note: "Vertex A is marked before any neighbour is touched. This is what stops the search from coming back into A." },
          { line: 9, vars: { v: "0", seen: "A" }, note: "A is printed. The order list so far is `A`." },
          { line: 11, vars: { v: "0", w: "1", seen: "A" }, note: "The first neighbour is B (index 1). It is unvisited, so the search goes deeper instead of trying C." },
          { line: 8, vars: { v: "1", seen: "A, B" }, note: "A second frame starts for B. The stack now holds `dfs(0)` and `dfs(1)`." },
          { line: 11, vars: { v: "1", w: "3", seen: "A, B" }, note: "B's neighbours are A (seen) and D. The search dives to D." },
          { line: 8, vars: { v: "3", seen: "A, B, D" }, note: "D is marked. Its neighbours are B (seen) and C, so C comes next." },
          { line: 8, vars: { v: "2", seen: "A, B, D, C" }, note: "C is marked. All four vertices are now seen, so the remaining calls return without doing work." }
        ]
      },
      keypoints: [
        "DFS goes as deep as possible before it backs up.",
        "The visited array is required; without it a cycle loops forever.",
        "DFS costs O(V + E) and can recurse V levels deep."
      ]
    },
    {
      id: "26.3",
      title: "Breadth-First Search and Shortest Paths",
      body: [
        "**Breadth-first search** (BFS) visits every vertex at distance 1, then every vertex at distance 2, and so on. It uses a **queue** instead of a stack, and that single change produces a completely different order.",
        "BFS answers the shortest-path question in an unweighted graph. The first time it reaches a vertex is along a shortest path, because all shorter paths were explored in earlier rounds. Store the distance when you first reach a vertex, and never change it.",
        "To rebuild the path, keep a `parent` array. When BFS reaches `w` from `v`, set `parent[w] = v`. Afterwards, walk backwards from the target to the start and reverse the result.",
        "BFS also costs O(V + E). It uses O(V) extra memory for the queue, which can hold most of the graph at once; DFS uses O(V) for the stack but usually far less in practice."
      ],
      code: [
        {
          title: "Listing 26.5 — BFS distances from A",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<int> dist(N, -1);\n    queue<int> q;\n    dist[0] = 0;\n    q.push(0);\n\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (dist[w] == -1) {\n                dist[w] = dist[v] + 1;\n                q.push(w);\n            }\n        }\n    }\n\n    for (int v = 0; v < N; v++) cout << (v ? \" \" : \"\") << name[v] << \":\" << dist[v];\n    cout << endl;\n    return 0;\n}",
          output: "A:0 B:1 C:1 D:2 E:3 F:4"
        },
        {
          title: "Listing 26.6 — rebuild the shortest path",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<int> parent(N, -1);\n    vector<bool> seen(N, false);\n    queue<int> q;\n    seen[0] = true;\n    q.push(0);\n\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (!seen[w]) {\n                seen[w] = true;\n                parent[w] = v;\n                q.push(w);\n            }\n        }\n    }\n\n    vector<string> path;\n    for (int v = 5; v != -1; v = parent[v]) path.push_back(name[v]);\n    reverse(path.begin(), path.end());\n\n    for (size_t i = 0; i < path.size(); i++) cout << (i ? \" -> \" : \"\") << path[i];\n    cout << endl;\n    return 0;\n}",
          output: "A -> B -> D -> E -> F"
        }
      ],
      callout: {
        type: "note",
        title: "Why BFS gives the shortest path",
        text: "BFS works in rounds. Round k holds every vertex at distance k. A vertex is marked in the first round that reaches it, so its recorded distance is the smallest possible."
      },
      walkthrough: {
        title: "Watching the queue grow",
        code: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    vector<vector<int>> adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};\n    vector<int> dist(4, -1);\n    queue<int> q;\n    dist[0] = 0;\n    q.push(0);\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (dist[w] == -1) {\n                dist[w] = dist[v] + 1;\n                q.push(w);\n            }\n        }\n    }\n    for (int d : dist) cout << d << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 10, vars: { dist: "0,-1,-1,-1", queue: "" }, note: "The start vertex gets distance 0. Every other distance is still -1, which means \"not reached\"." },
          { line: 11, vars: { dist: "0,-1,-1,-1", queue: "0" }, note: "A is pushed. The queue holds the frontier." },
          { line: 13, vars: { v: "0", dist: "0,-1,-1,-1", queue: "" }, note: "A is removed from the front. Its neighbours are B and C." },
          { line: 17, vars: { v: "0", w: "1", dist: "0,1,-1,-1", queue: "1" }, note: "B is unvisited, so its distance is 0 + 1 and it joins the queue." },
          { line: 17, vars: { v: "0", w: "2", dist: "0,1,1,-1", queue: "1,2" }, note: "C gets the same distance. Both vertices at distance 1 are now in the queue." },
          { line: 13, vars: { v: "1", dist: "0,1,1,-1", queue: "2" }, note: "B is removed next. Its neighbours are A (seen) and D." },
          { line: 17, vars: { v: "1", w: "3", dist: "0,1,1,2", queue: "2,3" }, note: "D is reached from B at distance 2. When C is processed later, D is already seen, so its distance is not changed." }
        ]
      },
      keypoints: [
        "BFS uses a queue; DFS uses a stack or recursion.",
        "In an unweighted graph, BFS finds shortest paths.",
        "A parent array turns the search into a path."
      ]
    },
    {
      id: "26.4",
      title: "Connected Components and Cycles",
      body: [
        "A graph may fall apart into several pieces. Each piece is a **connected component**. To find them, run a traversal from every vertex that is still unvisited, and count one component per run.",
        "The loop is the whole algorithm:",
        "```cpp\nfor (int v = 0; v < N; v++) {\n    if (!seen[v]) {\n        component++;\n        dfs(v);   // marks everything reachable from v\n    }\n}\n```",
        "**Cycle detection** in an undirected graph uses DFS with one extra parameter: the parent of the current vertex. An edge back to an already visited vertex that is not the parent closes a cycle. In a directed graph the test is different: you need three colours (white, grey, black), and a grey neighbour means a back edge.",
        "Both checks cost O(V + E). They are the two most common interview questions about graphs, and both are small changes to the traversal you already wrote."
      ],
      code: [
        {
          title: "Listing 26.7 — two components",
          code: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nvoid dfs(int v, const vector<vector<int>>& adj, vector<bool>& seen,\n         const vector<string>& name, vector<string>& group) {\n    seen[v] = true;\n    group.push_back(name[v]);\n    for (int w : adj[v]) {\n        if (!seen[w]) dfs(w, adj, seen, name, group);\n    }\n}\n\nint main() {\n    const int N = 7;   // A..F plus an isolated G\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\", \"G\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<bool> seen(N, false);\n    int component = 0;\n    for (int v = 0; v < N; v++) {\n        if (!seen[v]) {\n            component++;\n            vector<string> group;\n            dfs(v, adj, seen, name, group);\n            cout << \"component \" << component << \":\";\n            for (const string& s : group) cout << \" \" << s;\n            cout << endl;\n        }\n    }\n    return 0;\n}",
          output: "component 1: A B D C E F\ncomponent 2: G"
        },
        {
          title: "Listing 26.8 — is there a cycle?",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nbool hasCycle(int v, int parent, const vector<vector<int>>& adj, vector<bool>& seen) {\n    seen[v] = true;\n    for (int w : adj[v]) {\n        if (!seen[w]) {\n            if (hasCycle(w, v, adj, seen)) return true;\n        } else if (w != parent) {\n            return true;   // a visited neighbour that is not our parent closes a cycle\n        }\n    }\n    return false;\n}\n\nint main() {\n    vector<vector<int>> square = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};\n    vector<vector<int>> tree = {{1, 2}, {0}, {0}};\n\n    vector<bool> seen1(4, false);\n    cout << \"square: \" << (hasCycle(0, -1, square, seen1) ? \"cycle\" : \"no cycle\") << endl;\n\n    vector<bool> seen2(3, false);\n    cout << \"tree: \" << (hasCycle(0, -1, tree, seen2) ? \"cycle\" : \"no cycle\") << endl;\n    return 0;\n}",
          output: "square: cycle\ntree: no cycle"
        }
      ],
      callout: {
        type: "warning",
        title: "The parent test is not optional",
        text: "Without `w != parent`, every undirected edge looks like a cycle, because you can always walk back to the vertex you came from. The parent is the one visited neighbour that is not a cycle."
      },
      keypoints: [
        "One traversal per unvisited vertex finds all components.",
        "Undirected cycle test: a visited neighbour that is not the parent.",
        "Directed cycle test: a neighbour that is still grey."
      ]
    },
    {
      id: "26.5",
      title: "Topological Sort",
      body: [
        "A **directed acyclic graph** (DAG) models tasks with prerequisites: courses, build steps, spreadsheet formulas. A **topological sort** lists the vertices so that every edge points forward. Every DAG has at least one such order; a graph with a cycle has none.",
        "**Kahn's algorithm** is BFS on indegrees. Count the incoming edges of every vertex. Put every vertex with indegree 0 in a queue. Repeatedly remove one, append it to the order, and subtract one from each of its neighbours' indegrees. A neighbour that reaches 0 joins the queue.",
        "If the order ends up shorter than the number of vertices, the graph has a cycle: some vertices never reached indegree 0.",
        "The cost is O(V + E) with a queue. Use a `priority_queue` with `greater<>` if you need the smallest available task first, which makes the output deterministic."
      ],
      code: [
        {
          title: "Listing 26.9 — course order with Kahn's algorithm",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 5;\n    vector<string> course = {\"CS1\", \"CS2\", \"CS3\", \"CS4\", \"CS5\"};\n    vector<vector<int>> next(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};\n\n    vector<int> indegree(N, 0);\n    for (auto& e : edges) {\n        next[e[0]].push_back(e[1]);\n        indegree[e[1]]++;\n    }\n\n    queue<int> q;\n    for (int v = 0; v < N; v++) {\n        if (indegree[v] == 0) q.push(v);\n    }\n\n    vector<int> order;\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        order.push_back(v);\n        for (int w : next[v]) {\n            indegree[w]--;\n            if (indegree[w] == 0) q.push(w);\n        }\n    }\n\n    if ((int)order.size() != N) {\n        cout << \"cycle: no valid order\" << endl;\n    } else {\n        for (size_t i = 0; i < order.size(); i++) cout << (i ? \" \" : \"\") << course[order[i]];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "CS1 CS2 CS3 CS4 CS5"
        }
      ],
      callout: {
        type: "note",
        title: "Many valid orders",
        text: "A topological sort is not unique. CS2 and CS3 have no order between them, so either could come first. The algorithm's output depends on the order in which ready vertices enter the queue."
      },
      walkthrough: {
        title: "Indegrees fall to zero",
        code: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    vector<vector<int>> next = {{1, 2}, {3}, {3}, {4}, {}};\n    vector<int> indegree(n, 0);\n    for (int v = 0; v < n; v++)\n        for (int w : next[v]) indegree[w]++;\n    queue<int> q;\n    for (int v = 0; v < n; v++) if (indegree[v] == 0) q.push(v);\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        cout << v << \" \";\n        for (int w : next[v]) {\n            indegree[w]--;\n            if (indegree[w] == 0) q.push(w);\n        }\n    }\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 11, vars: { indegree: "0,1,1,2,1" }, note: "Every edge adds one to its target: 1 has one prerequisite, 2 has one, 3 has two, 4 has one." },
          { line: 13, vars: { indegree: "0,1,1,2,1", queue: "0" }, note: "Only vertex 0 has indegree 0, so it is the only task that can start." },
          { line: 15, vars: { v: "0", indegree: "0,1,1,2,1", queue: "" }, note: "Task 0 is taken from the front of the queue." },
          { line: 17, vars: { v: "0", indegree: "0,1,1,2,1", output: "0 " }, note: "Task 0 is appended to the order. It is safe to run now, because nothing must come before it." },
          { line: 19, vars: { v: "0", indegree: "0,0,0,2,1", queue: "" }, note: "Its two neighbours lose one prerequisite each, so both reach 0." },
          { line: 20, vars: { v: "0", indegree: "0,0,0,2,1", queue: "1,2" }, note: "Both ready tasks join the queue. The loop repeats until the queue is empty, and the final order is 0 1 2 3 4." }
        ]
      },
      keypoints: [
        "A topological order exists only for a DAG.",
        "Kahn's algorithm removes vertices with indegree 0.",
        "A short order means a cycle."
      ]
    },
    {
      id: "26.6",
      title: "Choosing a Traversal",
      body: [
        "Both traversals visit the same vertices. The question is which one answers your question with the least work.",
        "| Question | Use | Why |\n| --- | --- | --- |\n| Is there a path from A to B? | either | both stop when they find B |\n| What is the shortest path (unweighted)? | BFS | visits in distance order |\n| What is the shortest path (weighted)? | Dijkstra (Chapter 27) | BFS ignores weights |\n| Are all vertices reachable? | either | count the visited vertices |\n| Is there a cycle? | DFS | parent or colour test |\n| Order tasks with prerequisites | Kahn (BFS on indegrees) | natural fit |\n| Find one path, not the shortest | DFS | less memory on wide graphs |",
        "Real systems use these traversals constantly. A social network suggests friends of friends with BFS. A web crawler follows links with BFS or DFS. A puzzle solver explores states with BFS when it wants the fewest moves. A build tool orders compilation units with a topological sort.",
        "The pattern to remember: **a graph algorithm is a traversal plus one array**. DFS adds a stack, BFS adds a queue, shortest paths add a distance array, path rebuilding adds a parent array, cycle detection adds a parent or a colour, and topological sort adds an indegree array."
      ],
      code: [
        {
          title: "Listing 26.10 — one graph, both traversals",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<bool> seen(N, false);\n    queue<int> q;\n    q.push(0);\n    seen[0] = true;\n    cout << \"bfs:\";\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        cout << \" \" << name[v];\n        for (int w : adj[v]) {\n            if (!seen[w]) {\n                seen[w] = true;\n                q.push(w);\n            }\n        }\n    }\n    cout << endl;\n\n    vector<bool> seen2(N, false);\n    stack<int> st;\n    st.push(0);\n    cout << \"dfs:\";\n    while (!st.empty()) {\n        int v = st.top();\n        st.pop();\n        if (seen2[v]) continue;\n        seen2[v] = true;\n        cout << \" \" << name[v];\n        for (int i = (int)adj[v].size() - 1; i >= 0; i--) {\n            if (!seen2[adj[v][i]]) st.push(adj[v][i]);\n        }\n    }\n    cout << endl;\n    return 0;\n}",
          output: "bfs: A B C D E F\ndfs: A B D C E F"
        }
      ],
      keypoints: [
        "BFS answers distance questions; DFS answers structure questions.",
        "Every graph algorithm here is a traversal plus one extra array.",
        "Both traversals cost O(V + E) on an adjacency list."
      ]
    }
  ],
  examples: [
    {
      title: "How much of the network can A reach?",
      statement: "A network of six computers is wired as in the chapter graph. Count the computers reachable from A, and report the largest distance.",
      approach: [
        "Run BFS from A and record a distance for every vertex.",
        "Count the vertices whose distance is not -1.",
        "The largest recorded distance is the eccentricity of A."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<int> dist(N, -1);\n    queue<int> q;\n    dist[0] = 0;\n    q.push(0);\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (dist[w] == -1) {\n                dist[w] = dist[v] + 1;\n                q.push(w);\n            }\n        }\n    }\n\n    int reached = 0, farthest = 0;\n    for (int d : dist) {\n        if (d != -1) {\n            reached++;\n            if (d > farthest) farthest = d;\n        }\n    }\n    cout << \"reachable: \" << reached << \" of \" << N << endl;\n    cout << \"farthest: \" << farthest << endl;\n    return 0;\n}",
      output: "reachable: 6 of 6\nfarthest: 4",
      discussion: "If the graph had a second component, `reached` would be smaller than N. That single comparison is the connectivity test."
    },
    {
      title: "Friends of friends",
      statement: "Suggest every person exactly two steps away from A in the chapter graph. Do not suggest people who are one step away.",
      approach: [
        "Run BFS from A and keep the distances.",
        "Print the vertices whose distance is exactly 2."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<int> dist(N, -1);\n    queue<int> q;\n    dist[0] = 0;\n    q.push(0);\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (dist[w] == -1) {\n                dist[w] = dist[v] + 1;\n                q.push(w);\n            }\n        }\n    }\n\n    cout << \"suggestions:\";\n    for (int v = 0; v < N; v++) {\n        if (dist[v] == 2) cout << \" \" << name[v];\n    }\n    cout << endl;\n    return 0;\n}",
      output: "suggestions: D",
      discussion: "A real suggestion system also ranks candidates by the number of shared friends. That needs a second pass over the edges, not a different traversal."
    },
    {
      title: "A valid course order",
      statement: "Five courses have prerequisites CS1 before CS2, CS1 before CS3, CS2 before CS4, CS3 before CS4, and CS4 before CS5. Print one valid order.",
      approach: [
        "Model each course as a vertex and each prerequisite as a directed edge.",
        "Run Kahn's algorithm from the courses with no prerequisites.",
        "Check that the order contains all five courses."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 5;\n    vector<string> course = {\"CS1\", \"CS2\", \"CS3\", \"CS4\", \"CS5\"};\n    vector<vector<int>> next(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};\n\n    vector<int> indegree(N, 0);\n    for (auto& e : edges) {\n        next[e[0]].push_back(e[1]);\n        indegree[e[1]]++;\n    }\n\n    queue<int> q;\n    for (int v = 0; v < N; v++) if (indegree[v] == 0) q.push(v);\n\n    vector<int> order;\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        order.push_back(v);\n        for (int w : next[v]) {\n            if (--indegree[w] == 0) q.push(w);\n        }\n    }\n\n    if ((int)order.size() != N) {\n        cout << \"impossible: the prerequisites form a cycle\" << endl;\n    } else {\n        for (size_t i = 0; i < order.size(); i++) cout << (i ? \" -> \" : \"\") << course[order[i]];\n        cout << endl;\n    }\n    return 0;\n}",
      output: "CS1 -> CS2 -> CS3 -> CS4 -> CS5",
      discussion: "Add the edge CS5 before CS1 and the order shrinks to fewer than five courses. That is how a build tool reports a circular dependency."
    }
  ],
  problems: [
    {
      title: "Degree of every vertex",
      level: 1,
      prompt: "For the chapter graph (A-B, A-C, B-D, C-D, D-E, E-F), print the degree of each vertex, then the total number of edges.",
      hint: "The degree is the size of the adjacency list. Each undirected edge is stored twice, so the sum of the degrees is twice the number of edges.",
      solution: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    int sum = 0;\n    for (int v = 0; v < N; v++) {\n        cout << name[v] << \":\" << adj[v].size() << \" \";\n        sum += (int)adj[v].size();\n    }\n    cout << endl;\n    cout << \"edges: \" << sum / 2 << endl;\n    return 0;\n}",
      output: "A:2 B:2 C:2 D:3 E:2 F:1 \nedges: 6",
      explain: "The sum of the degrees counts every edge twice, once from each end. Dividing by two gives the edge count without storing the edges again."
    },
    {
      title: "Is the graph connected?",
      level: 1,
      prompt: "Write `bool connected(const vector<vector<int>>& adj)` that returns true when one traversal reaches every vertex. Test it on the chapter graph and on the same graph plus an isolated vertex G.",
      hint: "Count the visited vertices after one DFS from vertex 0 and compare with the number of vertices.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid dfs(int v, const vector<vector<int>>& adj, vector<bool>& seen) {\n    seen[v] = true;\n    for (int w : adj[v]) if (!seen[w]) dfs(w, adj, seen);\n}\n\nbool connected(const vector<vector<int>>& adj) {\n    vector<bool> seen(adj.size(), false);\n    dfs(0, adj, seen);\n    for (bool s : seen) if (!s) return false;\n    return true;\n}\n\nint main() {\n    vector<vector<int>> g = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3, 5}, {4}};\n    vector<vector<int>> g2 = g;\n    g2.push_back({});   // isolated vertex 6\n\n    cout << \"graph: \" << (connected(g) ? \"connected\" : \"not connected\") << endl;\n    cout << \"with G: \" << (connected(g2) ? \"connected\" : \"not connected\") << endl;\n    return 0;\n}",
      output: "graph: connected\nwith G: not connected",
      explain: "One traversal from any vertex reaches a whole component. If the visited count is smaller than V, another component exists."
    },
    {
      title: "Shortest path length",
      level: 2,
      prompt: "Print the number of edges on the shortest path from A to F in the chapter graph, and the path itself.",
      hint: "BFS with a distance array, then a parent array for the path.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<int>> adj(N);\n    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}, {4, 5}};\n    for (auto& e : edges) {\n        adj[e[0]].push_back(e[1]);\n        adj[e[1]].push_back(e[0]);\n    }\n\n    vector<int> dist(N, -1), parent(N, -1);\n    queue<int> q;\n    dist[0] = 0;\n    q.push(0);\n    while (!q.empty()) {\n        int v = q.front();\n        q.pop();\n        for (int w : adj[v]) {\n            if (dist[w] == -1) {\n                dist[w] = dist[v] + 1;\n                parent[w] = v;\n                q.push(w);\n            }\n        }\n    }\n\n    vector<string> path;\n    for (int v = 5; v != -1; v = parent[v]) path.push_back(name[v]);\n    reverse(path.begin(), path.end());\n\n    cout << \"distance: \" << dist[5] << endl;\n    for (size_t i = 0; i < path.size(); i++) cout << (i ? \" -> \" : \"\") << path[i];\n    cout << endl;\n    return 0;\n}",
      output: "distance: 4\nA -> B -> D -> E -> F",
      explain: "The distance is the number of edges, not the number of vertices. The path has five vertices and four edges."
    },
    {
      title: "Cycle in a directed graph",
      level: 3,
      prompt: "Write `bool hasDirectedCycle(int n, const vector<vector<int>>& next)` using three colours: 0 unvisited, 1 in progress, 2 finished. Test a graph with the cycle 0 to 1 to 2 to 0, and a DAG.",
      hint: "A neighbour with colour 1 is on the current recursion path, so it closes a cycle. A neighbour with colour 2 is finished and safe.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nbool visit(int v, const vector<vector<int>>& next, vector<int>& colour) {\n    colour[v] = 1;\n    for (int w : next[v]) {\n        if (colour[w] == 1) return true;\n        if (colour[w] == 0 && visit(w, next, colour)) return true;\n    }\n    colour[v] = 2;\n    return false;\n}\n\nbool hasDirectedCycle(int n, const vector<vector<int>>& next) {\n    vector<int> colour(n, 0);\n    for (int v = 0; v < n; v++) {\n        if (colour[v] == 0 && visit(v, next, colour)) return true;\n    }\n    return false;\n}\n\nint main() {\n    vector<vector<int>> cyclic = {{1}, {2}, {0}};\n    vector<vector<int>> dag = {{1, 2}, {2}, {}};\n\n    cout << \"cyclic: \" << (hasDirectedCycle(3, cyclic) ? \"cycle\" : \"no cycle\") << endl;\n    cout << \"dag: \" << (hasDirectedCycle(3, dag) ? \"cycle\" : \"no cycle\") << endl;\n    return 0;\n}",
      output: "cyclic: cycle\ndag: no cycle",
      explain: "Grey means \"still on the stack\". Reaching a grey vertex means the path returned to itself. Black means the vertex and all its descendants are finished."
    },
    {
      title: "Bipartite check",
      level: 2,
      prompt: "A graph is bipartite when its vertices split into two groups with no edge inside a group. Test it by colouring with BFS: give the start colour 0, give every neighbour the opposite colour, and report a conflict. Test the chapter graph and a triangle.",
      hint: "A conflict is an edge whose two ends have the same colour.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nbool bipartite(const vector<vector<int>>& adj) {\n    vector<int> colour(adj.size(), -1);\n    for (size_t start = 0; start < adj.size(); start++) {\n        if (colour[start] != -1) continue;\n        colour[start] = 0;\n        queue<int> q;\n        q.push((int)start);\n        while (!q.empty()) {\n            int v = q.front();\n            q.pop();\n            for (int w : adj[v]) {\n                if (colour[w] == -1) {\n                    colour[w] = 1 - colour[v];\n                    q.push(w);\n                } else if (colour[w] == colour[v]) {\n                    return false;\n                }\n            }\n        }\n    }\n    return true;\n}\n\nint main() {\n    vector<vector<int>> path = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};\n    vector<vector<int>> triangle = {{1, 2}, {0, 2}, {0, 1}};\n\n    cout << \"path: \" << (bipartite(path) ? \"bipartite\" : \"not bipartite\") << endl;\n    cout << \"triangle: \" << (bipartite(triangle) ? \"bipartite\" : \"not bipartite\") << endl;\n    return 0;\n}",
      output: "path: bipartite\ntriangle: not bipartite",
      explain: "A graph is bipartite exactly when it has no odd cycle. The triangle is the smallest counterexample, and the colouring test finds it in one pass."
    },
    {
      title: "Shortest path through a maze",
      level: 3,
      prompt: "A 5 by 5 grid uses `#` for a wall and `.` for an open cell. Find the fewest moves from the top-left cell to the bottom-right cell, moving up, down, left, and right. Print the number of moves, or -1 when no path exists.",
      hint: "Treat each open cell as a vertex. BFS from (0,0) with a distance grid; a cell's neighbours are the four cells around it that are open and inside the grid.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    vector<string> grid = {\n        \".#...\",\n        \".#.#.\",\n        \"...#.\",\n        \".#...\",\n        \"...#.\"\n    };\n    const int R = 5, C = 5;\n    vector<vector<int>> dist(R, vector<int>(C, -1));\n    queue<pair<int, int>> q;\n    dist[0][0] = 0;\n    q.push({0, 0});\n\n    int dr[4] = {-1, 1, 0, 0};\n    int dc[4] = {0, 0, -1, 1};\n\n    while (!q.empty()) {\n        auto [r, c] = q.front();\n        q.pop();\n        for (int k = 0; k < 4; k++) {\n            int nr = r + dr[k], nc = c + dc[k];\n            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;\n            if (grid[nr][nc] == '#' || dist[nr][nc] != -1) continue;\n            dist[nr][nc] = dist[r][c] + 1;\n            q.push({nr, nc});\n        }\n    }\n\n    cout << \"moves: \" << dist[R - 1][C - 1] << endl;\n    return 0;\n}",
      output: "moves: 8",
      explain: "The grid is a graph in disguise: cells are vertices and side-by-side open cells are edges. BFS then gives the fewest moves, because every move costs the same."
    }
  ],
  quiz: [
    {
      q: "How much memory does an adjacency list need for V vertices and E edges?",
      options: ["O(V)", "O(V + E)", "O(V^2)", "O(E^2)"],
      answer: 1,
      explain: "One list per vertex plus one entry per edge direction. The matrix needs O(V^2) whatever E is."
    },
    {
      q: "Which structure does breadth-first search use?",
      options: ["A stack", "A queue", "A priority queue", "A hash table"],
      answer: 1,
      explain: "BFS takes the oldest waiting vertex, which is a queue. DFS takes the newest, which is a stack."
    },
    {
      q: "In an unweighted graph, which traversal finds the fewest-edge path?",
      options: ["DFS", "BFS", "Either one", "Neither"],
      answer: 1,
      explain: "BFS visits vertices in distance order, so the first arrival is along a shortest path."
    },
    {
      q: "Why does DFS need a visited array?",
      options: ["To save memory", "To avoid visiting a vertex twice and looping forever", "To sort the vertices", "To store the distances"],
      answer: 1,
      explain: "A cycle would send the search round and round. The visited array stops it."
    },
    {
      q: "A topological sort returns fewer vertices than the graph has. What does that mean?",
      options: ["The graph is disconnected", "The graph has a cycle", "The graph is weighted", "The queue was too small"],
      answer: 1,
      explain: "Vertices on a cycle never reach indegree 0, so they never enter the order."
    },
    {
      q: "In the undirected cycle test, which neighbour must be ignored?",
      options: ["Every visited neighbour", "The parent", "Every unvisited neighbour", "The start vertex"],
      answer: 1,
      explain: "The edge back to the parent is the edge you arrived on, not a cycle."
    }
  ]
});

window.CURRICULUM.add({
  id: 27,
  part: 3,
  title: "Weighted Graph Applications",
  subtitle: "When every edge has a price: cheapest routes with Dijkstra, cheapest networks with spanning trees.",
  objectives: [
    "Store a weighted graph and read a cost table from it.",
    "Run Dijkstra's algorithm with a priority queue and rebuild the cheapest route.",
    "Explain why Dijkstra needs non-negative weights, and use Bellman-Ford when they are not.",
    "Build a minimum spanning tree with Kruskal or Prim, and tell it apart from a shortest-path tree."
  ],
  sections: [
    {
      id: "27.1",
      title: "Weighted Graphs",
      body: [
        "A **weighted graph** gives every edge a number: distance, time, price, or risk. The weight belongs to the edge, not to the vertex.",
        "An adjacency list now stores pairs. `adj[u]` holds `{v, w}` for every edge from `u` to `v` with weight `w`. For an undirected graph, add the pair in both directions with the same weight.",
        "The chapter uses one road network throughout. Six towns A to F are joined by roads with these distances in kilometres:",
        "| Road | km | Road | km |\n| --- | --- | --- | --- |\n| A-B | 4 | C-D | 8 |\n| A-C | 2 | C-E | 10 |\n| B-C | 1 | D-E | 2 |\n| B-D | 5 | D-F | 6 |\n| | | E-F | 3 |",
        "Two different questions can be asked about this network, and they have different answers. **What is the cheapest route from A to F?** is a shortest-path question. **What is the cheapest set of roads that connects all six towns?** is a minimum-spanning-tree question. Chapter 27 answers both."
      ],
      code: [
        {
          title: "Listing 27.1 — a weighted adjacency list",
          code: "#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);   // {neighbour, weight}\n\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        int u = e[0], v = e[1], w = e[2];\n        adj[u].push_back({v, w});\n        adj[v].push_back({u, w});\n    }\n\n    for (int v = 0; v < N; v++) {\n        cout << name[v] << \":\";\n        for (auto& [w, weight] : adj[v]) cout << \" \" << name[w] << \"(\" << weight << \")\";\n        cout << endl;\n    }\n    return 0;\n}",
          output: "A: B(4) C(2)\nB: A(4) C(1) D(5)\nC: A(2) B(1) D(8) E(10)\nD: B(5) C(8) E(2) F(6)\nE: C(10) D(2) F(3)\nF: D(6) E(3)"
        }
      ],
      callout: {
        type: "note",
        title: "Weighted BFS is not enough",
        text: "BFS counts edges, not cost. In this network BFS reaches F in three edges (A-B-D-F) for 15 km, while the cheapest route costs 13 km over five edges. Weights change the answer, so the algorithm must change too."
      },
      keypoints: [
        "A weighted edge carries a cost; the cost belongs to the edge.",
        "Store `{neighbour, weight}` pairs in the adjacency list.",
        "Shortest path and minimum spanning tree are different questions."
      ]
    },
    {
      id: "27.2",
      title: "Dijkstra's Algorithm",
      body: [
        "**Dijkstra's algorithm** finds the cheapest route from one start vertex to every other vertex, as long as no weight is negative.",
        "It keeps a `dist` array, all values infinite except the start at 0, and a priority queue of `{distance, vertex}` pairs. Repeatedly take the pair with the smallest distance. If that distance is worse than the best known distance for the vertex, skip it: it is an old entry. Otherwise relax every neighbour: if `dist[v] + weight` is smaller than `dist[w]`, update `dist[w]` and push the new pair.",
        "The priority queue must be a **min-heap**. `priority_queue` is a max-heap by default, so declare it with `greater<>`:",
        "```cpp\npriority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;\n```",
        "Each edge can cause one push, so the queue holds O(E) entries and the cost is O((V + E) log V). With an adjacency matrix and a linear scan for the minimum, the cost is O(V^2), which is better only for very dense graphs.",
        "The greedy step is correct because of a simple fact: when a vertex is removed from the queue with its final distance, no cheaper route to it can exist. Every other route would have to leave through a vertex that is already more expensive, and weights are not negative."
      ],
      code: [
        {
          title: "Listing 27.2 — Dijkstra from A",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;   // stale entry\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    for (int v = 0; v < N; v++) cout << (v ? \" \" : \"\") << name[v] << \":\" << dist[v];\n    cout << endl;\n    return 0;\n}",
          output: "A:0 B:3 C:2 D:8 E:10 F:13"
        }
      ],
      callout: {
        type: "warning",
        title: "The stale-entry check is required",
        text: "A vertex can enter the queue several times with different distances. Without `if (d > dist[v]) continue;` the program still gives correct answers here, but it does wasted work and breaks once you add early exit. Keep the check."
      },
      walkthrough: {
        title: "Two expansions of the frontier",
        code: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    const int INF = 1000000000;\n    vector<vector<pair<int, int>>> adj = {\n        {{1, 4}, {2, 2}},\n        {{0, 4}, {2, 1}, {3, 5}},\n        {{0, 2}, {1, 1}, {3, 8}},\n        {{1, 5}, {2, 8}}\n    };\n    vector<int> dist(4, INF);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n    for (int v = 0; v < 4; v++) cout << v << \":\" << dist[v] << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 15, vars: { dist: "0,inf,inf,inf", queue: "" }, note: "Only the start has a known distance. Infinity means \"no route found yet\"." },
          { line: 17, vars: { dist: "0,inf,inf,inf", queue: "(0,0)" }, note: "The start enters the min-heap with distance 0." },
          { line: 19, vars: { d: "0", v: "0", dist: "0,inf,inf,inf" }, note: "The smallest entry is the start itself. Its neighbours are 1 (weight 4) and 2 (weight 2)." },
          { line: 23, vars: { dist: "0,4,2,inf", queue: "(4,1) (2,2)" }, note: "Both neighbours improve, so both are pushed. The heap orders them by distance, so (2,2) is on top." },
          { line: 19, vars: { d: "2", v: "2", dist: "0,4,2,inf" }, note: "Vertex 2 is expanded next. Its neighbours are 0 (seen), 1 (weight 1), and 3 (weight 8)." },
          { line: 23, vars: { dist: "0,3,2,10", queue: "(3,1) (4,1) (10,3)" }, note: "The route to 1 through 2 costs 2 + 1 = 3, which beats 4, so 1 is pushed again with a better distance. Vertex 3 gets 10." },
          { line: 21, vars: { d: "3", v: "1", dist: "0,3,2,10" }, note: "The entry (3,1) is expanded. The old entry (4,1) is still in the heap and will be skipped by the stale check." }
        ]
      },
      keypoints: [
        "Dijkstra grows a set of vertices with final distances.",
        "A min-heap of `{distance, vertex}` keeps the frontier ordered.",
        "The cost is O((V + E) log V) with a heap."
      ]
    },
    {
      id: "27.3",
      title: "Rebuilding the Route",
      body: [
        "A distance alone does not tell a driver where to go. Keep a `prev` array: when a relaxation improves `dist[w]` through `v`, set `prev[w] = v`.",
        "After the search, walk backwards from the destination with `prev` until you reach the start, then reverse the list. If `prev` is -1 and the vertex is not the start, no route exists.",
        "The same idea works for any shortest-path algorithm that relaxes edges. The `prev` array is the only extra memory: O(V).",
        "A route is often more useful than a number. A navigation system prints the roads; a network tool prints the hops; a game prints the moves. All of them are this walk backwards through `prev`."
      ],
      code: [
        {
          title: "Listing 27.3 — the cheapest route from A to F",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<int> dist(N, INF), prev(N, -1);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                prev[w] = v;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    vector<string> route;\n    for (int v = 5; v != -1; v = prev[v]) route.push_back(name[v]);\n    reverse(route.begin(), route.end());\n\n    for (size_t i = 0; i < route.size(); i++) cout << (i ? \" -> \" : \"\") << route[i];\n    cout << endl;\n    cout << \"cost: \" << dist[5] << endl;\n    return 0;\n}",
          output: "A -> C -> B -> D -> E -> F\ncost: 13"
        }
      ],
      callout: {
        type: "tip",
        title: "The route can be surprising",
        text: "The cheapest route from A to F goes A-C-B-D-E-F. It uses five roads, while the three-road route A-B-D-F costs 15. Fewer edges does not mean cheaper."
      },
      keypoints: [
        "`prev[w] = v` records the edge that improved `dist[w]`.",
        "Walk `prev` backwards, then reverse.",
        "A missing route shows up as `prev` = -1 before the start."
      ]
    },
    {
      id: "27.4",
      title: "Negative Weights and Bellman-Ford",
      body: [
        "Dijkstra assumes that adding an edge never makes a route cheaper. A negative weight breaks that assumption: a vertex already removed from the queue could later be reached more cheaply.",
        "**Bellman-Ford** drops the greedy choice. It relaxes every edge, V - 1 times. After k rounds, every shortest path that uses at most k edges is correct, so after V - 1 rounds every shortest path is correct, because a shortest path never needs more than V - 1 edges.",
        "The cost is O(V * E), slower than Dijkstra, but it accepts negative weights. One extra round detects a **negative cycle**: if any edge can still be relaxed after V - 1 rounds, a cycle with a negative total weight exists, and the shortest path is not defined.",
        "| | Dijkstra | Bellman-Ford |\n| --- | --- | --- |\n| Negative weights | not allowed | allowed |\n| Negative cycle | not detected | detected |\n| Cost | O((V + E) log V) | O(V * E) |\n| Typical use | maps, networks | prices with rebates, currency arbitrage |",
        "Negative weights are rare in road networks and common in finance: a rebate, a currency exchange spread, or a reward can make an edge negative."
      ],
      code: [
        {
          title: "Listing 27.4 — Bellman-Ford with a negative edge",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    const int INF = 1000000000;\n    const int N = 4;\n    vector<Edge> edges = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}};\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n\n    for (int round = 0; round < N - 1; round++) {\n        for (const Edge& e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) {\n                dist[e.v] = dist[e.u] + e.w;\n            }\n        }\n    }\n\n    for (int v = 0; v < N; v++) cout << (v ? \" \" : \"\") << v << \":\" << dist[v];\n    cout << endl;\n    return 0;\n}",
          output: "0:0 1:4 2:1 3:3"
        },
        {
          title: "Listing 27.5 — detecting a negative cycle",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    const int INF = 1000000000;\n    const int N = 4;\n    // The cycle 1 -> 2 -> 3 -> 1 costs -3 + 2 - 10 = -11.\n    vector<Edge> edges = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}, {3, 1, -10}};\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n\n    for (int round = 0; round < N - 1; round++) {\n        for (const Edge& e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) {\n                dist[e.v] = dist[e.u] + e.w;\n            }\n        }\n    }\n\n    bool negativeCycle = false;\n    for (const Edge& e : edges) {\n        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) negativeCycle = true;\n    }\n\n    cout << \"negative cycle: \" << (negativeCycle ? \"yes\" : \"no\") << endl;\n    return 0;\n}",
          output: "negative cycle: yes"
        }
      ],
      callout: {
        type: "warning",
        title: "Dijkstra with a negative edge is silently wrong",
        text: "It does not crash and it does not warn. It returns a distance that is too large, because the vertex was finalised before the negative edge was used. Check the input, not the output."
      },
      walkthrough: {
        title: "Relaxing every edge, round by round",
        code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    const int INF = 1000000000;\n    int n = 4;\n    vector<Edge> edges = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}};\n    vector<int> dist(n, INF);\n    dist[0] = 0;\n    for (int round = 0; round < n - 1; round++) {\n        for (const Edge& e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) {\n                dist[e.v] = dist[e.u] + e.w;\n            }\n        }\n    }\n    for (int v = 0; v < n; v++) cout << v << \":\" << dist[v] << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 14, vars: { dist: "0,inf,inf,inf" }, note: "Only the start is reachable before any edge is relaxed." },
          { line: 16, vars: { round: "0", e: "0->1 (4)", dist: "0,inf,inf,inf" }, note: "Round 1 starts with the edge 0 to 1, which costs 4." },
          { line: 17, vars: { round: "0", e: "0->1 (4)", dist: "0,inf,inf,inf" }, note: "The test passes: 0 + 4 is smaller than infinity." },
          { line: 18, vars: { round: "0", e: "0->1 (4)", dist: "0,4,inf,inf" }, note: "Vertex 1 gets distance 4." },
          { line: 17, vars: { round: "0", e: "1->2 (-3)", dist: "0,4,5,inf" }, note: "The edge 0 to 2 already set vertex 2 to 5. Now the negative edge 1 to 2 is tested: 4 - 3 = 1 is smaller." },
          { line: 18, vars: { round: "0", e: "1->2 (-3)", dist: "0,4,1,inf" }, note: "Vertex 2 drops to 1. Dijkstra would already have finalised 2 at 5, which is why it cannot be used here." },
          { line: 18, vars: { round: "0", e: "2->3 (2)", dist: "0,4,1,3" }, note: "Vertex 3 gets 1 + 2 = 3." },
          { line: 16, vars: { round: "1", e: "all edges", dist: "0,4,1,3" }, note: "Round 2 changes nothing: every edge already satisfies the test. The distances are final." }
        ]
      },
      keypoints: [
        "Dijkstra requires non-negative weights.",
        "Bellman-Ford relaxes every edge V - 1 times in O(V * E).",
        "One more round that still improves an edge proves a negative cycle."
      ]
    },
    {
      id: "27.5",
      title: "Minimum Spanning Trees",
      body: [
        "A **spanning tree** of a connected graph is a set of edges that connects every vertex with no cycle. A **minimum spanning tree** (MST) is the spanning tree with the smallest total weight.",
        "The MST answers a different question from the shortest path. It is the cheapest way to connect everything: cable a campus, wire a network, lay pipes. It is not the cheapest route between two towns, and the two answers usually differ.",
        "**Kruskal's algorithm** sorts the edges by weight and adds each one unless it would close a cycle. A **union-find** structure answers \"are these two vertices already connected?\" in almost constant time. The cost is O(E log E), dominated by the sort.",
        "**Prim's algorithm** grows one tree from a start vertex. It keeps a min-heap of edges that leave the tree, takes the cheapest, and adds the new vertex. The cost is O((V + E) log V), like Dijkstra.",
        "Both algorithms are greedy, and both are correct: the cheapest edge that does not create a cycle is always safe to add. That fact is called the cut property, and it is the reason a local choice gives a global optimum here."
      ],
      code: [
        {
          title: "Listing 27.6 — Kruskal with union-find",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint findRoot(vector<int>& parent, int x) {\n    while (parent[x] != x) x = parent[x];\n    return x;\n}\n\nint main() {\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    sort(edges.begin(), edges.end(), byWeight);\n\n    vector<int> parent = {0, 1, 2, 3, 4, 5};\n    int total = 0;\n    int used = 0;\n\n    for (const Edge& e : edges) {\n        int a = findRoot(parent, e.u);\n        int b = findRoot(parent, e.v);\n        if (a != b) {\n            parent[a] = b;\n            total += e.w;\n            used++;\n            cout << name[e.u] << \"-\" << name[e.v] << \" \" << e.w << endl;\n            if (used == 5) break;   // V - 1 edges is a spanning tree\n        }\n    }\n\n    cout << \"total: \" << total << endl;\n    return 0;\n}",
          output: "B-C 1\nA-C 2\nD-E 2\nE-F 3\nB-D 5\ntotal: 13"
        },
        {
          title: "Listing 27.7 — Prim from A",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<bool> inTree(N, false);\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});   // {weight, vertex}\n\n    int total = 0;\n    while (!pq.empty()) {\n        auto [weight, v] = pq.top();\n        pq.pop();\n        if (inTree[v]) continue;\n        inTree[v] = true;\n        total += weight;\n        if (weight > 0) cout << name[v] << \" via \" << weight << endl;\n        for (auto& [w, cost] : adj[v]) {\n            if (!inTree[w]) pq.push({cost, w});\n        }\n    }\n\n    cout << \"total: \" << total << endl;\n    return 0;\n}",
          output: "C via 2\nB via 1\nD via 5\nE via 2\nF via 3\ntotal: 13"
        }
      ],
      callout: {
        type: "note",
        title: "Same total, different edges",
        text: "Kruskal and Prim both find a tree of weight 13, but they choose edges in a different order. When two edges have the same weight, either choice can be part of a minimum tree."
      },
      walkthrough: {
        title: "Union-find rejects a cycle",
        code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint findRoot(vector<int>& parent, int x) {\n    while (parent[x] != x) x = parent[x];\n    return x;\n}\n\nint main() {\n    vector<Edge> edges = {{0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5}, {2, 3, 8}};\n    sort(edges.begin(), edges.end(), byWeight);\n    vector<int> parent = {0, 1, 2, 3};\n    int total = 0;\n    for (const Edge& e : edges) {\n        int a = findRoot(parent, e.u);\n        int b = findRoot(parent, e.v);\n        if (a != b) {\n            parent[a] = b;\n            total += e.w;\n            cout << e.u << \"-\" << e.v << \" \" << e.w << endl;\n        }\n    }\n    cout << \"total \" << total << endl;\n    return 0;\n}",
        steps: [
          { line: 21, vars: { edges: "1-2(1), 0-2(2), 0-1(4), 1-3(5), 2-3(8)" }, note: "The sort puts the cheapest edge first. Kruskal always looks at the cheapest remaining edge." },
          { line: 25, vars: { parent: "0,1,2,3", edge: "1-2 (1)" }, note: "The first edge is 1-2. `findRoot` returns 1 for vertex 1." },
          { line: 27, vars: { a: "1", b: "2", parent: "0,1,2,3" }, note: "The roots differ, so the edge joins two separate trees and is safe to add." },
          { line: 28, vars: { parent: "0,1,1,3" }, note: "`parent[1] = 2` records the union. Vertices 1 and 2 now share a root." },
          { line: 25, vars: { parent: "0,1,1,3", edge: "0-2 (2)" }, note: "The next edge is 0-2. Root of 0 is 0, root of 2 is 1, so the roots differ and the edge is added." },
          { line: 27, vars: { a: "0", b: "1", parent: "0,1,0,3", edge: "0-1 (4)" }, note: "Now the edge 0-1 is tested. Both ends have root 0, so it would close a cycle. It is skipped and the total does not change." }
        ]
      },
      keypoints: [
        "An MST connects every vertex with the smallest total weight and no cycle.",
        "Kruskal sorts edges and uses union-find to reject cycles.",
        "Prim grows one tree with a min-heap of outgoing edges."
      ]
    },
    {
      id: "27.6",
      title: "Shortest Paths and Spanning Trees Compared",
      body: [
        "The two answers for the chapter network are easy to confuse, so put them side by side.",
        "| | Shortest path from A | Minimum spanning tree |\n| --- | --- | --- |\n| Question | cheapest route from one town to another | cheapest set of roads joining all towns |\n| Output | one path | V - 1 edges |\n| Algorithm | Dijkstra, Bellman-Ford | Kruskal, Prim |\n| Cost here | 13 km from A to F | 13 km for all six towns |\n| Contains a cycle | no | no |\n| Negative weights | Dijkstra no, Bellman-Ford yes | allowed, but the greedy proof needs care |",
        "The totals happen to match in this network, which is a coincidence. Change one weight and they separate: raise E-F to 9 and the MST total becomes 19, while the cheapest route from A to F becomes A-C-B-D-E-F at 13, still using the expensive edge because there is no other way into F.",
        "Both families of algorithm are greedy, and both are analysed with the tools of Chapter 18. Dijkstra with a heap costs O((V + E) log V). Kruskal costs O(E log E). Bellman-Ford costs O(V * E). On a graph with a million edges, the difference between O(E log E) and O(V * E) is the difference between a second and a day.",
        "The habit that matters: name the question before you name the algorithm. \"Cheapest route between two places\" and \"cheapest network\" sound alike and are not."
      ],
      code: [
        {
          title: "Listing 27.8 — the same network, both answers",
          code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint findRoot(vector<int>& parent, int x) {\n    while (parent[x] != x) x = parent[x];\n    return x;\n}\n\nint main() {\n    const int N = 6;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n\n    vector<vector<pair<int, int>>> adj(N);\n    for (auto& e : edges) {\n        adj[e.u].push_back({e.v, e.w});\n        adj[e.v].push_back({e.u, e.w});\n    }\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    sort(edges.begin(), edges.end(), byWeight);\n    vector<int> parent = {0, 1, 2, 3, 4, 5};\n    int mst = 0, used = 0;\n    for (const Edge& e : edges) {\n        int a = findRoot(parent, e.u);\n        int b = findRoot(parent, e.v);\n        if (a != b) {\n            parent[a] = b;\n            mst += e.w;\n            if (++used == N - 1) break;\n        }\n    }\n\n    cout << \"cheapest route A to F: \" << dist[5] << endl;\n    cout << \"minimum spanning tree: \" << mst << endl;\n    return 0;\n}",
          output: "cheapest route A to F: 13\nminimum spanning tree: 13"
        }
      ],
      keypoints: [
        "Shortest path answers \"how do I get there?\"; MST answers \"how do I connect everything?\".",
        "Dijkstra and Prim share a shape but differ in what they minimise.",
        "Name the question first, then choose the algorithm."
      ]
    }
  ],
  examples: [
    {
      title: "The cheapest flight route",
      statement: "Six airports are joined by flights with the prices in the chapter table. Print the cheapest price from A to F and the airports on that route.",
      approach: [
        "Run Dijkstra from A with a min-heap.",
        "Record `prev[w] = v` whenever a cheaper route is found.",
        "Walk back from F and reverse the list."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<int> dist(N, INF), prev(N, -1);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                prev[w] = v;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    vector<string> route;\n    for (int v = 5; v != -1; v = prev[v]) route.push_back(name[v]);\n    reverse(route.begin(), route.end());\n\n    cout << \"price: \" << dist[5] << endl;\n    for (size_t i = 0; i < route.size(); i++) cout << (i ? \" -> \" : \"\") << route[i];\n    cout << endl;\n    return 0;\n}",
      output: "price: 13\nA -> C -> B -> D -> E -> F",
      discussion: "The direct-looking route A-B-D-F costs 15. The cheapest route takes more flights and costs less, which is exactly why the algorithm cannot simply count hops."
    },
    {
      title: "Cable the campus",
      statement: "Six buildings must be joined by cable. The distances are the weights in the chapter table. Find the cheapest set of cables that connects all six buildings.",
      approach: [
        "This is a minimum spanning tree: connect everything, minimise the total.",
        "Sort the edges and add each one that joins two different components.",
        "Stop after V - 1 edges."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint findRoot(vector<int>& parent, int x) {\n    while (parent[x] != x) x = parent[x];\n    return x;\n}\n\nint main() {\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    sort(edges.begin(), edges.end(), byWeight);\n\n    vector<int> parent = {0, 1, 2, 3, 4, 5};\n    int total = 0, used = 0;\n\n    for (const Edge& e : edges) {\n        int a = findRoot(parent, e.u);\n        int b = findRoot(parent, e.v);\n        if (a != b) {\n            parent[a] = b;\n            total += e.w;\n            used++;\n            cout << name[e.u] << \"-\" << name[e.v] << \" \" << e.w << endl;\n            if (used == 5) break;\n        }\n    }\n\n    cout << \"cable needed: \" << total << endl;\n    return 0;\n}",
      output: "B-C 1\nA-C 2\nD-E 2\nE-F 3\nB-D 5\ncable needed: 13",
      discussion: "The tree uses five cables for six buildings. Any set of five edges that connects six vertices is a tree, and any extra edge would create a cycle and waste money."
    },
    {
      title: "A town with no road",
      statement: "Add an isolated town G to the network and report the cheapest route from A to G. Explain the result.",
      approach: [
        "Run Dijkstra from A over the six connected towns.",
        "Leave G out of the adjacency list, so its distance stays infinite.",
        "Print `unreachable` when the distance is still infinite."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 7;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\", \"G\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    cout << \"A to F: \" << dist[5] << endl;\n    if (dist[6] == INF) cout << \"A to G: unreachable\" << endl;\n    return 0;\n}",
      output: "A to F: 13\nA to G: unreachable",
      discussion: "Infinity is the correct answer, not zero. Test for it explicitly; printing a huge number as if it were a distance is a classic bug."
    }
  ],
  problems: [
    {
      title: "Distances from C",
      level: 1,
      prompt: "Run Dijkstra from C on the chapter network and print the distance to every town.",
      hint: "Change the start vertex and the initial distance. The rest of the algorithm is unchanged.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    const int INF = 1000000000;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<int> dist(N, INF);\n    dist[2] = 0;\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 2});\n    while (!pq.empty()) {\n        auto [d, v] = pq.top();\n        pq.pop();\n        if (d > dist[v]) continue;\n        for (auto& [w, weight] : adj[v]) {\n            if (dist[v] + weight < dist[w]) {\n                dist[w] = dist[v] + weight;\n                pq.push({dist[w], w});\n            }\n        }\n    }\n\n    for (int v = 0; v < N; v++) cout << (v ? \" \" : \"\") << name[v] << \":\" << dist[v];\n    cout << endl;\n    return 0;\n}",
      output: "A:2 B:1 C:0 D:6 E:8 F:11",
      explain: "From C, the route to D goes through B and costs 1 + 5 = 6, which beats the direct road of 8. Dijkstra finds that without special cases."
    },
    {
      title: "Total cable for the campus",
      level: 1,
      prompt: "Print the total weight of the minimum spanning tree of the chapter network, using Prim from A.",
      hint: "Add the weight of each vertex when it joins the tree, and skip vertices already in the tree.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<bool> inTree(N, false);\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 0});\n\n    int total = 0, count = 0;\n    while (!pq.empty()) {\n        auto [weight, v] = pq.top();\n        pq.pop();\n        if (inTree[v]) continue;\n        inTree[v] = true;\n        total += weight;\n        count++;\n        for (auto& [w, cost] : adj[v]) {\n            if (!inTree[w]) pq.push({cost, w});\n        }\n    }\n\n    cout << \"vertices: \" << count << endl;\n    cout << \"total: \" << total << endl;\n    return 0;\n}",
      output: "vertices: 6\ntotal: 13",
      explain: "Prim adds one vertex per round, so the loop runs V times. The first vertex costs 0, because the tree starts there."
    },
    {
      title: "Negative cycle or not?",
      level: 2,
      prompt: "Run Bellman-Ford on a graph with edges 0-1 (4), 0-2 (5), 1-2 (-3), 2-3 (2), and report whether a negative cycle exists. Then add the edge 3-1 (-10) and report again.",
      hint: "After V - 1 rounds, relax every edge once more. An improvement proves a negative cycle.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool hasNegativeCycle(int n, const vector<Edge>& edges) {\n    const int INF = 1000000000;\n    vector<int> dist(n, INF);\n    dist[0] = 0;\n    for (int round = 0; round < n - 1; round++) {\n        for (const Edge& e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) {\n                dist[e.v] = dist[e.u] + e.w;\n            }\n        }\n    }\n    for (const Edge& e : edges) {\n        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) return true;\n    }\n    return false;\n}\n\nint main() {\n    vector<Edge> base = {{0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}};\n    vector<Edge> withCycle = base;\n    withCycle.push_back({3, 1, -10});\n\n    cout << \"base: \" << (hasNegativeCycle(4, base) ? \"negative cycle\" : \"no negative cycle\") << endl;\n    cout << \"extra edge: \" << (hasNegativeCycle(4, withCycle) ? \"negative cycle\" : \"no negative cycle\") << endl;\n    return 0;\n}",
      output: "base: no negative cycle\nextra edge: negative cycle",
      explain: "The cycle 1 to 2 to 3 to 1 costs -3 + 2 - 10 = -11, so a route can be made cheaper by going round again. No shortest path exists."
    },
    {
      title: "Cheapest route with at most two roads",
      level: 3,
      prompt: "Using the chapter network, find the cheapest route from A to D that uses at most two roads. Print the cost, or -1 when no such route exists.",
      hint: "Run Bellman-Ford for exactly two rounds and read `dist[D]`. Two rounds allow paths of at most two edges.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    const int INF = 1000000000;\n    const int N = 6;\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n\n    vector<int> dist(N, INF);\n    dist[0] = 0;\n\n    for (int round = 0; round < 2; round++) {\n        vector<int> next = dist;   // use the previous round's values\n        for (const Edge& e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < next[e.v]) next[e.v] = dist[e.u] + e.w;\n            if (dist[e.v] != INF && dist[e.v] + e.w < next[e.u]) next[e.u] = dist[e.v] + e.w;\n        }\n        dist = next;\n    }\n\n    cout << \"A to D in at most 2 roads: \" << (dist[3] == INF ? -1 : dist[3]) << endl;\n    return 0;\n}",
      output: "A to D in at most 2 roads: 9",
      explain: "A-B-D costs 4 + 5 = 9 and A-C-D costs 2 + 8 = 10, so 9 wins. Copying `dist` into `next` each round is what limits the path to the round count; relaxing in place would allow more edges."
    },
    {
      title: "Prim from D",
      level: 2,
      prompt: "Run Prim's algorithm from D and print the edges it chooses, in order, with their weights.",
      hint: "The start vertex costs nothing. Each round adds the cheapest edge that leaves the tree.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    const int N = 6;\n    vector<string> name = {\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"};\n    vector<vector<pair<int, int>>> adj(N);\n    int edges[][3] = {\n        {0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 5},\n        {2, 3, 8}, {2, 4, 10}, {3, 4, 2}, {3, 5, 6}, {4, 5, 3}\n    };\n    for (auto& e : edges) {\n        adj[e[0]].push_back({e[1], e[2]});\n        adj[e[1]].push_back({e[0], e[2]});\n    }\n\n    vector<bool> inTree(N, false);\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    pq.push({0, 3});   // start at D\n\n    int total = 0;\n    while (!pq.empty()) {\n        auto [weight, v] = pq.top();\n        pq.pop();\n        if (inTree[v]) continue;\n        inTree[v] = true;\n        total += weight;\n        if (weight > 0) cout << name[v] << \" via \" << weight << endl;\n        for (auto& [w, cost] : adj[v]) {\n            if (!inTree[w]) pq.push({cost, w});\n        }\n    }\n\n    cout << \"total: \" << total << endl;\n    return 0;\n}",
      output: "E via 2\nF via 3\nB via 5\nC via 1\nA via 2\ntotal: 13",
      explain: "Prim's edge order depends on the start vertex, but the total is the same. That is a property of minimum spanning trees, not of the algorithm."
    },
    {
      title: "Cheapest path in a weighted grid",
      level: 3,
      prompt: "A 3 by 3 grid holds a cost in each cell. Moving right or down costs the value of the cell you enter. Find the cheapest total from the top-left cell to the bottom-right cell, using Dijkstra over the nine cells.",
      hint: "Number the cells 0 to 8. Each cell has up to four neighbours; the edge weight is the cost of the neighbour. Start with distance 0 at cell 0.",
      solution: "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint main() {\n    const int R = 3, C = 3;\n    int cost[R][C] = {{1, 3, 1}, {1, 5, 1}, {4, 2, 1}};\n    const int INF = 1000000000;\n\n    vector<vector<int>> dist(R, vector<int>(C, INF));\n    dist[0][0] = 0;\n    priority_queue<pair<int, pair<int, int>>,\n                   vector<pair<int, pair<int, int>>>,\n                   greater<pair<int, pair<int, int>>>> pq;\n    pq.push({0, {0, 0}});\n\n    int dr[4] = {-1, 1, 0, 0};\n    int dc[4] = {0, 0, -1, 1};\n\n    while (!pq.empty()) {\n        auto [d, cell] = pq.top();\n        pq.pop();\n        int r = cell.first, c = cell.second;\n        if (d > dist[r][c]) continue;\n        for (int k = 0; k < 4; k++) {\n            int nr = r + dr[k], nc = c + dc[k];\n            if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;\n            int nd = d + cost[nr][nc];\n            if (nd < dist[nr][nc]) {\n                dist[nr][nc] = nd;\n                pq.push({nd, {nr, nc}});\n            }\n        }\n    }\n\n    cout << \"cheapest total: \" << dist[R - 1][C - 1] << endl;\n    return 0;\n}",
      output: "cheapest total: 6",
      explain: "The route right, right, down, down enters cells that cost 3, 1, 1, 1, so the total is 6. Dijkstra handles the grid exactly like a road network: cells are vertices and moves are weighted edges."
    }
  ],
  quiz: [
    {
      q: "Which data structure makes Dijkstra's algorithm efficient?",
      options: ["A stack", "A min-heap priority queue", "A hash table", "A linked list"],
      answer: 1,
      explain: "The heap returns the cheapest frontier vertex in O(log V). A linear scan would cost O(V) per step."
    },
    {
      q: "Why does Dijkstra fail with a negative edge weight?",
      options: ["It divides by the weight", "A finalised vertex can later become cheaper", "The heap cannot store negative numbers", "It needs a matrix"],
      answer: 1,
      explain: "Dijkstra assumes that no later route can beat a finalised distance. A negative edge breaks that assumption."
    },
    {
      q: "What does a minimum spanning tree minimise?",
      options: ["The distance between two chosen vertices", "The total weight of the edges that connect every vertex", "The number of vertices", "The longest path"],
      answer: 1,
      explain: "An MST connects all vertices with the smallest possible total edge weight and no cycle."
    },
    {
      q: "How many edges does a spanning tree of V vertices have?",
      options: ["V", "V - 1", "V + 1", "E - 1"],
      answer: 1,
      explain: "A tree with V vertices always has exactly V - 1 edges. One more edge would create a cycle."
    },
    {
      q: "What is the cost of Bellman-Ford on V vertices and E edges?",
      options: ["O(V + E)", "O(E log V)", "O(V * E)", "O(V^2 * E)"],
      answer: 2,
      explain: "It relaxes all E edges V - 1 times, so the cost is O(V * E)."
    },
    {
      q: "Kruskal's algorithm rejects an edge when which condition holds?",
      options: ["Its weight is negative", "Its two ends are already in the same component", "It is the heaviest edge", "It touches the start vertex"],
      answer: 1,
      explain: "Adding an edge inside one component would create a cycle, so union-find reports the same root and the edge is skipped."
    }
  ]
});
