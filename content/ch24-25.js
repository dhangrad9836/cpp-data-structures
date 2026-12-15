/* Chapters 24-25 — Hashing; AVL trees. */

window.CURRICULUM.add({
  id: 24,
  part: 3,
  title: "Hashing",
  subtitle: "Turn a key into an array index, and a search that walked the whole list becomes one step.",
  objectives: [
    "Explain what a hash function does and why the same key must always give the same index.",
    "Handle collisions with separate chaining and with open addressing.",
    "Compute a load factor and say when a table must grow.",
    "Use `unordered_map` and `unordered_set`, and give a custom type a hash.",
    "Name the applications where a hash table is the right tool."
  ],
  sections: [
    {
      id: "24.1",
      title: "The Cost of Searching a List",
      body: [
        "A list of n keys answers one question: is this key here, and what value belongs to it? The only general method is to look at the keys one by one. On average that is n/2 comparisons, and in the worst case n.",
        "| Keys stored | Average checks | Worst-case checks |\n| --- | --- | --- |\n| 10 | 5 | 10 |\n| 1 000 | 500 | 1 000 |\n| 1 000 000 | 500 000 | 1 000 000 |",
        "A sorted array with binary search does better: about log2(n) comparisons, which is 20 for a million keys. But keeping the array sorted costs time on every insert, and the keys must be ordered.",
        "**Hashing** takes a different route. Instead of searching for the key, it computes where the key must be. A **hash function** turns the key into an integer, and the remainder after division by the table size gives a **bucket index**. If the function is good, the key is in that bucket, and the search looks only there.",
        "The promise is a search in constant time on average: O(1). The price is that the keys are stored in no useful order, so a hash table cannot answer \"what is the smallest key?\" without looking at everything."
      ],
      code: [
        {
          title: "Listing 24.1 — the cost of a linear search",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> keys = {4, 9, 15, 21, 33, 47, 58, 62};\n    int target = 47;\n    int checks = 0;\n    int found = -1;\n\n    for (int i = 0; i < (int)keys.size(); i++) {\n        checks++;\n        if (keys[i] == target) {\n            found = i;\n            break;\n        }\n    }\n\n    cout << \"found at index \" << found << \" after \" << checks << \" checks\" << endl;\n    return 0;\n}",
          output: "found at index 5 after 6 checks"
        }
      ],
      callout: {
        type: "key",
        title: "Compute, do not search",
        text: "A hash table replaces a search with a calculation. That is the whole idea. Everything else in this chapter exists to keep the calculation honest when two keys land in the same place."
      },
      keypoints: [
        "Linear search costs O(n); binary search costs O(log n) but needs sorted keys.",
        "A hash table aims for O(1) average search by computing the position.",
        "A hash table keeps no order, so ordered queries are expensive."
      ]
    },
    {
      id: "24.2",
      title: "Hash Functions and Buckets",
      body: [
        "A hash function takes a key and returns a non-negative integer. The table then reduces that integer to a bucket index, usually with `% tableSize`.",
        "A good hash function has three properties. It is **fast**, because it runs on every operation. It is **deterministic**, because the same key must always give the same index, or the value would be lost. And it **spreads keys evenly**, because every collision costs time.",
        "C++ gives you `std::hash<T>` for the standard types. `hash<string>()(\"Ada\")` returns a `size_t`. The standard does not fix the value, and the value may change between runs of the same program, so never store a hash or print it as if it were meaningful. Use it, then throw it away.",
        "For teaching, a small hash of your own is clearer. Adding the character codes of a string is easy to follow, and it shows the weakness of a simple hash: anagrams collide, because they have the same letters.",
        "| Key | Character sum | Bucket (`% 7`) |\n| --- | --- | --- |\n| Ada | 262 | 3 |\n| Grace | 482 | 6 |\n| Linus | 523 | 5 |\n| Ken | 286 | 6 |\n| Barbara | 683 | 4 |"
      ],
      code: [
        {
          title: "Listing 24.2 — a hash function you can follow",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint simpleHash(const string& key, int bucketCount) {\n    int sum = 0;\n    for (char c : key) sum += (unsigned char)c;\n    return sum % bucketCount;\n}\n\nint main() {\n    string names[] = {\"Ada\", \"Grace\", \"Linus\", \"Ken\", \"Barbara\"};\n    int buckets = 7;\n\n    for (const string& name : names) {\n        cout << name << \" -> bucket \" << simpleHash(name, buckets) << endl;\n    }\n    return 0;\n}",
          output: "Ada -> bucket 3\nGrace -> bucket 6\nLinus -> bucket 5\nKen -> bucket 6\nBarbara -> bucket 4"
        }
      ],
      callout: {
        type: "warning",
        title: "Never print or store a std::hash value",
        text: "The value is an implementation detail. It can differ between compilers and between runs. Use it to pick a bucket, and keep only the key and the value."
      },
      keypoints: [
        "A hash function maps a key to an integer; `% tableSize` gives the bucket.",
        "It must be fast, deterministic, and spread the keys evenly.",
        "`std::hash` values are not portable and not stable across runs."
      ]
    },
    {
      id: "24.3",
      title: "Collisions and Separate Chaining",
      body: [
        "Two different keys can produce the same bucket index. That is a **collision**, and it is unavoidable: a table of 7 buckets cannot give 1 000 keys 1 000 different indexes.",
        "**Separate chaining** keeps a small list in every bucket. A lookup computes the index, then walks that one list and compares keys. With a good hash and a reasonable load factor, each list holds about one item, so the walk is short.",
        "The table below shows the shape of the work. The bucket count stays fixed while the number of keys grows, so the chains grow too. Chapter 24.5 fixes that with resizing.",
        "| Operation | Cost with chaining |\n| --- | --- |\n| Insert | O(1) average: hash, then append to the chain |\n| Search | O(1) average: hash, then scan one short chain |\n| Delete | O(1) average, once the entry is found |\n| Worst case | O(n), when every key lands in one bucket |",
        "In C++ the chain is usually a `vector` of entries, or a `list` when the table must not move entries. `std::unordered_map` uses chaining in most implementations."
      ],
      code: [
        {
          title: "Listing 24.3 — a hash map with chaining",
          code: "#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass HashMap {\nprivate:\n    struct Entry {\n        string key;\n        int value;\n    };\n    vector<vector<Entry>> buckets;\n    int count = 0;\n\n    int indexFor(const string& key) const {\n        int sum = 0;\n        for (char c : key) sum += (unsigned char)c;\n        return sum % (int)buckets.size();\n    }\n\npublic:\n    HashMap(int size) : buckets(size) {}\n\n    void put(const string& key, int value) {\n        int i = indexFor(key);\n        for (Entry& e : buckets[i]) {\n            if (e.key == key) {\n                e.value = value;\n                return;\n            }\n        }\n        buckets[i].push_back({key, value});\n        count++;\n    }\n\n    bool get(const string& key, int& out) const {\n        int i = indexFor(key);\n        for (const Entry& e : buckets[i]) {\n            if (e.key == key) {\n                out = e.value;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    void report() const {\n        for (int i = 0; i < (int)buckets.size(); i++) {\n            cout << \"bucket \" << i << \":\";\n            if (buckets[i].empty()) cout << \" (empty)\";\n            for (const Entry& e : buckets[i]) cout << \" \" << e.key << \"=\" << e.value;\n            cout << endl;\n        }\n    }\n};\n\nint main() {\n    HashMap map(7);\n    map.put(\"Ada\", 1815);\n    map.put(\"Grace\", 1906);\n    map.put(\"Ken\", 1943);\n    map.put(\"Barbara\", 1938);\n    map.report();\n\n    int year = 0;\n    if (map.get(\"Grace\", year)) cout << \"Grace was born in \" << year << endl;\n    return 0;\n}",
          output: "bucket 0: (empty)\nbucket 1: (empty)\nbucket 2: (empty)\nbucket 3: Ada=1815\nbucket 4: Barbara=1938\nbucket 5: (empty)\nbucket 6: Grace=1906 Ken=1943\nGrace was born in 1906"
        }
      ],
      walkthrough: {
        title: "Three keys, one bucket index each",
        code: "#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<vector<string>> buckets(7);\n    string keys[] = {\"Ada\", \"Grace\", \"Ken\"};\n\n    for (const string& key : keys) {\n        int sum = 0;\n        for (char c : key) sum += (unsigned char)c;\n        int index = sum % 7;\n        buckets[index].push_back(key);\n        cout << key << \" -> bucket \" << index << endl;\n    }\n\n    cout << \"bucket 6 holds \" << buckets[6].size() << \" keys\" << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { "buckets.size()": "7" }, note: "Seven empty chains are created. Each chain is a `vector<string>`." },
          { line: 8, vars: { "keys[0]": "\"Ada\"", "keys[1]": "\"Grace\"", "keys[2]": "\"Ken\"" }, note: "The three keys to insert." },
          { line: 11, vars: { key: "\"Ada\"", sum: "0" }, note: "The loop starts with Ada. The sum begins at 0." },
          { line: 12, vars: { key: "\"Ada\"", sum: "262" }, note: "65 + 100 + 97 = 262. The character codes are added." },
          { line: 13, vars: { key: "\"Ada\"", sum: "262", index: "3" }, note: "262 % 7 is 3, because 7 * 37 = 259 and 262 - 259 = 3." },
          { line: 14, vars: { key: "\"Ada\"", index: "3" }, note: "Ada is appended to chain 3." },
          { line: 15, vars: { key: "\"Ada\"", index: "3" }, note: "The line `Ada -> bucket 3` is printed." },
          { line: 11, vars: { key: "\"Grace\"", sum: "0" }, note: "Next key: Grace. The sum resets to 0 for this key." },
          { line: 13, vars: { key: "\"Grace\"", sum: "482", index: "6" }, note: "482 % 7 is 6. Grace goes to chain 6." },
          { line: 13, vars: { key: "\"Ken\"", sum: "286", index: "6" }, note: "Ken also hashes to 6. This is a collision: chain 6 now holds two keys." },
          { line: 18, vars: { "buckets[6].size()": "2" }, note: "The last line reports the collision: bucket 6 holds 2 keys." }
        ]
      },
      callout: {
        type: "note",
        title: "A collision is not a bug",
        text: "Grace and Ken share bucket 6 because 482 and 286 have the same remainder. The table still works: the lookup compares the keys inside the chain."
      },
      keypoints: [
        "Separate chaining stores a list per bucket.",
        "A lookup hashes, then scans one chain and compares keys.",
        "Average cost is O(1); the worst case is O(n) when all keys collide."
      ]
    },
    {
      id: "24.4",
      title: "Open Addressing and Linear Probing",
      body: [
        "**Open addressing** stores every entry in the table itself, with no chains. When the target bucket is full, the insert looks at the next slot, then the next, until it finds an empty one. That is **linear probing**.",
        "A lookup follows the same path: hash, then step forward while the slot is occupied and its key is not the one you want. An empty slot means the key is absent, so the search can stop.",
        "The weakness is **clustering**. A run of occupied slots grows at both ends, because every new key that hashes into the run lands at its far end. Long runs make both insert and lookup slow.",
        "| Probing method | Idea | Weakness |\n| --- | --- | --- |\n| Linear | step +1 | primary clustering |\n| Quadratic | step +1, +4, +9 | secondary clustering |\n| Double hashing | step by a second hash | more computation per probe |",
        "Deletion is the awkward part. You cannot simply empty a slot, because that would break the probe path of a later key. The usual fix is a **tombstone**: a marker that says \"this slot was used, keep probing\"."
      ],
      code: [
        {
          title: "Listing 24.4 — linear probing, with a probe count",
          code: "#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass ProbeTable {\nprivate:\n    vector<int> slots;   // -1 means empty\n    int probes = 0;\n\npublic:\n    ProbeTable(int size) : slots(size, -1) {}\n\n    void insert(int key) {\n        int i = key % (int)slots.size();\n        while (slots[i] != -1) {\n            probes++;\n            i = (i + 1) % (int)slots.size();\n        }\n        slots[i] = key;\n    }\n\n    void report() const {\n        for (int i = 0; i < (int)slots.size(); i++) {\n            cout << i << \": \";\n            if (slots[i] == -1) cout << \"empty\" << endl;\n            else cout << slots[i] << endl;\n        }\n    }\n\n    int probeCount() const { return probes; }\n};\n\nint main() {\n    ProbeTable table(7);\n    int keys[] = {10, 17, 24, 3, 31};\n    for (int k : keys) table.insert(k);\n\n    table.report();\n    cout << \"probes used: \" << table.probeCount() << endl;\n    return 0;\n}",
          output: "0: 31\n1: empty\n2: empty\n3: 10\n4: 17\n5: 24\n6: 3\nprobes used: 10"
        }
      ],
      walkthrough: {
        title: "Linear probing, one key at a time",
        code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> slots(7, -1);\n    int keys[] = {10, 17, 24};\n\n    for (int key : keys) {\n        int i = key % 7;\n        while (slots[i] != -1) i = (i + 1) % 7;\n        slots[i] = key;\n        cout << key << \" goes to slot \" << i << endl;\n    }\n    return 0;\n}",
        steps: [
          { line: 6, vars: { "slots.size()": "7" }, note: "Seven slots, all marked empty with -1." },
          { line: 10, vars: { key: "10", i: "3" }, note: "10 % 7 is 3, so the first try is slot 3." },
          { line: 11, vars: { key: "10", i: "3" }, note: "Slot 3 is empty, so the while loop does not run." },
          { line: 12, vars: { key: "10", i: "3" }, note: "10 is stored in slot 3." },
          { line: 10, vars: { key: "17", i: "3" }, note: "17 % 7 is also 3. A collision." },
          { line: 11, vars: { key: "17", i: "4" }, note: "Slot 3 is occupied, so the index moves to 4. Slot 4 is empty and the loop stops." },
          { line: 10, vars: { key: "24", i: "3" }, note: "24 % 7 is 3 again. The run at slots 3 and 4 is now a cluster." },
          { line: 11, vars: { key: "24", i: "5" }, note: "The probe walks 3, then 4, then stops at the empty slot 5." },
          { line: 13, vars: { key: "24", i: "5" }, note: "The program prints `24 goes to slot 5`. Each collision added one probe." }
        ]
      },
      callout: {
        type: "warning",
        title: "Never fill the table completely",
        text: "If every slot is occupied, the probe loop never finds an empty slot and runs forever. Keep at least one slot free, and resize well before the table is full."
      },
      keypoints: [
        "Open addressing keeps entries in the table and probes for a free slot.",
        "Linear probing creates clusters, which slow later operations.",
        "Deletion needs a tombstone, not an empty slot."
      ]
    },
    {
      id: "24.5",
      title: "Load Factor, Resizing, and Complexity",
      body: [
        "The **load factor** is the number of entries divided by the number of buckets: `n / m`. It measures how crowded the table is.",
        "With chaining, an average chain holds `n / m` entries, so a lookup costs about `1 + n / m` comparisons. With open addressing, the cost grows faster as the table fills, and a load factor near 1 makes probing very slow.",
        "The fix is to **resize**: allocate a larger table, then insert every entry again. The new size is usually about twice the old one, and a prime number reduces patterned collisions. This is called **rehashing**, and it costs O(n) once, which averages out to O(1) per insert.",
        "| Load factor | Chaining: average chain | Open addressing: feel |\n| --- | --- | --- |\n| 0.25 | 0.25 | very fast |\n| 0.75 | 0.75 | acceptable |\n| 1.00 | 1.00 | slow, and full |\n| 2.00 | 2.00 | impossible without resizing |",
        "`std::unordered_map` keeps its load factor under a threshold, usually 1.0, and rehashes automatically. You can read the current value with `load_factor()` and ask for a minimum with `reserve(n)`."
      ],
      code: [
        {
          title: "Listing 24.5 — load factor and the longest chain",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    const int buckets = 11;\n    vector<int> chain(buckets, 0);\n\n    for (int key = 0; key < 100; key++) {\n        chain[key % buckets]++;\n    }\n\n    int longest = 0;\n    int empty = 0;\n    for (int c : chain) {\n        if (c > longest) longest = c;\n        if (c == 0) empty++;\n    }\n\n    cout << \"load factor: \" << 100.0 / buckets << endl;\n    cout << \"longest chain: \" << longest << endl;\n    cout << \"empty buckets: \" << empty << endl;\n    return 0;\n}",
          output: "load factor: 9.09091\nlongest chain: 10\nempty buckets: 0"
        }
      ],
      callout: {
        type: "tip",
        title: "Reserve when you know the size",
        text: "If you are about to insert 10 000 entries, call `reserve(10000)` first. That one call avoids several rehashes, and each rehash copies every entry."
      },
      keypoints: [
        "Load factor = entries / buckets.",
        "A high load factor makes collisions likely and lookups slow.",
        "Resizing doubles the table and reinserts every entry: O(n) once, O(1) amortised."
      ]
    },
    {
      id: "24.6",
      title: "unordered_map, unordered_set, and Custom Keys",
      body: [
        "The standard library gives you two hash containers. `unordered_map<Key, Value>` stores key-value pairs. `unordered_set<Key>` stores keys only. Both give average O(1) insert, find and erase, and both keep their entries in an order you must not rely on.",
        "`map` and `set` are the ordered cousins. They cost O(log n) per operation and keep the keys sorted. Choose `unordered_` when you only need lookup, and the ordered version when you need order.",
        "To use your own type as a key, the container needs two things: a way to compare keys for equality, and a hash function. Write `operator==` for the type, then pass a hash functor as the third template argument, or specialise `std::hash`.",
        "The equality and the hash must agree: if `a == b`, then `hash(a)` must equal `hash(b)`. Break that rule and the container will store duplicates or lose entries.",
        "The common applications are counting, grouping, deduplication, caching, and the two-sum trick: store what you have seen, and ask whether the complement is already there."
      ],
      code: [
        {
          title: "Listing 24.6 — unordered_map, a custom key, and two-sum",
          code: "#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nstruct Point {\n    int x;\n    int y;\n    bool operator==(const Point& other) const {\n        return x == other.x && y == other.y;\n    }\n};\n\nstruct PointHash {\n    size_t operator()(const Point& p) const {\n        return hash<int>()(p.x) * 31 + hash<int>()(p.y);\n    }\n};\n\nint main() {\n    unordered_map<string, int> ages;\n    ages[\"Ada\"] = 36;\n    ages[\"Grace\"] = 45;\n    ages[\"Ada\"] = 37;          // the second write replaces the first\n    cout << \"entries: \" << ages.size() << endl;\n    cout << \"Ada is \" << ages[\"Ada\"] << endl;\n\n    unordered_set<Point, PointHash> seen;\n    seen.insert({1, 2});\n    seen.insert({1, 2});\n    seen.insert({3, 4});\n    cout << \"distinct points: \" << seen.size() << endl;\n\n    vector<int> nums = {2, 7, 11, 15};\n    int target = 9;\n    unordered_map<int, int> indexOf;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int need = target - nums[i];\n        if (indexOf.count(need)) {\n            cout << \"pair \" << indexOf[need] << \" \" << i << endl;\n            break;\n        }\n        indexOf[nums[i]] = i;\n    }\n    return 0;\n}",
          output: "entries: 2\nAda is 37\ndistinct points: 2\npair 0 1"
        }
      ],
      callout: {
        type: "warning",
        title: "Do not iterate an unordered container to print a report",
        text: "The order is unspecified and can change between runs. Copy the keys into a `vector`, sort it, then print. A report that changes order between runs is a bug report waiting to happen."
      },
      keypoints: [
        "`unordered_map` and `unordered_set` give average O(1) operations, with no order.",
        "A custom key needs `operator==` and a hash that agrees with it.",
        "Two-sum stores seen values and looks up the complement."
      ]
    }
  ],
  examples: [
    {
      title: "Counting words",
      statement: "Count how often each word appears in a sentence, then print the words in alphabetical order.",
      approach: [
        "Read the words with an `istringstream`, which splits on whitespace.",
        "Count with a map from word to count.",
        "Use `map`, not `unordered_map`, because the report must be sorted."
      ],
      code: "#include <iostream>\n#include <map>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string text = \"the quick the lazy the quick dog\";\n    istringstream in(text);\n    map<string, int> counts;\n    string word;\n\n    while (in >> word) counts[word]++;\n\n    for (const auto& entry : counts) {\n        cout << entry.first << \" \" << entry.second << endl;\n    }\n    return 0;\n}",
      output: "dog 1\nlazy 1\nquick 2\nthe 3",
      discussion: "`counts[word]++` inserts the key with value 0 when it is missing, then adds one. That single line is the whole counting idiom."
    },
    {
      title: "Group anagrams",
      statement: "Group the words that are anagrams of each other. Two words are anagrams when their sorted letters are equal.",
      approach: [
        "Sort the letters of each word to make a key.",
        "Store the words in a map from that key to a list of words.",
        "Sort the groups before printing, so the report is stable."
      ],
      code: "#include <algorithm>\n#include <iostream>\n#include <string>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<string> words = {\"listen\", \"silent\", \"enlist\", \"google\", \"gooegl\", \"cat\"};\n    unordered_map<string, vector<string>> groups;\n\n    for (const string& w : words) {\n        string key = w;\n        sort(key.begin(), key.end());\n        groups[key].push_back(w);\n    }\n\n    vector<vector<string>> out;\n    for (auto& entry : groups) out.push_back(entry.second);\n    sort(out.begin(), out.end());\n\n    for (const auto& group : out) {\n        cout << group.size() << \":\";\n        for (const string& w : group) cout << \" \" << w;\n        cout << endl;\n    }\n    return 0;\n}",
      output: "1: cat\n2: google gooegl\n3: listen silent enlist",
      discussion: "The key is a sorted copy, so `listen`, `silent` and `enlist` all produce `eilnst`. Sorting the groups afterwards is what makes the output repeatable."
    },
    {
      title: "Remove duplicates, keep the first order",
      statement: "Given a list of numbers, print each value once, in the order of its first appearance.",
      approach: [
        "Keep a set of values already seen.",
        "`insert` returns a pair; the second member is false when the value was already there.",
        "Append to the result only when the insert succeeded."
      ],
      code: "#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {4, 7, 4, 9, 7, 2};\n    unordered_set<int> seen;\n    vector<int> unique;\n\n    for (int n : nums) {\n        if (seen.insert(n).second) unique.push_back(n);\n    }\n\n    for (int n : unique) cout << n << \" \";\n    cout << endl;\n    return 0;\n}",
      output: "4 7 9 2",
      discussion: "The set answers \"have I seen this?\" in constant time, and the vector keeps the order. A set alone would lose the order."
    }
  ],
  problems: [
    {
      title: "Count distinct values",
      level: 1,
      prompt: "Print how many different values appear in `{5, 3, 5, 8, 3, 9, 5}`.",
      hint: "Insert every value into an `unordered_set` and read its size.",
      solution: "#include <iostream>\n#include <unordered_set>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {5, 3, 5, 8, 3, 9, 5};\n    unordered_set<int> seen;\n    for (int n : nums) seen.insert(n);\n    cout << \"distinct: \" << seen.size() << endl;\n    return 0;\n}",
      output: "distinct: 4",
      explain: "The set keeps one copy of each value, so its size is the number of distinct values."
    },
    {
      title: "First repeated word",
      level: 2,
      prompt: "Print the first word that appears twice in `the quick brown fox jumps over the lazy dog the end`.",
      hint: "`insert` returns a pair whose second member is false when the key was already present.",
      solution: "#include <iostream>\n#include <sstream>\n#include <string>\n#include <unordered_set>\nusing namespace std;\n\nint main() {\n    string text = \"the quick brown fox jumps over the lazy dog the end\";\n    istringstream in(text);\n    unordered_set<string> seen;\n    string word;\n\n    while (in >> word) {\n        if (!seen.insert(word).second) {\n            cout << \"first repeat: \" << word << endl;\n            break;\n        }\n    }\n    return 0;\n}",
      output: "first repeat: the",
      explain: "The failed insert is the signal: the word was already in the set, so this is the second time it appeared."
    },
    {
      title: "Two-sum",
      level: 2,
      prompt: "In `{2, 7, 11, 15}`, find the two indexes whose values add to 9. Print the smaller index first.",
      hint: "For each value, look up `target - value` in a map of values already seen.",
      solution: "#include <iostream>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {2, 7, 11, 15};\n    int target = 9;\n    unordered_map<int, int> indexOf;\n\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int need = target - nums[i];\n        if (indexOf.count(need)) {\n            cout << indexOf[need] << \" \" << i << endl;\n            break;\n        }\n        indexOf[nums[i]] = i;\n    }\n    return 0;\n}",
      output: "0 1",
      explain: "One pass is enough. When the second value arrives, the first is already in the map, so the pair is found without a nested loop."
    },
    {
      title: "Bucket index by hand",
      level: 1,
      prompt: "Using the character-sum hash and 7 buckets, print the bucket for `Ken`.",
      hint: "Add the character codes, then take the remainder after division by 7.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string key = \"Ken\";\n    int sum = 0;\n    for (char c : key) sum += (unsigned char)c;\n    cout << key << \" -> \" << sum % 7 << endl;\n    return 0;\n}",
      output: "Ken -> 6",
      explain: "75 + 101 + 110 = 286, and 286 % 7 is 6. Grace also hashes to 6, so the two keys collide."
    },
    {
      title: "Longest chain",
      level: 2,
      prompt: "Insert the keys 0 to 19 into a table of 5 buckets with `key % 5`. Print the length of the longest chain.",
      hint: "Count the keys per bucket in a vector of counters.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    const int buckets = 5;\n    vector<int> chain(buckets, 0);\n    for (int key = 0; key < 20; key++) chain[key % buckets]++;\n\n    int longest = 0;\n    for (int c : chain) if (c > longest) longest = c;\n    cout << \"longest chain: \" << longest << endl;\n    return 0;\n}",
      output: "longest chain: 4",
      explain: "Twenty keys spread over five buckets give four keys per bucket, so every chain has length 4."
    },
    {
      title: "A hash for a struct",
      level: 3,
      prompt: "Store `Point` values in an `unordered_set` and print how many distinct points there are for `(1,2)`, `(1,2)`, `(3,4)`, `(1,3)`.",
      hint: "Write `operator==` and a hash functor, then pass the functor as the second template argument.",
      solution: "#include <iostream>\n#include <unordered_set>\nusing namespace std;\n\nstruct Point {\n    int x;\n    int y;\n    bool operator==(const Point& other) const {\n        return x == other.x && y == other.y;\n    }\n};\n\nstruct PointHash {\n    size_t operator()(const Point& p) const {\n        return hash<int>()(p.x) * 31 + hash<int>()(p.y);\n    }\n};\n\nint main() {\n    unordered_set<Point, PointHash> seen;\n    seen.insert({1, 2});\n    seen.insert({1, 2});\n    seen.insert({3, 4});\n    seen.insert({1, 3});\n    cout << \"distinct points: \" << seen.size() << endl;\n    return 0;\n}",
      output: "distinct points: 3",
      explain: "The second `(1,2)` is rejected because the hash matches and `operator==` confirms equality. The other three points are distinct."
    }
  ],
  quiz: [
    {
      q: "What is the average cost of a lookup in a well-sized hash table?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 0,
      explain: "The index is computed, then a short chain is scanned. Both steps are constant on average."
    },
    {
      q: "What is a collision?",
      options: [
        "Two keys that are equal",
        "Two different keys that map to the same bucket",
        "A table that is full",
        "A hash function that returns a negative number"
      ],
      answer: 1,
      explain: "Different keys can share a bucket index. The table must still tell them apart by comparing the keys."
    },
    {
      q: "A table has 20 entries and 10 buckets. What is the load factor?",
      options: ["0.5", "2.0", "10", "20"],
      answer: 1,
      explain: "Load factor is entries divided by buckets: 20 / 10 = 2.0. That table needs to grow."
    },
    {
      q: "Why must you not print the keys of an `unordered_map` in iteration order?",
      options: [
        "The keys are private",
        "The order is unspecified and may change between runs",
        "Iteration is not allowed",
        "The keys are always sorted"
      ],
      answer: 1,
      explain: "The standard does not fix the order. Sort the keys first if the report must be stable."
    },
    {
      q: "Which pair of functions must agree for a custom key type?",
      options: ["`operator<` and `operator>`", "`operator==` and the hash function", "`operator[]` and `size()`", "`begin()` and `end()`"],
      answer: 1,
      explain: "Equal keys must hash equally, or the container can store duplicates or lose entries."
    },
    {
      q: "What is the worst-case cost of a lookup when every key collides?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
      answer: 2,
      explain: "All entries sit in one chain, so the lookup scans them all."
    }
  ]
});

window.CURRICULUM.add({
  id: 25,
  part: 3,
  title: "AVL Trees",
  subtitle: "A search tree that repairs its own shape after every insert, so the height stays logarithmic.",
  objectives: [
    "Explain why an unbalanced binary search tree loses its speed.",
    "Compute the height and the balance factor of a node.",
    "Apply the four rotations: LL, RR, LR, and RL.",
    "Write a recursive insert that rebalances on the way back up.",
    "Compare an AVL tree with a plain BST and a hash table."
  ],
  sections: [
    {
      id: "25.1",
      title: "Why Balance Matters",
      body: [
        "A binary search tree keeps the smaller keys on the left and the larger keys on the right. A search follows one path from the root to a leaf, so its cost is the height of the tree.",
        "The height depends on the order of insertion. Insert 50, 30, 70 and the tree has height 2. Insert 10, 20, 30, 40, 50, 60, 70 in that order and every node has only a right child: the tree is a linked list, and a search costs 7 steps instead of 3.",
        "| Keys inserted in order | Nodes | Height | Search cost |\n| --- | --- | --- | --- |\n| 50, 30, 70 | 3 | 2 | 2 |\n| 1 to 7, ascending | 7 | 7 | 7 |\n| 1 to 7, balanced | 7 | 3 | 3 |",
        "Sorted input is the worst case, and sorted input is exactly what a program often has: timestamps, ids, file names. A plain BST is therefore a risky default.",
        "An **AVL tree** is a binary search tree that keeps the heights of its two subtrees within one of each other at every node. That single rule forces the height to stay near log2(n), so search, insert and delete stay O(log n) in the worst case, not just on average."
      ],
      code: [
        {
          title: "Listing 25.1 — sorted input builds a chain",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key;\n    Node* left;\n    Node* right;\n    Node(int k) : key(k), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int key) {\n    if (root == nullptr) return new Node(key);\n    if (key < root->key) root->left = insert(root->left, key);\n    else if (key > root->key) root->right = insert(root->right, key);\n    return root;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int leftHeight = height(root->left);\n    int rightHeight = height(root->right);\n    return 1 + (leftHeight > rightHeight ? leftHeight : rightHeight);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    for (int k = 1; k <= 7; k++) root = insert(root, k);\n\n    cout << \"nodes: 7\" << endl;\n    cout << \"height: \" << height(root) << endl;\n    cout << \"balanced height: 3\" << endl;\n    destroy(root);\n    return 0;\n}",
          output: "nodes: 7\nheight: 7\nbalanced height: 3"
        }
      ],
      callout: {
        type: "key",
        title: "Height is the cost",
        text: "Every operation in a search tree costs one step per level. Halving the height halves the work, and a balanced tree of a million keys has height about 20."
      },
      keypoints: [
        "A BST search costs the height of the tree.",
        "Sorted input makes a plain BST degenerate into a list.",
        "An AVL tree keeps the height near log2(n) by rule."
      ]
    },
    {
      id: "25.2",
      title: "Height and the Balance Factor",
      body: [
        "The **height** of a node is the number of nodes on the longest path from that node down to a leaf. An empty tree has height 0, a leaf has height 1, and a node with one child has height 2.",
        "The **balance factor** of a node is the height of its left subtree minus the height of its right subtree. A positive value means the left side is taller; a negative value means the right side is taller.",
        "An AVL tree requires every balance factor to be -1, 0, or 1. A factor of 2 or -2 means the node is out of balance, and a rotation must repair it.",
        "Storing the height inside each node makes the check cheap: `height = 1 + max(left->height, right->height)`. Recompute it after any change to the children, from the bottom up.",
        "| Tree | Root balance factor | AVL? |\n| --- | --- | --- |\n| 30 with children 20 and 40 | 0 | yes |\n| 30 with left child 20, which has left child 10 | 2 | no |\n| 30 with right child 40, which has right child 50 | -2 | no |"
      ],
      code: [
        {
          title: "Listing 25.2 — heights and balance factors",
          code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct AVLNode {\n    int key;\n    int height;\n    AVLNode* left;\n    AVLNode* right;\n    AVLNode(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(AVLNode* n) { return n ? n->height : 0; }\nvoid updateHeight(AVLNode* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint balanceFactor(AVLNode* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nint main() {\n    AVLNode* root = new AVLNode(30);\n    root->left = new AVLNode(20);\n    root->right = new AVLNode(40);\n    root->left->left = new AVLNode(10);\n\n    updateHeight(root->left);\n    updateHeight(root);\n\n    cout << \"root height: \" << root->height << endl;\n    cout << \"balance factor: \" << balanceFactor(root) << endl;\n    cout << \"left balance: \" << balanceFactor(root->left) << endl;\n\n    delete root->left->left;\n    delete root->left;\n    delete root->right;\n    delete root;\n    return 0;\n}",
          output: "root height: 3\nbalance factor: 1\nleft balance: 1"
        }
      ],
      callout: {
        type: "warning",
        title: "Update heights from the leaves up",
        text: "A parent's height depends on its children. If you update the root before the child, the root uses a stale height and the balance factor is wrong."
      },
      keypoints: [
        "Height counts nodes on the longest path down; an empty tree has height 0.",
        "Balance factor = left height - right height.",
        "AVL allows only -1, 0, and 1."
      ]
    },
    {
      id: "25.3",
      title: "The Four Rotations",
      body: [
        "A **rotation** changes the shape of a small subtree without changing the order of the keys. An inorder traversal before and after a rotation is identical, so the tree is still a search tree.",
        "There are four cases, named after the path from the unbalanced node to the new key.",
        "| Case | Shape | Fix |\n| --- | --- | --- |\n| LL | left child, left grandchild | one right rotation |\n| RR | right child, right grandchild | one left rotation |\n| LR | left child, right grandchild | left rotation on the child, then right rotation on the node |\n| RL | right child, left grandchild | right rotation on the child, then left rotation on the node |",
        "A **right rotation** at y makes the left child x the new root of the subtree. x keeps its left subtree, y becomes x's right child, and x's old right subtree becomes y's left subtree. A **left rotation** is the mirror image.",
        "Each rotation touches three pointers and two heights, so it costs O(1). An insert needs at most one single or double rotation, which is why AVL insert stays O(log n)."
      ],
      code: [
        {
          title: "Listing 25.3 — one right rotation and one left rotation",
          code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nvoid preorder(Node* n, bool& first) {\n    if (!n) return;\n    if (!first) cout << \" \";\n    cout << n->key;\n    first = false;\n    preorder(n->left, first);\n    preorder(n->right, first);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = new Node(30);\n    root->left = new Node(20);\n    root->left->left = new Node(10);\n    upd(root->left);\n    upd(root);\n\n    bool first = true;\n    cout << \"before: \";\n    preorder(root, first);\n    cout << endl;\n\n    root = rotateRight(root);\n    first = true;\n    cout << \"after:  \";\n    preorder(root, first);\n    cout << endl;\n    destroy(root);\n\n    Node* r2 = new Node(10);\n    r2->right = new Node(20);\n    r2->right->right = new Node(30);\n    upd(r2->right);\n    upd(r2);\n    r2 = rotateLeft(r2);\n    first = true;\n    cout << \"left rotation: \";\n    preorder(r2, first);\n    cout << endl;\n    destroy(r2);\n    return 0;\n}",
          output: "before: 30 20 10\nafter:  20 10 30\nleft rotation: 20 10 30"
        }
      ],
      walkthrough: {
        title: "A right rotation, pointer by pointer",
        code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = new Node(30);\n    root->left = new Node(20);\n    root->left->left = new Node(10);\n    upd(root->left);\n    upd(root);\n    root = rotateRight(root);\n    cout << root->key << \" \" << root->left->key << \" \" << root->right->key << endl;\n    destroy(root);\n    return 0;\n}",
        steps: [
          { line: 32, vars: { "root.key": "30", "root.height": "1" }, note: "The root is 30. A new node starts with height 1." },
          { line: 33, vars: { "root.key": "30", "root.left.key": "20" }, note: "20 becomes the left child." },
          { line: 34, vars: { "root.left.left.key": "10" }, note: "10 becomes the left child of 20. The path is left-left, the LL case." },
          { line: 35, vars: { "root.left.height": "2" }, note: "The height of node 20 is 1 + max(1, 0) = 2." },
          { line: 36, vars: { "root.height": "3", "balance": "2" }, note: "The root height is 3. Its left subtree has height 2 and its right subtree is empty, so the balance factor is 2. The node is out of balance." },
          { line: 37, vars: { "root.key": "20", "root.left.key": "10", "root.right.key": "30" }, note: "rotateRight returns 20 as the new root. 20 keeps 10 on the left, and 30 becomes its right child. The inorder order 10, 20, 30 is unchanged." },
          { line: 38, vars: { "root.key": "20" }, note: "The program prints `20 10 30`." }
        ]
      },
      callout: {
        type: "note",
        title: "A rotation is a pointer change, not a copy",
        text: "No node is created and no key moves. Three pointers change, and the two heights are recomputed. That is why a rotation is O(1)."
      },
      keypoints: [
        "LL needs one right rotation; RR needs one left rotation.",
        "LR and RL need two rotations: fix the child first, then the node.",
        "A rotation keeps the inorder order of the keys."
      ]
    },
    {
      id: "25.4",
      title: "Inserting with Rebalancing",
      body: [
        "The insert is the ordinary BST insert, with one addition: after the recursive call returns, the node updates its height, checks its balance factor, and rotates if needed.",
        "The recursion is what makes this work. The call goes down to the insertion point, then unwinds back up the path. Each node on that path gets its height refreshed and its balance checked, so the first unbalanced node is repaired on the way out.",
        "The four cases map directly onto the balance factor and the child's balance factor. A factor above 1 means the left side is too tall; if the left child leans right, the case is LR and the child needs a left rotation first.",
        "```cpp\nif (balance > 1 && key < node->left->key)      // LL\n    return rotateRight(node);\nif (balance < -1 && key > node->right->key)    // RR\n    return rotateLeft(node);\nif (balance > 1 && key > node->left->key) {    // LR\n    node->left = rotateLeft(node->left);\n    return rotateRight(node);\n}\nif (balance < -1 && key < node->right->key) {  // RL\n    node->right = rotateRight(node->right);\n    return rotateLeft(node);\n}\n```",
        "A duplicate key is ignored, because a search tree holds each key once. If duplicates matter, store a count in the node."
      ],
      code: [
        {
          title: "Listing 25.4 — a complete AVL insert",
          code: "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nvoid inorder(Node* n, vector<int>& out) {\n    if (!n) return;\n    inorder(n->left, out);\n    out.push_back(n->key);\n    inorder(n->right, out);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {10, 20, 30, 40, 50, 25};\n    for (int k : keys) root = insert(root, k);\n\n    vector<int> out;\n    inorder(root, out);\n    cout << \"inorder:\";\n    for (int k : out) cout << \" \" << k;\n    cout << endl;\n    cout << \"height: \" << h(root) << endl;\n    cout << \"root: \" << root->key << endl;\n    destroy(root);\n    return 0;\n}",
          output: "inorder: 10 20 25 30 40 50\nheight: 3\nroot: 30"
        }
      ],
      walkthrough: {
        title: "The LR case: two rotations",
        code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = new Node(30);\n    root->left = new Node(10);\n    root->left->right = new Node(20);\n    upd(root->left);\n    upd(root);\n\n    root->left = rotateLeft(root->left);\n    root = rotateRight(root);\n    cout << root->key << \" \" << root->left->key << \" \" << root->right->key << endl;\n    destroy(root);\n    return 0;\n}",
        steps: [
          { line: 42, vars: { "root.key": "30" }, note: "The root is 30." },
          { line: 43, vars: { "root.left.key": "10" }, note: "10 is the left child." },
          { line: 44, vars: { "root.left.right.key": "20" }, note: "20 is the right child of 10. The path is left-right, the LR case." },
          { line: 45, vars: { "root.left.height": "2" }, note: "Node 10 has height 2." },
          { line: 46, vars: { "root.height": "3", "balance": "2" }, note: "The root has left height 2 and right height 0, so its balance factor is 2." },
          { line: 48, vars: { "root.left.key": "20", "root.left.left.key": "10" }, note: "First rotation: rotateLeft on the left child turns 10-20 into 20 with left child 10. The path is now left-left." },
          { line: 49, vars: { "root.key": "20", "root.left.key": "10", "root.right.key": "30" }, note: "Second rotation: rotateRight on the root makes 20 the new root, with 10 on the left and 30 on the right." },
          { line: 50, vars: { "root.key": "20" }, note: "The program prints `20 10 30`. The inorder order is still 10, 20, 30." }
        ]
      },
      callout: {
        type: "warning",
        title: "Rotate the child before the node",
        text: "In the LR case, rotating the node first leaves the tree unbalanced in the other direction. The child rotation turns LR into LL, and then one right rotation finishes the job."
      },
      keypoints: [
        "Insert, then rebalance on the way back up the recursion.",
        "The balance factor and the child's factor choose the case.",
        "At most one single or double rotation is needed per insert."
      ]
    },
    {
      id: "25.5",
      title: "Deletion, and Checking the Result",
      body: [
        "Deletion starts like BST deletion. A leaf is removed. A node with one child is replaced by that child. A node with two children is replaced by its inorder successor, the smallest key in its right subtree.",
        "The difference is that the path back up must be rebalanced, exactly as in insert. Removing a node can unbalance several ancestors, so deletion may need O(log n) rotations, not one.",
        "Two checks prove that an AVL tree is still correct. First, an inorder traversal must be sorted, which proves the search-tree property survived the rotations. Second, every balance factor must be in -1 to 1, which proves the tree is still an AVL tree.",
        "The height check is the payoff. Insert 15 keys in ascending order into a plain BST and the height is 15. Insert the same keys into an AVL tree and the height is 4, which is ceil(log2(16)).",
        "| Keys | Plain BST height (sorted input) | AVL height |\n| --- | --- | --- |\n| 7 | 7 | 3 |\n| 15 | 15 | 4 |\n| 1 023 | 1 023 | 10 |"
      ],
      code: [
        {
          title: "Listing 25.5 — 15 sorted keys, height 4",
          code: "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nvoid inorder(Node* n, vector<int>& out) {\n    if (!n) return;\n    inorder(n->left, out);\n    out.push_back(n->key);\n    inorder(n->right, out);\n}\n\nbool isBalanced(Node* n) {\n    if (!n) return true;\n    if (bf(n) < -1 || bf(n) > 1) return false;\n    return isBalanced(n->left) && isBalanced(n->right);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    for (int k = 1; k <= 15; k++) root = insert(root, k);\n\n    vector<int> out;\n    inorder(root, out);\n    bool sorted = true;\n    for (int i = 1; i < (int)out.size(); i++) {\n        if (out[i - 1] >= out[i]) sorted = false;\n    }\n\n    cout << \"nodes: \" << out.size() << endl;\n    cout << \"height: \" << h(root) << endl;\n    cout << \"sorted: \" << (sorted ? \"yes\" : \"no\") << endl;\n    cout << \"balanced: \" << (isBalanced(root) ? \"yes\" : \"no\") << endl;\n    destroy(root);\n    return 0;\n}",
          output: "nodes: 15\nheight: 4\nsorted: yes\nbalanced: yes"
        }
      ],
      callout: {
        type: "tip",
        title: "Test the tree, not the picture",
        text: "A sorted inorder traversal plus a balance check catches almost every rotation bug. Add both to any tree exercise before you trust the drawing."
      },
      keypoints: [
        "Deletion rebalances every ancestor on the way back up.",
        "A sorted inorder traversal proves the search-tree property.",
        "A balance check on every node proves the AVL property."
      ]
    },
    {
      id: "25.6",
      title: "AVL Trees, Plain BSTs, and Hash Tables",
      body: [
        "The three structures answer different questions. A hash table answers \"what is the value for this key?\" fastest, but it cannot answer \"what is the smallest key?\" or \"which keys lie between 10 and 20?\".",
        "A plain BST answers ordered questions, but its speed depends on the insertion order. An AVL tree answers the same ordered questions with a guaranteed O(log n) height.",
        "| Operation | Hash table | Plain BST | AVL tree |\n| --- | --- | --- | --- |\n| Search | O(1) average | O(log n) average, O(n) worst | O(log n) |\n| Insert | O(1) average | O(log n) average, O(n) worst | O(log n) |\n| Delete | O(1) average | O(log n) average, O(n) worst | O(log n) |\n| Smallest key | O(n) | O(log n) | O(log n) |\n| Keys in a range | O(n) | O(log n + k) | O(log n + k) |\n| Keys in order | not supported | inorder walk | inorder walk |",
        "Choose a hash table for lookup by key with no order. Choose an AVL tree when the order matters and the data changes. Choose a plain BST only for teaching, or when the input is known to be random.",
        "The standard library gives you `std::map` and `std::set`, which are usually red-black trees: balanced, with the same O(log n) guarantees and a slightly cheaper insert than AVL. The ideas in this chapter are exactly what those containers do inside."
      ],
      code: [
        {
          title: "Listing 25.6 — the same keys, two shapes",
          code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* avlInsert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = avlInsert(n->left, key);\n    else if (key > n->key) n->right = avlInsert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nNode* bstInsert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = bstInsert(n->left, key);\n    else n->right = bstInsert(n->right, key);\n    return n;\n}\n\nint treeHeight(Node* n) {\n    if (!n) return 0;\n    int leftHeight = treeHeight(n->left);\n    int rightHeight = treeHeight(n->right);\n    return 1 + (leftHeight > rightHeight ? leftHeight : rightHeight);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* avl = nullptr;\n    Node* bst = nullptr;\n    for (int k = 1; k <= 7; k++) {\n        avl = avlInsert(avl, k);\n        bst = bstInsert(bst, k);\n    }\n\n    cout << \"plain BST height: \" << treeHeight(bst) << endl;\n    cout << \"AVL height: \" << h(avl) << endl;\n    cout << \"AVL root: \" << avl->key << endl;\n\n    destroy(avl);\n    destroy(bst);\n    return 0;\n}",
          output: "plain BST height: 7\nAVL height: 3\nAVL root: 4"
        }
      ],
      callout: {
        type: "note",
        title: "The standard containers already do this",
        text: "`std::map` and `std::set` are balanced search trees. Use them in real code; write an AVL tree to understand what the guarantee costs."
      },
      keypoints: [
        "Hash tables win on lookup, trees win on order.",
        "AVL guarantees O(log n) height; a plain BST does not.",
        "`std::map` and `std::set` are balanced trees in the standard library."
      ]
    }
  ],
  examples: [
    {
      title: "Build an AVL tree from sorted keys",
      statement: "Insert 1 to 15 in ascending order into an AVL tree. Print the height and check that the inorder walk is sorted.",
      approach: [
        "Use the recursive insert with rebalancing.",
        "Collect the keys with an inorder walk.",
        "Compare the height with the plain-BST height of 15."
      ],
      code: "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nvoid inorder(Node* n, vector<int>& out) {\n    if (!n) return;\n    inorder(n->left, out);\n    out.push_back(n->key);\n    inorder(n->right, out);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    for (int k = 1; k <= 15; k++) root = insert(root, k);\n\n    vector<int> out;\n    inorder(root, out);\n    cout << \"height: \" << h(root) << endl;\n    cout << \"first: \" << out.front() << \" last: \" << out.back() << endl;\n    cout << \"count: \" << out.size() << endl;\n    destroy(root);\n    return 0;\n}",
      output: "height: 4\nfirst: 1 last: 15\ncount: 15",
      discussion: "A chain of 15 nodes would have height 15. The AVL rule cut it to 4, which is ceil(log2(16))."
    },
    {
      title: "Count the rotations",
      statement: "Insert 1 to 10 in ascending order and count how many rotations the AVL insert performs.",
      approach: [
        "Add a counter that every rotation increments.",
        "Pass it by reference so the recursive calls share one count.",
        "Print the count with the final height."
      ],
      code: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y, int& rotations) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    rotations++;\n    return x;\n}\n\nNode* rotateLeft(Node* x, int& rotations) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    rotations++;\n    return y;\n}\n\nNode* rebalance(Node* n, int& rotations) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left, rotations);\n        return rotateRight(n, rotations);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right, rotations);\n        return rotateLeft(n, rotations);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key, int& rotations) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key, rotations);\n    else if (key > n->key) n->right = insert(n->right, key, rotations);\n    else return n;\n    return rebalance(n, rotations);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int rotations = 0;\n    for (int k = 1; k <= 10; k++) root = insert(root, k, rotations);\n\n    cout << \"rotations: \" << rotations << endl;\n    cout << \"height: \" << h(root) << endl;\n    destroy(root);\n    return 0;\n}",
      output: "rotations: 6\nheight: 4",
      discussion: "Ascending input is the worst case for a plain BST and a regular exercise for the AVL tree. Six rotations kept the height at 4 for 10 keys."
    },
    {
      title: "The k-th smallest key",
      statement: "Print the 5th smallest key of the tree built from 50, 30, 70, 20, 40, 60, 80.",
      approach: [
        "An inorder walk visits the keys in ascending order.",
        "Store the walk in a vector and index it.",
        "Check the index before you use it."
      ],
      code: "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nvoid inorder(Node* n, vector<int>& out) {\n    if (!n) return;\n    inorder(n->left, out);\n    out.push_back(n->key);\n    inorder(n->right, out);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insert(root, k);\n\n    vector<int> out;\n    inorder(root, out);\n\n    int k = 5;\n    if (k >= 1 && k <= (int)out.size()) {\n        cout << \"k-th smallest: \" << out[k - 1] << endl;\n    } else {\n        cout << \"k is out of range\" << endl;\n    }\n    destroy(root);\n    return 0;\n}",
      output: "k-th smallest: 60",
      discussion: "The inorder walk is 20, 30, 40, 50, 60, 70, 80, so the fifth key is 60. A real implementation would count nodes in each subtree and skip whole subtrees instead of building the vector."
    }
  ],
  problems: [
    {
      title: "Two heights",
      level: 1,
      prompt: "Insert 1 to 7 in ascending order into a plain BST and into an AVL tree. Print both heights.",
      hint: "A plain BST insert has no rebalancing. The AVL insert calls `rebalance` on the way back up.",
      solution: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* avlInsert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = avlInsert(n->left, key);\n    else if (key > n->key) n->right = avlInsert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nNode* bstInsert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = bstInsert(n->left, key);\n    else n->right = bstInsert(n->right, key);\n    return n;\n}\n\nint treeHeight(Node* n) {\n    if (!n) return 0;\n    int leftHeight = treeHeight(n->left);\n    int rightHeight = treeHeight(n->right);\n    return 1 + (leftHeight > rightHeight ? leftHeight : rightHeight);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* avl = nullptr;\n    Node* bst = nullptr;\n    for (int k = 1; k <= 7; k++) {\n        avl = avlInsert(avl, k);\n        bst = bstInsert(bst, k);\n    }\n    cout << \"bst height: \" << treeHeight(bst) << endl;\n    cout << \"avl height: \" << h(avl) << endl;\n    destroy(avl);\n    destroy(bst);\n    return 0;\n}",
      output: "bst height: 7\navl height: 3",
      explain: "The plain BST is a chain, so its height equals the number of nodes. The AVL tree kept the height at 3."
    },
    {
      title: "Count nodes and leaves",
      level: 2,
      prompt: "For the AVL tree built from 50, 30, 70, 20, 40, 60, 80, print the number of nodes and the number of leaves.",
      hint: "A leaf has no left child and no right child. Recurse on both children and add.",
      solution: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nint countNodes(Node* n) {\n    if (!n) return 0;\n    return 1 + countNodes(n->left) + countNodes(n->right);\n}\n\nint countLeaves(Node* n) {\n    if (!n) return 0;\n    if (!n->left && !n->right) return 1;\n    return countLeaves(n->left) + countLeaves(n->right);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insert(root, k);\n\n    cout << \"nodes: \" << countNodes(root) << endl;\n    cout << \"leaves: \" << countLeaves(root) << endl;\n    destroy(root);\n    return 0;\n}",
      output: "nodes: 7\nleaves: 4",
      explain: "The four leaves are 20, 40, 60 and 80. The other three nodes each have two children."
    },
    {
      title: "Check every balance factor",
      level: 2,
      prompt: "Write `isBalanced` and test it on the AVL tree built from 1 to 15. Print `yes` or `no`.",
      hint: "A node is balanced when its factor is between -1 and 1, and both subtrees are balanced.",
      solution: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nbool isBalanced(Node* n) {\n    if (!n) return true;\n    if (bf(n) < -1 || bf(n) > 1) return false;\n    return isBalanced(n->left) && isBalanced(n->right);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    for (int k = 1; k <= 15; k++) root = insert(root, k);\n    cout << (isBalanced(root) ? \"yes\" : \"no\") << endl;\n    destroy(root);\n    return 0;\n}",
      output: "yes",
      explain: "Every insert rebalanced the path it touched, so no node was left with a factor of 2 or -2."
    },
    {
      title: "k-th smallest",
      level: 2,
      prompt: "Print the 3rd smallest key of the tree built from 50, 30, 70, 20, 40, 60, 80.",
      hint: "An inorder walk gives the keys in order. Index the vector with k - 1.",
      solution: "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nvoid inorder(Node* n, vector<int>& out) {\n    if (!n) return;\n    inorder(n->left, out);\n    out.push_back(n->key);\n    inorder(n->right, out);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insert(root, k);\n\n    vector<int> out;\n    inorder(root, out);\n    cout << \"3rd smallest: \" << out[2] << endl;\n    destroy(root);\n    return 0;\n}",
      output: "3rd smallest: 40",
      explain: "The inorder walk is 20, 30, 40, 50, 60, 70, 80, so the third key is 40."
    },
    {
      title: "Range sum",
      level: 3,
      prompt: "Print the sum of all keys between 25 and 65 inclusive in the tree built from 50, 30, 70, 20, 40, 60, 80.",
      hint: "Walk the tree and add a key only when it lies inside the range. Prune the side that cannot contain a key in range.",
      solution: "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nint rangeSum(Node* n, int low, int high) {\n    if (!n) return 0;\n    if (n->key < low) return rangeSum(n->right, low, high);\n    if (n->key > high) return rangeSum(n->left, low, high);\n    return n->key + rangeSum(n->left, low, high) + rangeSum(n->right, low, high);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insert(root, k);\n\n    cout << \"range sum: \" << rangeSum(root, 25, 65) << endl;\n    destroy(root);\n    return 0;\n}",
      output: "range sum: 180",
      explain: "The keys in range are 30, 40, 50 and 60, and their sum is 180. The pruning keeps the cost near O(log n + k)."
    },
    {
      title: "Validate a search tree",
      level: 3,
      prompt: "Write `isBst(node, low, high)` that checks the ordering property with bounds, and test it on the tree built from 50, 30, 70, 20, 40, 60, 80.",
      hint: "Pass the allowed range down. A left child must be below its parent and above the lower bound.",
      solution: "#include <algorithm>\n#include <iostream>\n#include <climits>\nusing namespace std;\n\nstruct Node {\n    int key, height;\n    Node *left, *right;\n    Node(int k) : key(k), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(Node* n) { return n ? n->height : 0; }\nvoid upd(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\nint bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }\n\nNode* rotateRight(Node* y) {\n    Node* x = y->left;\n    Node* t2 = x->right;\n    x->right = y;\n    y->left = t2;\n    upd(y);\n    upd(x);\n    return x;\n}\n\nNode* rotateLeft(Node* x) {\n    Node* y = x->right;\n    Node* t2 = y->left;\n    y->left = x;\n    x->right = t2;\n    upd(x);\n    upd(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    upd(n);\n    int b = bf(n);\n    if (b > 1) {\n        if (bf(n->left) < 0) n->left = rotateLeft(n->left);\n        return rotateRight(n);\n    }\n    if (b < -1) {\n        if (bf(n->right) > 0) n->right = rotateRight(n->right);\n        return rotateLeft(n);\n    }\n    return n;\n}\n\nNode* insert(Node* n, int key) {\n    if (!n) return new Node(key);\n    if (key < n->key) n->left = insert(n->left, key);\n    else if (key > n->key) n->right = insert(n->right, key);\n    else return n;\n    return rebalance(n);\n}\n\nbool isBst(Node* n, long long low, long long high) {\n    if (!n) return true;\n    if (n->key <= low || n->key >= high) return false;\n    return isBst(n->left, low, n->key) && isBst(n->right, n->key, high);\n}\n\nvoid destroy(Node* n) {\n    if (!n) return;\n    destroy(n->left);\n    destroy(n->right);\n    delete n;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insert(root, k);\n\n    cout << \"is bst: \" << (isBst(root, LLONG_MIN, LLONG_MAX) ? \"yes\" : \"no\") << endl;\n    destroy(root);\n    return 0;\n}",
      output: "is bst: yes",
      explain: "Checking only parent and child is not enough: a deep key can be on the wrong side of an ancestor. The bounds carry that information down the recursion."
    }
  ],
  quiz: [
    {
      q: "What is the balance factor of a node?",
      options: [
        "The number of nodes below it",
        "Left subtree height minus right subtree height",
        "The number of children",
        "The height of the tree"
      ],
      answer: 1,
      explain: "An AVL node must keep this value in -1, 0, or 1."
    },
    {
      q: "Which case needs a left rotation on the child, then a right rotation on the node?",
      options: ["LL", "RR", "LR", "RL"],
      answer: 2,
      explain: "In the LR case the left child leans right. Fix the child first, then rotate the node."
    },
    {
      q: "Why does a rotation keep the tree a valid search tree?",
      options: [
        "It copies the keys",
        "It keeps the inorder order of the keys",
        "It sorts the keys",
        "It deletes the unbalanced node"
      ],
      answer: 1,
      explain: "A rotation changes pointers only. The inorder sequence is unchanged, so the ordering property survives."
    },
    {
      q: "What is the height of an AVL tree with 1 023 keys?",
      options: ["About 10", "About 32", "About 512", "About 1 023"],
      answer: 0,
      explain: "log2(1024) is 10, and the AVL height stays within a small constant of that."
    },
    {
      q: "How many rotations can one AVL insert need?",
      options: ["At most one single or double rotation", "One per level", "Exactly two", "None"],
      answer: 0,
      explain: "The first unbalanced node on the way up is repaired, and that repair restores the whole path."
    },
    {
      q: "Which structure answers \"list the keys from 10 to 20\" fastest?",
      options: ["Hash table", "AVL tree", "Unsorted array", "Stack"],
      answer: 1,
      explain: "A balanced search tree keeps the keys ordered, so a range query costs O(log n + k). A hash table has no order."
    }
  ]
});
