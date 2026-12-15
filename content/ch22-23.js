/* Chapters 22-23 — STL containers; STL algorithms. */

window.CURRICULUM.add({
  id: 22,
  part: 3,
  title: "STL Containers",
  subtitle: "The standard library already has the right container for almost every job. Learn the costs, then choose.",
  objectives: [
    "Name the sequence, associative, unordered, and adaptor containers and say what each is for.",
    "Use iterators and range-based for to walk any container the same way.",
    "Choose between `vector`, `list`, `deque`, `map`, `set`, and their unordered forms.",
    "Use `map`, `set`, `pair`, and nested containers to model real data."
  ],
  sections: [
    {
      id: "22.1",
      title: "The Container Landscape",
      body: [
        "A **container** holds a collection of values and manages the memory for them. The standard template library (STL) gives you a small set of containers that cover almost every need, all with the same style of interface.",
        "The containers fall into four families.",
        "| Family | Containers | Order | Main use |\n| --- | --- | --- | --- |\n| Sequence | `vector`, `array`, `deque`, `list` | by position | a row of values |\n| Ordered associative | `map`, `set`, `multimap`, `multiset` | sorted by key | lookup by key, sorted output |\n| Unordered associative | `unordered_map`, `unordered_set` | hashed | fastest lookup, no order |\n| Adaptors | `stack`, `queue`, `priority_queue` | fixed policy | LIFO, FIFO, largest first |",
        "Every container offers `begin()` and `end()`. `begin()` points at the first element and `end()` points one past the last. That pair is a **half-open range**, and every algorithm in Chapter 23 works on such a range.",
        "Because the interface is shared, a range-based `for` loop works on all of them: `for (const auto& x : container)`. The loop asks for `begin()` and `end()` and walks the range. You do not need to know whether the container is a vector or a map.",
        "Use `const auto&` in the loop when you only read. The reference avoids a copy, and `const` stops an accidental change. Use `auto&` when you want to modify the elements in place."
      ],
      code: [
        {
          title: "Listing 22.1 — four containers, one loop style",
          code: "#include <iostream>\n#include <vector>\n#include <array>\n#include <deque>\n#include <list>\n#include <string>\nusing namespace std;\n\nint main() {\n    vector<int> v = {3, 1, 4};\n    v.push_back(5);\n    cout << \"vector:\";\n    for (int x : v) cout << \" \" << x;\n    cout << endl;\n\n    array<int, 3> a = {7, 8, 9};\n    cout << \"array: \" << a[0] << \" size \" << a.size() << endl;\n\n    deque<int> d = {2, 3};\n    d.push_front(1);\n    d.push_back(4);\n    cout << \"deque: \" << d.front() << \" \" << d.back() << \" size \" << d.size() << endl;\n\n    list<string> names = {\"Ada\", \"Grace\"};\n    names.push_front(\"Alan\");\n    cout << \"list:\";\n    for (const string& n : names) cout << \" \" << n;\n    cout << endl;\n    return 0;\n}",
          output: "vector: 3 1 4 5\narray: 7 size 3\ndeque: 1 4 size 4\nlist: Alan Ada Grace"
        }
      ],
      callout: {
        type: "key",
        title: "One interface, many containers",
        text: "`begin()`, `end()`, `size()`, `empty()`, `clear()`, and range-based `for` work on every container. Code written against that interface keeps working when you change the container."
      },
      keypoints: [
        "Sequence containers keep position; associative containers keep order by key.",
        "`begin()` and `end()` define a half-open range.",
        "`const auto&` in a range loop reads without copying."
      ]
    },
    {
      id: "22.2",
      title: "Sequence Containers: vector, array, deque, list",
      body: [
        "`vector` is the default choice. It stores its elements in one block of memory, so indexing is instant and walking it is cache-friendly. `push_back` is fast on average: when the block is full, the vector allocates a bigger block and copies. The cost is **amortised** O(1).",
        "`array` has a fixed size known at compile time and no heap allocation. Use it when the size never changes. `deque` (double-ended queue) allows fast insertion at both ends. `list` is a doubly linked list: insertion and removal anywhere are O(1) once you have an iterator, but there is no indexing and each node costs extra memory.",
        "| Operation | `vector` | `deque` | `list` |\n| --- | --- | --- | --- |\n| Index `v[i]` | O(1) | O(1) | not available |\n| Add at the end | O(1) amortised | O(1) | O(1) |\n| Add at the front | O(n) | O(1) | O(1) |\n| Insert in the middle | O(n) | O(n) | O(1) with an iterator |\n| Memory per element | smallest | small | two pointers extra |",
        "The lesson is not that `list` is better. It is that `list` wins only when you insert and erase in the middle many times and never index. For almost everything else, `vector` is faster in practice because the CPU likes contiguous memory.",
        "`vector` grows by doubling. `size()` is the number of elements; `capacity()` is the size of the block. `reserve(n)` allocates once and avoids repeated copying when you know the final size."
      ],
      code: [
        {
          title: "Listing 22.2 — size, capacity, and reserve",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    cout << \"start size \" << v.size() << \" capacity \" << v.capacity() << endl;\n\n    for (int i = 0; i < 5; i++) v.push_back(i);\n    cout << \"after 5 pushes size \" << v.size() << \" capacity \" << v.capacity() << endl;\n\n    vector<int> planned;\n    planned.reserve(5);\n    for (int i = 0; i < 5; i++) planned.push_back(i);\n    cout << \"reserved size \" << planned.size() << \" capacity \" << planned.capacity() << endl;\n\n    cout << \"front \" << v.front() << \" back \" << v.back() << endl;\n    v.pop_back();\n    cout << \"after pop_back size \" << v.size() << endl;\n    return 0;\n}",
          output: "start size 0 capacity 0\nafter 5 pushes size 5 capacity 8\nreserved size 5 capacity 5\nfront 0 back 4\nafter pop_back size 4"
        }
      ],
      callout: {
        type: "warning",
        title: "`[]` does not check the index",
        text: "`v[10]` on a five-element vector is undefined behaviour. Use `v.at(10)` when the index comes from outside the program: it throws `std::out_of_range` instead of reading random memory."
      }
    },
    {
      id: "22.3",
      title: "Ordered Associative Containers: map and set",
      body: [
        "A `map<Key, Value>` stores pairs sorted by key. Lookup, insertion, and erasure cost O(log n), because the map is a balanced tree. Walking a map visits the keys in sorted order, which is often exactly what a report needs.",
        "A `set<Key>` is a map without values: it stores each key once, sorted. `insert` returns a pair; the second member is `false` when the key was already there. That makes a set the shortest way to remove duplicates.",
        "`map` has three ways to read a value, and they differ.",
        "- `m[key]` inserts a default value when the key is missing. It is convenient for counting, and dangerous when you only meant to look.",
        "- `m.at(key)` throws `std::out_of_range` when the key is missing.",
        "- `m.find(key)` returns an iterator; compare it with `m.end()` to test for the key without inserting anything.",
        "`erase(key)` removes a key if it exists and returns how many were removed. `count(key)` is 0 or 1 for a map, and can be larger for a `multimap`.",
        "The keys of a map must be comparable with `<`. Strings and numbers are. Your own class needs `operator<`, or a comparator passed to the map."
      ],
      code: [
        {
          title: "Listing 22.3 — a phone book",
          code: "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    map<string, string> phone = {{\"Ada\", \"555-0101\"}, {\"Grace\", \"555-0102\"}};\n\n    cout << \"Ada: \" << phone[\"Ada\"] << endl;\n\n    auto it = phone.find(\"Alan\");\n    if (it == phone.end()) {\n        cout << \"Alan: not found\" << endl;\n    }\n\n    phone[\"Alan\"] = \"555-0103\";\n    cout << \"size: \" << phone.size() << endl;\n\n    phone.erase(\"Grace\");\n    cout << \"after erase: \" << phone.size() << endl;\n\n    for (const auto& entry : phone) {\n        cout << entry.first << \" -> \" << entry.second << endl;\n    }\n    return 0;\n}",
          output: "Ada: 555-0101\nAlan: not found\nsize: 3\nafter erase: 2\nAda -> 555-0101\nAlan -> 555-0103"
        }
      ],
      walkthrough: {
        title: "Counting with map and operator[]",
        code: "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    map<string, int> counts;\n    counts[\"the\"]++;\n    counts[\"cat\"]++;\n    counts[\"the\"]++;\n    cout << counts[\"the\"] << \" \" << counts[\"cat\"] << \" \" << counts.size() << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { "counts.size()": "0" }, note: "The map starts empty." },
          { line: 8, vars: { "counts[\"the\"]": "1", "counts.size()": "1" }, note: "`counts[\"the\"]` finds no key, so it inserts 0, then `++` makes it 1." },
          { line: 9, vars: { "counts[\"the\"]": "1", "counts[\"cat\"]": "1", "counts.size()": "2" }, note: "A second key is inserted with value 1." },
          { line: 10, vars: { "counts[\"the\"]": "2", "counts[\"cat\"]": "1", "counts.size()": "2" }, note: "The key already exists, so no new entry is made; the value goes from 1 to 2." },
          { line: 11, vars: { "counts[\"the\"]": "2", "counts[\"cat\"]": "1", "counts.size()": "2" }, note: "The line prints `2 1 2`." }
        ]
      },
      callout: {
        type: "warning",
        title: "`[]` can create an entry",
        text: "`if (m[\"missing\"] == 0)` inserts `\"missing\"` with value 0. Use `find` or `count` when the question is whether the key exists."
      },
      keypoints: [
        "`map` and `set` keep their keys sorted and cost O(log n) per operation.",
        "`m[key]` inserts a default value when the key is absent.",
        "`find` tests for a key without changing the map."
      ]
    },
    {
      id: "22.4",
      title: "Unordered Containers: unordered_map and unordered_set",
      body: [
        "`unordered_map` and `unordered_set` use a **hash table**. A hash function turns the key into a bucket number, so a lookup usually needs one calculation and one comparison: O(1) on average.",
        "The price is order. Walking an unordered container visits the elements in an order that depends on the hash function and the number of buckets. It is not sorted, and it can change when the table grows. Never print an unordered container directly if the output must be stable.",
        "| | `map` / `set` | `unordered_map` / `unordered_set` |\n| --- | --- | --- |\n| Lookup | O(log n) | O(1) average, O(n) worst |\n| Order | sorted by key | none |\n| Memory | tree nodes | buckets plus nodes |\n| Use when | you need order or ranges | you need speed and no order |",
        "When you need both speed and a stable report, count into an `unordered_map`, then copy the pairs into a `vector` and sort it. That is two lines and it removes all doubt about the output.",
        "`bucket_count()` and `load_factor()` let you inspect the table. A load factor near 1 means the table is about to grow, and growing rehashes every key."
      ],
      code: [
        {
          title: "Listing 22.4 — count fast, print sorted",
          code: "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nint main() {\n    vector<string> words = {\"pear\", \"apple\", \"pear\", \"fig\", \"apple\", \"pear\"};\n\n    unordered_map<string, int> counts;\n    for (const string& w : words) counts[w]++;\n\n    vector<pair<string, int>> rows(counts.begin(), counts.end());\n    sort(rows.begin(), rows.end());\n\n    for (const auto& row : rows) {\n        cout << row.first << \" \" << row.second << endl;\n    }\n    cout << \"distinct: \" << counts.size() << endl;\n    return 0;\n}",
          output: "apple 2\nfig 1\npear 3\ndistinct: 3"
        }
      ],
      walkthrough: {
        title: "A set ignores a duplicate",
        code: "#include <iostream>\n#include <set>\nusing namespace std;\n\nint main() {\n    set<int> seen;\n    seen.insert(4);\n    seen.insert(2);\n    seen.insert(4);\n    cout << seen.size() << \" \" << *seen.begin() << endl;\n    return 0;\n}",
        steps: [
          { line: 6, vars: { "seen.size()": "0" }, note: "The set is empty." },
          { line: 7, vars: { "seen.size()": "1", "smallest": "4" }, note: "4 is inserted. A set keeps its keys sorted, so 4 is also the smallest." },
          { line: 8, vars: { "seen.size()": "2", "smallest": "2" }, note: "2 is inserted and becomes the first element." },
          { line: 9, vars: { "seen.size()": "2", "smallest": "2" }, note: "The second 4 is a duplicate, so the set does not change." },
          { line: 10, vars: { "seen.size()": "2", "smallest": "2" }, note: "`begin()` points at the smallest key, 2. The line prints `2 2`." }
        ]
      },
      callout: {
        type: "tip",
        title: "Pick by the question you ask",
        text: "Need the keys in order, or the next key above a value? Use `map` or `set`. Need the fastest possible lookup and no order? Use the unordered forms."
      }
    },
    {
      id: "22.5",
      title: "Container Adaptors: stack, queue, priority_queue",
      body: [
        "An **adaptor** is a container with a restricted interface. It wraps another container and allows only the operations that fit its policy.",
        "`stack` is last in, first out. `push`, `pop`, `top`, `size`, `empty`. The newest item leaves first.",
        "`queue` is first in, first out. `push` adds at the back, `pop` removes from the front, and `front` and `back` read the ends.",
        "`priority_queue` always gives the largest element first. `top` is the maximum, and `pop` removes it. It is a heap, so `push` and `pop` cost O(log n). Add `greater<int>` as the third template argument to get the smallest first.",
        "None of the three allows you to walk the elements. That is the point: the policy is the whole interface, so the code cannot misuse the order.",
        "| Adaptor | Order | `top()` | Cost of push/pop |\n| --- | --- | --- | --- |\n| `stack` | last in, first out | newest | O(1) |\n| `queue` | first in, first out | oldest | O(1) |\n| `priority_queue` | largest first | largest | O(log n) |"
      ],
      code: [
        {
          title: "Listing 22.5 — three adaptors",
          code: "#include <iostream>\n#include <stack>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    stack<int> s;\n    s.push(1);\n    s.push(2);\n    s.push(3);\n    cout << \"stack top: \" << s.top() << endl;\n    s.pop();\n    cout << \"after pop: \" << s.top() << \" size \" << s.size() << endl;\n\n    queue<string> q;\n    q.push(\"first\");\n    q.push(\"second\");\n    cout << \"queue front: \" << q.front() << \" back: \" << q.back() << endl;\n    q.pop();\n    cout << \"after pop front: \" << q.front() << endl;\n\n    priority_queue<int> pq;\n    for (int x : {4, 9, 1}) pq.push(x);\n    cout << \"largest: \" << pq.top() << endl;\n    pq.pop();\n    cout << \"next: \" << pq.top() << endl;\n    return 0;\n}",
          output: "stack top: 3\nafter pop: 2 size 2\nqueue front: first back: second\nafter pop front: second\nlargest: 9\nnext: 4"
        }
      ],
      callout: {
        type: "warning",
        title: "`pop` returns nothing",
        text: "`s.pop()` removes the top element and returns `void`. Read `s.top()` first, then call `pop()`. Calling `top()` on an empty adaptor is undefined behaviour, so test `empty()` first."
      }
    },
    {
      id: "22.6",
      title: "Pairs, Tuples, and Nested Containers",
      body: [
        "`pair<A, B>` holds two values named `first` and `second`. It is the element type of `map`, and it is handy on its own for returning two results from a function.",
        "`tuple<A, B, C>` holds any number of values. Read them with `get<0>(t)`, `get<1>(t)`, and so on. In C++17 you can unpack with a structured binding: `auto [name, score, gpa] = t;`.",
        "Containers nest freely. `vector<vector<int>>` is a table. `map<string, vector<int>>` is a table indexed by name. `map<string, set<string>>` is a many-to-many relation. The outer container answers the first question; the inner one answers the second.",
        "Nesting costs memory and time, but it removes the parallel-array bookkeeping that Chapter 7 had to do by hand. Prefer the nested container when the data really has two levels."
      ],
      code: [
        {
          title: "Listing 22.6 — pairs, tuples, and a nested map",
          code: "#include <iostream>\n#include <map>\n#include <vector>\n#include <tuple>\n#include <string>\nusing namespace std;\n\nint main() {\n    pair<string, int> p = {\"Ada\", 92};\n    cout << p.first << \" \" << p.second << endl;\n\n    tuple<string, int, double> t = {\"Grace\", 88, 3.7};\n    cout << get<0>(t) << \" \" << get<1>(t) << \" \" << get<2>(t) << endl;\n\n    map<string, vector<int>> scores;\n    scores[\"Ada\"] = {90, 95};\n    scores[\"Alan\"] = {70};\n\n    for (const auto& entry : scores) {\n        int total = 0;\n        for (int s : entry.second) total += s;\n        cout << entry.first << \" average \" << total / static_cast<int>(entry.second.size()) << endl;\n    }\n    return 0;\n}",
          output: "Ada 92\nGrace 88 3.7\nAda average 92\nAlan average 70"
        }
      ],
      keypoints: [
        "`pair` is the element type of `map`.",
        "`tuple` holds a fixed group of values; `get<i>` reads one.",
        "Nested containers replace parallel arrays with a clear two-level model."
      ]
    }
  ],
  examples: [
    {
      title: "Word frequency with a map",
      statement: "Count how often each word appears in a sentence and print the words in alphabetical order with their counts.",
      approach: [
        "Split the sentence with an `istringstream`, which reads words the way `cin` does.",
        "Use `map<string, int>` and `counts[word]++`. The map keeps the keys sorted for free.",
        "Walk the map with a range loop and print each pair."
      ],
      code: "#include <iostream>\n#include <map>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string text = \"the quick the lazy the quick dog\";\n    istringstream in(text);\n    map<string, int> counts;\n\n    string word;\n    while (in >> word) {\n        counts[word]++;\n    }\n\n    for (const auto& entry : counts) {\n        cout << entry.first << \" \" << entry.second << endl;\n    }\n    cout << \"distinct: \" << counts.size() << endl;\n    return 0;\n}",
      output: "dog 1\nlazy 1\nquick 2\nthe 3\ndistinct: 4",
      discussion: "The map does the sorting and the deduplication at the same time. A vector of pairs would need a search for every word, which is the O(n squared) pattern from Chapter 7."
    },
    {
      title: "A phone book with find and erase",
      statement: "Store three names and numbers. Look up one name, add a missing name, remove another, and print the book in order.",
      approach: [
        "Use `map<string, string>`.",
        "Test a lookup with `find` so that a missing name does not create an empty entry.",
        "Insert with `[]` or `insert`, remove with `erase`, and print with a range loop."
      ],
      code: "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    map<string, string> book;\n    book[\"Ada\"] = \"555-0101\";\n    book[\"Grace\"] = \"555-0102\";\n    book[\"Alan\"] = \"555-0103\";\n\n    auto it = book.find(\"Grace\");\n    if (it != book.end()) {\n        cout << \"Grace: \" << it->second << endl;\n    }\n\n    book.erase(\"Alan\");\n    cout << \"entries: \" << book.size() << endl;\n\n    for (const auto& entry : book) {\n        cout << entry.first << \" \" << entry.second << endl;\n    }\n    return 0;\n}",
      output: "Grace: 555-0102\nentries: 2\nAda 555-0101\nGrace 555-0102",
      discussion: "`it->second` reaches the value through the iterator. `it->first` would be the key. The arrow is a dereference plus a member access."
    },
    {
      title: "A gradebook with nested containers",
      statement: "Store several scores per student and print each student's average with one decimal.",
      approach: [
        "Use `map<string, vector<int>>` so the name finds the list of scores.",
        "Sum each vector with a loop, then divide by its size as a `double`.",
        "Print with `fixed` and `setprecision(1)`."
      ],
      code: "#include <iostream>\n#include <map>\n#include <vector>\n#include <string>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    map<string, vector<int>> scores;\n    scores[\"Ada\"] = {90, 95, 100};\n    scores[\"Alan\"] = {70, 80};\n    scores[\"Grace\"] = {88};\n\n    cout << fixed << setprecision(1);\n    for (const auto& entry : scores) {\n        int total = 0;\n        for (int s : entry.second) total += s;\n        double average = static_cast<double>(total) / entry.second.size();\n        cout << entry.first << \" \" << average << endl;\n    }\n    return 0;\n}",
      output: "Ada 95.0\nAlan 75.0\nGrace 88.0",
      discussion: "The cast must happen before the division. `total / size()` would be integer division, and Alan would print 75 instead of 75.0."
    }
  ],
  problems: [
    {
      title: "Distinct words with a set",
      level: 1,
      prompt: "Read words until the word `end` appears. Print how many distinct words you saw, then print them in alphabetical order, one per line.",
      hint: "A `set<string>` removes duplicates and keeps the keys sorted.",
      solution: "#include <iostream>\n#include <set>\n#include <string>\nusing namespace std;\n\nint main() {\n    set<string> words;\n    string word;\n    cout << \"Enter words, then end:\" << endl;\n    while (cin >> word && word != \"end\") {\n        words.insert(word);\n    }\n\n    cout << \"distinct: \" << words.size() << endl;\n    for (const string& w : words) {\n        cout << w << endl;\n    }\n    return 0;\n}",
      stdin: "pear apple pear fig end",
      output: "Enter words, then end:\ndistinct: 3\napple\nfig\npear",
      explain: "`insert` ignores a duplicate and returns whether it was new. The set keeps the words sorted, so no sort call is needed."
    },
    {
      title: "Top three scores",
      level: 2,
      prompt: "Read six scores into a `priority_queue<int>`. Print the three largest, highest first, without sorting a vector.",
      hint: "`top()` gives the largest, and `pop()` removes it.",
      solution: "#include <iostream>\n#include <queue>\nusing namespace std;\n\nint main() {\n    priority_queue<int> scores;\n    for (int s : {72, 95, 88, 61, 100, 79}) {\n        scores.push(s);\n    }\n\n    for (int i = 0; i < 3; i++) {\n        cout << scores.top() << endl;\n        scores.pop();\n    }\n    return 0;\n}",
      output: "100\n95\n88",
      explain: "A priority queue keeps the largest element on top, so three pops give the top three in order. The cost is O(log n) per push and pop."
    },
    {
      title: "Count and report with a map",
      level: 2,
      prompt: "Read a line of integers and print each distinct value with its count, in increasing order of value.",
      hint: "`map<int, int>` with `counts[x]++`, then a range loop.",
      solution: "#include <iostream>\n#include <map>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    cout << \"Enter integers:\" << endl;\n    getline(cin, line);\n\n    istringstream in(line);\n    map<int, int> counts;\n    int x;\n    while (in >> x) counts[x]++;\n\n    for (const auto& entry : counts) {\n        cout << entry.first << \" appears \" << entry.second << endl;\n    }\n    return 0;\n}",
      stdin: "4 1 4 2 4 1",
      output: "Enter integers:\n1 appears 2\n2 appears 1\n4 appears 3",
      explain: "The map sorts the keys as it stores them, so the report is already in order. `getline` reads the whole line, and the stream parses the numbers."
    },
    {
      title: "Students and their courses",
      level: 3,
      prompt: "Model a many-to-many relation: each student takes several courses, and a course can appear for several students. Print each student's courses in alphabetical order.",
      hint: "`map<string, set<string>>` gives one sorted set per student.",
      solution: "#include <iostream>\n#include <map>\n#include <set>\n#include <string>\nusing namespace std;\n\nint main() {\n    map<string, set<string>> courses;\n    courses[\"Ada\"].insert(\"CS1\");\n    courses[\"Ada\"].insert(\"Math\");\n    courses[\"Ada\"].insert(\"CS1\");\n    courses[\"Alan\"].insert(\"Math\");\n\n    for (const auto& student : courses) {\n        cout << student.first << \":\";\n        for (const string& c : student.second) cout << \" \" << c;\n        cout << endl;\n    }\n    return 0;\n}",
      output: "Ada: CS1 Math\nAlan: Math",
      explain: "The inner set removes the duplicate CS1 and keeps the course names sorted. The outer map keeps the students sorted."
    },
    {
      title: "Choose the container",
      level: 2,
      prompt: "For each job, name the container you would use and say why in one sentence.\n\n1. Keep the last 100 messages, newest first.\n2. Look up a price by product code as fast as possible.\n3. Print the names of all students in alphabetical order.\n4. Process jobs in the order they arrive.",
      hint: "Ask whether the order matters, and which operation happens most often.",
      solution: "#include <iostream>\n#include <deque>\n#include <unordered_map>\n#include <set>\n#include <queue>\n#include <string>\nusing namespace std;\n\nint main() {\n    // 1. deque: push_front for the newest, pop_back to drop the oldest\n    deque<string> recent;\n    recent.push_front(\"msg 3\");\n    recent.push_front(\"msg 2\");\n    cout << \"newest: \" << recent.front() << \" count \" << recent.size() << endl;\n\n    // 2. unordered_map: average O(1) lookup by key\n    unordered_map<string, double> price;\n    price[\"A-100\"] = 9.99;\n    cout << \"price: \" << price[\"A-100\"] << endl;\n\n    // 3. set: sorted keys, duplicates removed\n    set<string> names = {\"Grace\", \"Ada\"};\n    cout << \"first name: \" << *names.begin() << endl;\n\n    // 4. queue: first in, first out\n    queue<string> jobs;\n    jobs.push(\"job 1\");\n    jobs.push(\"job 2\");\n    cout << \"next job: \" << jobs.front() << endl;\n    return 0;\n}",
      output: "newest: msg 2 count 2\nprice: 9.99\nfirst name: Ada\nnext job: job 1",
      explain: "The question decides the container: order at both ends (deque), fastest lookup (unordered_map), sorted keys (set), arrival order (queue)."
    },
    {
      title: "Stable output from an unordered map",
      level: 3,
      prompt: "Count the words of a sentence in an `unordered_map`, then print the counts sorted by count from high to low, and by word for a tie.",
      hint: "Copy the pairs into a vector, then `sort` with a lambda that compares counts first.",
      solution: "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string text = \"red blue red green blue red\";\n    istringstream in(text);\n    unordered_map<string, int> counts;\n    string word;\n    while (in >> word) counts[word]++;\n\n    vector<pair<string, int>> rows(counts.begin(), counts.end());\n    sort(rows.begin(), rows.end(), [](const pair<string, int>& a, const pair<string, int>& b) {\n        if (a.second != b.second) return a.second > b.second;\n        return a.first < b.first;\n    });\n\n    for (const auto& row : rows) {\n        cout << row.first << \" \" << row.second << endl;\n    }\n    return 0;\n}",
      output: "red 3\nblue 2\ngreen 1",
      explain: "The unordered map gives fast counting, and the vector plus sort gives a stable report. Never print the unordered map itself when the order matters."
    }
  ],
  quiz: [
    {
      q: "Which container keeps its elements sorted by key?",
      options: ["`vector`", "`deque`", "`map`", "`queue`"],
      answer: 2,
      explain: "`map` is an ordered associative container. A `queue` keeps arrival order, not key order."
    },
    {
      q: "What is the average cost of a lookup in an `unordered_map`?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 0,
      explain: "A hash table computes a bucket from the key, so the average lookup is constant time."
    },
    {
      q: "`map<string, int> m;` then `cout << m[\"x\"];` does what?",
      options: ["Prints nothing", "Throws an exception", "Inserts the key with value 0 and prints 0", "Fails to compile"],
      answer: 2,
      explain: "`operator[]` inserts a default value when the key is missing. Use `find` or `at` to avoid that."
    },
    {
      q: "Which adaptor gives the largest element first?",
      options: ["`stack`", "`queue`", "`priority_queue`", "`deque`"],
      answer: 2,
      explain: "A `priority_queue` is a heap. `top()` is the largest element by default."
    },
    {
      q: "Why is `vector` usually faster than `list` for a loop that reads every element?",
      options: ["It stores elements in one contiguous block", "It sorts the elements", "It uses less memory per element only", "It skips elements"],
      answer: 0,
      explain: "Contiguous memory lets the CPU read several elements per cache line. A list follows pointers and misses the cache."
    },
    {
      q: "What does `v.reserve(100)` do to a `vector`?",
      options: ["Sets the size to 100", "Fills the vector with 100 zeros", "Allocates room for 100 elements without changing the size", "Removes all elements"],
      answer: 2,
      explain: "`reserve` changes capacity, not size. `resize` changes the size and adds default values."
    }
  ]
});

window.CURRICULUM.add({
  id: 23,
  part: 3,
  title: "STL Algorithms",
  subtitle: "Sorting, searching, counting, and transforming: write the intent, not the loop.",
  objectives: [
    "Call the standard algorithms on any container through iterators.",
    "Sort with a comparator, including a lambda over your own type.",
    "Search and count with `find`, `find_if`, `count_if`, `lower_bound`, and `binary_search`.",
    "Transform, filter, and combine ranges with `transform`, `remove_if`, and `set_intersection`."
  ],
  sections: [
    {
      id: "23.1",
      title: "Algorithms and Iterators",
      body: [
        "`<algorithm>` holds about a hundred ready-made loops. Each one takes a **range**: a `begin` iterator and an `end` iterator. Because every container offers those two, one algorithm works on all of them.",
        "The range is half-open: `begin` is included and `end` is not. `sort(v.begin(), v.end())` therefore sorts every element of `v`, and `v.end()` is never read.",
        "| Algorithm | Question it answers | Cost |\n| --- | --- | --- |\n| `sort` | put the range in order | O(n log n) |\n| `find` | where is this value? | O(n) |\n| `count` | how many equal this value? | O(n) |\n| `min_element` | which is the smallest? | O(n) |\n| `binary_search` | is this value in a sorted range? | O(log n) |",
        "An algorithm returns an **iterator**, not an index. Subtract `v.begin()` to get the index, or compare with `v.end()` to learn that nothing was found.",
        "The algorithms do not know about containers, so they cannot change the size of one. `remove_if` moves the kept elements to the front and returns the new logical end; you then call `erase` to shrink the container. That pair is the **erase-remove idiom**."
      ],
      code: [
        {
          title: "Listing 23.1 — sort, find, count",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {5, 2, 9, 1, 7};\n\n    sort(v.begin(), v.end());\n    cout << \"sorted:\";\n    for (int x : v) cout << \" \" << x;\n    cout << endl;\n\n    auto it = find(v.begin(), v.end(), 7);\n    if (it != v.end()) {\n        cout << \"found 7 at index \" << (it - v.begin()) << endl;\n    }\n\n    cout << \"count of 2: \" << count(v.begin(), v.end(), 2) << endl;\n    cout << \"smallest: \" << *min_element(v.begin(), v.end()) << endl;\n    return 0;\n}",
          output: "sorted: 1 2 5 7 9\nfound 7 at index 3\ncount of 2: 1\nsmallest: 1"
        }
      ],
      callout: {
        type: "key",
        title: "Say what, not how",
        text: "`sort(v.begin(), v.end())` says what you want. A hand-written bubble sort says how you get it, and gives the reader one more loop to check."
      },
      keypoints: [
        "Algorithms take a half-open range of iterators.",
        "They return iterators, not indexes.",
        "`remove_if` plus `erase` is the erase-remove idiom."
      ]
    },
    {
      id: "23.2",
      title: "Sorting and Ordering",
      body: [
        "`sort` orders a range in place with an average cost of O(n log n). It is not stable: two equal elements may change places. `stable_sort` keeps the original order of equal elements, at some cost in memory and time.",
        "The third argument is a **comparator**: a function that answers \u201cshould a come before b?\u201d. It must be a strict weak ordering, which in practice means: never return `true` for equal values, and never compare an element with itself.",
        "A **lambda** is the shortest way to write a comparator: `[](const Student& a, const Student& b) { return a.score > b.score; }`. The brackets capture nothing here; the parameters are the two elements.",
        "Sorting a struct by two keys is a common need. Compare the first key; if it is equal, compare the second. That gives a total order and a predictable report.",
        "`sort` needs random-access iterators, so it works on `vector`, `deque`, and `array`, but not on `list`. A `list` has its own `sort` member function."
      ],
      code: [
        {
          title: "Listing 23.2 — sorting records by two keys",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nstruct Student {\n    string name;\n    int score;\n};\n\nint main() {\n    vector<Student> students = {{\"Ada\", 92}, {\"Alan\", 92}, {\"Grace\", 85}};\n\n    sort(students.begin(), students.end(), [](const Student& a, const Student& b) {\n        if (a.score != b.score) return a.score > b.score;\n        return a.name < b.name;\n    });\n\n    for (const Student& s : students) {\n        cout << s.name << \" \" << s.score << endl;\n    }\n    return 0;\n}",
          output: "Ada 92\nAlan 92\nGrace 85"
        }
      ],
      walkthrough: {
        title: "What sort does to three values",
        code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {4, 1, 3};\n    sort(v.begin(), v.end());\n    cout << v[0] << \" \" << v[1] << \" \" << v[2] << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { "v[0]": "4", "v[1]": "1", "v[2]": "3" }, note: "The vector holds 4, 1, 3 in that order." },
          { line: 8, vars: { "v[0]": "1", "v[1]": "3", "v[2]": "4" }, note: "`sort` rearranges the elements in place. The size does not change." },
          { line: 9, vars: { "v[0]": "1", "v[1]": "3", "v[2]": "4" }, note: "The line prints `1 3 4`." }
        ]
      },
      callout: {
        type: "warning",
        title: "A bad comparator breaks the sort",
        text: "`return a.score >= b.score;` returns true for equal elements, which is not a strict ordering. The result is undefined and can even read out of bounds. Use `>` for descending and `<` for ascending."
      }
    },
    {
      id: "23.3",
      title: "Searching and Counting",
      body: [
        "`find` scans a range for a value and returns an iterator to the first match, or `end()` when there is none. `find_if` takes a predicate instead of a value, so you can search for \u201cthe first score above 90\u201d.",
        "`count` and `count_if` answer how many. They always scan the whole range, so they cost O(n).",
        "On a **sorted** range you can do much better. `binary_search` answers yes or no in O(log n). `lower_bound` returns the first element that is not less than the value, and `upper_bound` returns the first element that is greater. The distance between them is the number of equal elements.",
        "`lower_bound` is the tool for insertion: the returned iterator is exactly where the new value belongs, so `v.insert(lo, x)` keeps the vector sorted.",
        "These four functions require a sorted range. On an unsorted range they give a wrong answer without any error, which is one of the quietest bugs in C++."
      ],
      code: [
        {
          title: "Listing 23.3 — binary search and bounds",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {10, 20, 20, 20, 30, 40};\n\n    cout << \"binary_search 20: \" << binary_search(v.begin(), v.end(), 20) << endl;\n    cout << \"binary_search 25: \" << binary_search(v.begin(), v.end(), 25) << endl;\n\n    auto lo = lower_bound(v.begin(), v.end(), 20);\n    auto hi = upper_bound(v.begin(), v.end(), 20);\n    cout << \"lower index \" << (lo - v.begin()) << \" upper index \" << (hi - v.begin()) << endl;\n    cout << \"count of 20: \" << (hi - lo) << endl;\n\n    auto firstBig = find_if(v.begin(), v.end(), [](int x) { return x > 20; });\n    cout << \"first above 20: \" << *firstBig << endl;\n    return 0;\n}",
          output: "binary_search 20: 1\nbinary_search 25: 0\nlower index 1 upper index 4\ncount of 20: 3\nfirst above 20: 30"
        }
      ],
      walkthrough: {
        title: "lower_bound and upper_bound on the same value",
        code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {10, 20, 20, 30};\n    auto lo = lower_bound(v.begin(), v.end(), 20);\n    auto hi = upper_bound(v.begin(), v.end(), 20);\n    cout << (lo - v.begin()) << \" \" << (hi - v.begin()) << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { "v": "{10, 20, 20, 30}" }, note: "The range is sorted, which is the requirement for both calls." },
          { line: 8, vars: { "lo index": "1" }, note: "`lower_bound` finds the first element that is not less than 20: index 1." },
          { line: 9, vars: { "lo index": "1", "hi index": "3" }, note: "`upper_bound` finds the first element greater than 20: index 3." },
          { line: 10, vars: { "lo index": "1", "hi index": "3" }, note: "The line prints `1 3`. The distance, 2, is the number of 20s." }
        ]
      },
      callout: {
        type: "warning",
        title: "Sort first",
        text: "`binary_search`, `lower_bound`, and `upper_bound` assume a sorted range. On unsorted data they return a wrong answer, not an error."
      }
    },
    {
      id: "23.4",
      title: "Transforming and Filtering",
      body: [
        "`transform` applies a function to every element and writes the results to another range. The output range must already have room, so size it first: `vector<int> out(v.size());`.",
        "`remove_if` does not remove anything. It moves the elements that fail the predicate to the front and returns an iterator to the new logical end. The elements after that point are leftovers. `erase` then cuts them off. This two-step pattern is the **erase-remove idiom**, and it is the standard way to filter a container.",
        "`accumulate` (from `<numeric>`) folds a range into one value: `accumulate(v.begin(), v.end(), 0)` sums the elements. The third argument is the starting value, and its type decides the result type. Start with `0.0` for a real average.",
        "`all_of`, `any_of`, and `none_of` answer questions about a whole range and stop at the first answer they can prove. They read well: `all_of(...)` says exactly what it checks."
      ],
      code: [
        {
          title: "Listing 23.4 — transform, filter, accumulate",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\nusing namespace std;\n\nint main() {\n    vector<int> scores = {55, 72, 88, 91, 40, 66};\n\n    vector<int> curved(scores.size());\n    transform(scores.begin(), scores.end(), curved.begin(), [](int s) { return s + 5; });\n    cout << \"curved:\";\n    for (int s : curved) cout << \" \" << s;\n    cout << endl;\n\n    vector<int> passed = scores;\n    passed.erase(remove_if(passed.begin(), passed.end(), [](int s) { return s < 60; }), passed.end());\n    cout << \"passed: \" << passed.size() << endl;\n\n    cout << \"total: \" << accumulate(scores.begin(), scores.end(), 0) << endl;\n    cout << \"all above 40: \" << all_of(scores.begin(), scores.end(), [](int s) { return s > 40; }) << endl;\n    cout << \"any above 90: \" << any_of(scores.begin(), scores.end(), [](int s) { return s > 90; }) << endl;\n    return 0;\n}",
          output: "curved: 60 77 93 96 45 71\npassed: 4\ntotal: 412\nall above 40: 0\nany above 90: 1"
        }
      ],
      walkthrough: {
        title: "remove_if moves, erase cuts",
        code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {3, 8, 2, 9};\n    auto end = remove_if(v.begin(), v.end(), [](int x) { return x < 5; });\n    cout << \"size before erase: \" << v.size() << endl;\n    v.erase(end, v.end());\n    cout << \"size after erase: \" << v.size() << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { "v": "{3, 8, 2, 9}", "size": "4" }, note: "Four elements, two of them below 5." },
          { line: 8, vars: { "v": "{8, 9, 2, 9}", "size": "4", "end index": "2" }, note: "`remove_if` moves 8 and 9 to the front and returns an iterator to index 2. The size is still 4; the last two values are leftovers." },
          { line: 9, vars: { "v": "{8, 9, 2, 9}", "size": "4" }, note: "The size is unchanged, so the line prints 4." },
          { line: 10, vars: { "v": "{8, 9}", "size": "2" }, note: "`erase` removes everything from the returned iterator to the end." },
          { line: 11, vars: { "v": "{8, 9}", "size": "2" }, note: "The line prints 2." }
        ]
      },
      callout: {
        type: "tip",
        title: "`remove_if` alone changes nothing",
        text: "Forgetting the `erase` leaves the container the same size with moved values at the front. Always write the two calls together."
      }
    },
    {
      id: "23.5",
      title: "Numeric and Set Algorithms",
      body: [
        "`<numeric>` adds `accumulate`, `iota` (fill a range with 1, 2, 3, ...), and `inner_product`. They are small, and they remove a loop that everyone writes the same way.",
        "The set algorithms work on two **sorted** ranges and write to a third: `set_intersection`, `set_union`, `set_difference`, and `set_symmetric_difference`. They do not need `std::set`; two sorted vectors are enough.",
        "`back_inserter(out)` from `<iterator>` turns a push-back into an output iterator, so the destination can grow. Without it, the destination must already have room.",
        "`next_permutation` rearranges a range into the next arrangement in lexicographic order and returns `false` when the range is already the last one. A loop over it visits every permutation exactly once.",
        "`min_element` and `max_element` return iterators, so you can read the value with `*` or find its position by subtracting `begin()`."
      ],
      code: [
        {
          title: "Listing 23.5 — set operations, iota, permutations",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\n#include <iterator>\nusing namespace std;\n\nint main() {\n    vector<int> a = {1, 3, 5, 7};\n    vector<int> b = {3, 4, 5, 8};\n\n    vector<int> common;\n    set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(common));\n    cout << \"common:\";\n    for (int x : common) cout << \" \" << x;\n    cout << endl;\n\n    vector<int> all;\n    set_union(a.begin(), a.end(), b.begin(), b.end(), back_inserter(all));\n    cout << \"union size: \" << all.size() << endl;\n\n    vector<int> seq(5);\n    iota(seq.begin(), seq.end(), 1);\n    cout << \"iota:\";\n    for (int x : seq) cout << \" \" << x;\n    cout << endl;\n\n    cout << \"min \" << *min_element(a.begin(), a.end()) << \" max \" << *max_element(a.begin(), a.end()) << endl;\n\n    vector<int> perm = {1, 2, 3};\n    next_permutation(perm.begin(), perm.end());\n    cout << \"next permutation: \" << perm[0] << perm[1] << perm[2] << endl;\n    return 0;\n}",
          output: "common: 3 5\nunion size: 6\niota: 1 2 3 4 5\nmin 1 max 7\nnext permutation: 132"
        }
      ],
      callout: {
        type: "warning",
        title: "Set algorithms need sorted input",
        text: "`set_intersection` walks both ranges once and assumes each is sorted. Give it unsorted vectors and the result is silently wrong."
      }
    },
    {
      id: "23.6",
      title: "A Ranking Pipeline, and When to Stop",
      body: [
        "A realistic job combines several algorithms: count, copy, sort with a two-key comparator, then print. Each step is one call, and the intent of each step is visible in its name.",
        "The pipeline below counts words, copies the pairs into a vector, sorts by count and then by word, and prints a numbered ranking. No hand-written loop decides the order.",
        "Algorithms are not always the answer. A chain of five algorithms with three lambdas can be harder to read than a plain loop, especially when the lambdas capture variables. The rule is simple: use an algorithm when its name states the intent, and write a loop when the logic is unusual.",
        "Performance follows the same rule. `sort` is well tested and fast. A clever custom sort is usually slower and always harder to trust. Measure before you replace a standard algorithm."
      ],
      code: [
        {
          title: "Listing 23.6 — a word ranking",
          code: "#include <iostream>\n#include <vector>\n#include <map>\n#include <algorithm>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string text = \"red blue red green blue red\";\n    istringstream in(text);\n    map<string, int> counts;\n    string word;\n    while (in >> word) counts[word]++;\n\n    vector<pair<string, int>> rows(counts.begin(), counts.end());\n    sort(rows.begin(), rows.end(), [](const pair<string, int>& a, const pair<string, int>& b) {\n        if (a.second != b.second) return a.second > b.second;\n        return a.first < b.first;\n    });\n\n    int rank = 1;\n    for (const auto& row : rows) {\n        cout << rank++ << \". \" << row.first << \" (\" << row.second << \")\" << endl;\n    }\n    return 0;\n}",
          output: "1. red (3)\n2. blue (2)\n3. green (1)"
        }
      ],
      keypoints: [
        "Combine algorithms: count, copy, sort, print.",
        "A comparator with two keys gives a predictable report.",
        "Prefer a loop when the algorithm chain hides the intent."
      ]
    }
  ],
  examples: [
    {
      title: "Ranking words by frequency",
      statement: "Count the words in a sentence and print the two most frequent, with ties broken alphabetically.",
      approach: [
        "Count with a `map<string, int>`.",
        "Copy the pairs into a vector and sort with a two-key lambda.",
        "Print only the first two rows."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <map>\n#include <algorithm>\n#include <string>\n#include <sstream>\nusing namespace std;\n\nint main() {\n    string text = \"sun rain sun cloud rain sun\";\n    istringstream in(text);\n    map<string, int> counts;\n    string word;\n    while (in >> word) counts[word]++;\n\n    vector<pair<string, int>> rows(counts.begin(), counts.end());\n    sort(rows.begin(), rows.end(), [](const pair<string, int>& a, const pair<string, int>& b) {\n        if (a.second != b.second) return a.second > b.second;\n        return a.first < b.first;\n    });\n\n    for (int i = 0; i < 2; i++) {\n        cout << rows[i].first << \" \" << rows[i].second << endl;\n    }\n    return 0;\n}",
      output: "sun 3\nrain 2",
      discussion: "The map gives the counts and the sort gives the ranking. Neither step needs a hand-written loop, so the reader can check the intent at a glance."
    },
    {
      title: "Curve and filter a list of scores",
      statement: "Add five points to every score, then keep only the scores of 60 or more. Print both results.",
      approach: [
        "`transform` writes the curved scores into a second vector of the same size.",
        "Copy the scores, then use the erase-remove idiom with `remove_if`.",
        "Print the sizes and the surviving values."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> scores = {48, 62, 75, 55, 90};\n\n    vector<int> curved(scores.size());\n    transform(scores.begin(), scores.end(), curved.begin(), [](int s) { return s + 5; });\n\n    vector<int> passed = curved;\n    passed.erase(remove_if(passed.begin(), passed.end(), [](int s) { return s < 60; }), passed.end());\n\n    cout << \"curved:\";\n    for (int s : curved) cout << \" \" << s;\n    cout << endl;\n    cout << \"passed: \" << passed.size() << endl;\n    for (int s : passed) cout << s << \" \";\n    cout << endl;\n    return 0;\n}",
      output: "curved: 53 67 80 60 95\npassed: 4\n67 80 60 95",
      discussion: "`transform` needs a destination with room, so the vector is created with `scores.size()`. The filter works on a copy, so the curved list stays complete."
    },
    {
      title: "Common and different values",
      statement: "Given two sorted lists, print the values they share and the values only in the first list.",
      approach: [
        "Use `set_intersection` for the shared values.",
        "Use `set_difference` for the values only in the first list.",
        "Write into empty vectors with `back_inserter`."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <iterator>\nusing namespace std;\n\nint main() {\n    vector<int> a = {2, 4, 6, 8, 10};\n    vector<int> b = {4, 5, 8, 12};\n\n    vector<int> common;\n    set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(common));\n\n    vector<int> onlyA;\n    set_difference(a.begin(), a.end(), b.begin(), b.end(), back_inserter(onlyA));\n\n    cout << \"common:\";\n    for (int x : common) cout << \" \" << x;\n    cout << endl;\n    cout << \"only in a:\";\n    for (int x : onlyA) cout << \" \" << x;\n    cout << endl;\n    return 0;\n}",
      output: "common: 4 8\nonly in a: 2 6 10",
      discussion: "Both algorithms walk the two ranges once, so the cost is linear in the total length. They assume sorted input, and both results keep that order."
    }
  ],
  problems: [
    {
      title: "Sort people by age, then name",
      level: 1,
      prompt: "Sort a vector of people by age from young to old. When two people have the same age, put the names in alphabetical order.",
      hint: "Compare the ages first; if they are equal, compare the names.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <string>\nusing namespace std;\n\nstruct Person {\n    string name;\n    int age;\n};\n\nint main() {\n    vector<Person> people = {{\"Ada\", 36}, {\"Alan\", 41}, {\"Grace\", 36}};\n\n    sort(people.begin(), people.end(), [](const Person& a, const Person& b) {\n        if (a.age != b.age) return a.age < b.age;\n        return a.name < b.name;\n    });\n\n    for (const Person& p : people) {\n        cout << p.name << \" \" << p.age << endl;\n    }\n    return 0;\n}",
      output: "Ada 36\nGrace 36\nAlan 41",
      explain: "The second comparison runs only when the first keys are equal. That is what makes the order total and the output predictable."
    },
    {
      title: "Count the scores above average",
      level: 2,
      prompt: "Read six scores, print the average with one decimal, then print how many scores are above that average.",
      hint: "`accumulate` gives the sum. `count_if` with a lambda that captures the average gives the count.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    vector<int> scores = {72, 95, 88, 61, 100, 79};\n\n    double average = accumulate(scores.begin(), scores.end(), 0.0) / scores.size();\n    int above = count_if(scores.begin(), scores.end(), [average](int s) { return s > average; });\n\n    cout << fixed << setprecision(1);\n    cout << \"average: \" << average << endl;\n    cout << \"above: \" << above << endl;\n    return 0;\n}",
      output: "average: 82.5\nabove: 3",
      explain: "Starting `accumulate` with `0.0` makes the sum a double, so the division keeps the fraction. The lambda captures the average by value."
    },
    {
      title: "Remove duplicates",
      level: 2,
      prompt: "Read a list of integers, remove the duplicates, and print the remaining values in increasing order.",
      hint: "Sort first, then `unique` moves the duplicates to the end; finish with `erase`.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {4, 1, 4, 2, 1, 3};\n\n    sort(v.begin(), v.end());\n    v.erase(unique(v.begin(), v.end()), v.end());\n\n    for (int x : v) cout << x << \" \";\n    cout << endl;\n    return 0;\n}",
      output: "1 2 3 4",
      explain: "`unique` only removes neighbours that are equal, so the sort must come first. The erase-remove idiom then shrinks the vector."
    },
    {
      title: "Find a value in a sorted vector",
      level: 2,
      prompt: "Search a sorted vector for a value with `lower_bound`. Print its index, or `not found` when the value is absent.",
      hint: "Check that the iterator is not `end()` and that the value at it equals the target.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {5, 9, 12, 20, 20, 31};\n    int target = 20;\n\n    auto it = lower_bound(v.begin(), v.end(), target);\n    if (it != v.end() && *it == target) {\n        cout << \"first index \" << (it - v.begin()) << endl;\n    } else {\n        cout << \"not found\" << endl;\n    }\n    return 0;\n}",
      output: "first index 3",
      explain: "`lower_bound` alone does not prove the value exists; it only gives the insertion point. The extra `*it == target` test is required."
    },
    {
      title: "Intersection of two sorted lists",
      level: 2,
      prompt: "Print the values that appear in both sorted lists, without duplicates, using a standard algorithm.",
      hint: "`set_intersection` with `back_inserter`.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <iterator>\nusing namespace std;\n\nint main() {\n    vector<int> a = {1, 2, 2, 3, 5};\n    vector<int> b = {2, 2, 4, 5};\n\n    vector<int> common;\n    set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(common));\n\n    for (int x : common) cout << x << \" \";\n    cout << endl;\n    return 0;\n}",
      output: "2 2 5",
      explain: "The algorithm keeps the multiplicity of the smaller range, so the two 2s appear twice. To remove them, sort and `unique` the result."
    },
    {
      title: "Top three with partial_sort",
      level: 3,
      prompt: "From a list of eight scores, print the three highest in order without sorting the whole list. Then print the remaining scores in their original order.",
      hint: "`partial_sort(begin, begin + 3, end, greater<int>())` orders only the first three positions.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <functional>\nusing namespace std;\n\nint main() {\n    vector<int> scores = {72, 95, 88, 61, 100, 79, 84, 67};\n\n    partial_sort(scores.begin(), scores.begin() + 3, scores.end(), greater<int>());\n\n    cout << \"top:\";\n    for (int i = 0; i < 3; i++) cout << \" \" << scores[i];\n    cout << endl;\n\n    sort(scores.begin() + 3, scores.end());\n    cout << \"rest:\";\n    for (size_t i = 3; i < scores.size(); i++) cout << \" \" << scores[i];\n    cout << endl;\n    return 0;\n}",
      output: "top: 100 95 88\nrest: 61 67 72 79 84",
      explain: "`partial_sort` costs O(n log k) for k results, which is cheaper than a full sort. The elements after the first three are left in an unspecified order, so the program sorts that tail before printing it."
    }
  ],
  quiz: [
    {
      q: "What does `sort(v.begin(), v.end())` do?",
      options: ["Sorts a copy of v", "Sorts v in place", "Returns a sorted copy", "Sorts only the first element"],
      answer: 1,
      explain: "`sort` rearranges the range in place and returns nothing."
    },
    {
      q: "Which algorithm needs a sorted range?",
      options: ["`find`", "`count_if`", "`binary_search`", "`transform`"],
      answer: 2,
      explain: "`binary_search` halves the range each step, so it requires sorted input. The others scan the whole range."
    },
    {
      q: "`remove_if` alone does what to a vector?",
      options: ["Shrinks it", "Moves kept elements forward and leaves the size unchanged", "Sorts it", "Deletes the matching elements"],
      answer: 1,
      explain: "It returns the new logical end. You must call `erase` to shrink the container."
    },
    {
      q: "What does the third argument of `accumulate(v.begin(), v.end(), 0.0)` control?",
      options: ["The number of elements", "The starting value and the result type", "The comparison", "The step size"],
      answer: 1,
      explain: "The initial value seeds the fold, and its type decides the type of the result."
    },
    {
      q: "Which comparator sorts scores from high to low?",
      options: ["`[](int a, int b) { return a < b; }`", "`[](int a, int b) { return a > b; }`", "`[](int a, int b) { return a >= b; }`", "`[](int a, int b) { return true; }`"],
      answer: 1,
      explain: "The comparator answers whether a comes before b. `>` puts the larger value first. `>=` is not a strict ordering."
    },
    {
      q: "What does `lower_bound(v.begin(), v.end(), 20)` return for `{10, 20, 20, 30}`?",
      options: ["An iterator to index 0", "An iterator to index 1", "An iterator to index 3", "`v.end()`"],
      answer: 1,
      explain: "It returns the first element that is not less than 20, which is the first 20 at index 1."
    }
  ]
});
