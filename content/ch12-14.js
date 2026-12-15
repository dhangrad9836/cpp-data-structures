/* Chapters 12-14 — Templates, vectors and stacks; file I/O; operator overloading. */

window.CURRICULUM.add({
  id: 12,
  part: 2,
  title: "Templates, Vectors, and Stacks",
  subtitle: "Write one function for many types, let a vector grow, and build a stack on top of it.",
  objectives: [
    "Write function and class templates and say when the compiler creates a concrete version.",
    "Use `std::vector` for a sequence whose size is not known in advance.",
    "Explain why `push_back` costs O(1) on average and O(n) at the moment of a reallocation.",
    "Implement a stack and apply it to bracket checking, reversal, and undo."
  ],
  sections: [
    {
      id: "12.1",
      title: "Function Templates",
      body: [
        "A function that finds the larger of two values does the same work for `int`, `double`, and `string`. Writing three copies is a waste, and the copies drift apart. A **function template** writes the function once with a placeholder type.",
        "`template <typename T>` introduces the placeholder. When you call `larger(3, 9)`, the compiler reads the argument types, sets `T` to `int`, and produces a real function. That process is called **instantiation**, and it happens at compile time.",
        "This is the important difference from a language that checks types at run time. There is no lookup, no boxed value, and no overhead: after instantiation the call is an ordinary function call on ordinary types.",
        "Deduction needs a consistent answer. `larger(3, 2.5)` fails to compile, because `T` cannot be both `int` and `double`. Call it with two values of the same type, or say the type out loud: `larger<double>(3, 2.5)`."
      ],
      code: [
        {
          title: "Listing 12.1 — one function, three types",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\ntemplate <typename T>\nT larger(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << larger(3, 9) << endl;\n    cout << larger(2.5, 2.25) << endl;\n    cout << larger(string(\"pear\"), string(\"apple\")) << endl;\n    return 0;\n}",
          output: "9\n2.5\npear"
        }
      ],
      callout: {
        type: "note",
        title: "Templates are not macros",
        text: "A macro copies text. A template produces a typed function that the compiler checks. A wrong type inside a template gives an error at the instantiation, with the line inside the template visible in the message."
      },
      walkthrough: {
        title: "Deducing T from the arguments",
        code: "#include <iostream>\nusing namespace std;\n\ntemplate <typename T>\nT larger(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    int x = 4;\n    int y = 7;\n    int m = larger(x, y);\n    cout << m << endl;\n    return 0;\n}",
        steps: [
          { line: 10, vars: { x: "4" }, note: "`x` is an `int` with value 4." },
          { line: 11, vars: { x: "4", y: "7" }, note: "`y` is an `int` with value 7." },
          { line: 12, vars: { x: "4", y: "7", T: "int", a: "4", b: "7" }, note: "Both arguments are `int`, so the compiler instantiates `larger<int>` and copies the values into `a` and `b`." },
          { line: 12, vars: { x: "4", y: "7", m: "7" }, note: "7 > 4 is true, so the function returns 7, which `m` receives." },
          { line: 13, vars: { m: "7" }, note: "The program prints 7." }
        ]
      },
      keypoints: [
        "`template <typename T>` declares a placeholder type.",
        "The compiler creates one concrete function for each type you use.",
        "Both arguments must deduce the same `T`, or the call must name the type."
      ]
    },
    {
      id: "12.2",
      title: "Class Templates",
      body: [
        "A **class template** puts a placeholder inside a class. `class Box` below holds one value of type `T`; `Box<int>` holds an `int` and `Box<string>` holds a `string`.",
        "Each instantiation is a separate type with its own member functions. `Box<int>` and `Box<string>` are as different as `int` and `double`, and the compiler keeps them apart.",
        "A template lives in a header in real projects, because the compiler must see the whole definition wherever it is used. The examples in this book keep everything in one file, which has the same effect.",
        "The standard library is built the same way: `vector<int>`, `stack<char>`, and `map<string, int>` are all instantiations of class templates."
      ],
      code: [
        {
          title: "Listing 12.2 — a box for any type",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\ntemplate <typename T>\nclass Box {\nprivate:\n    T value;\npublic:\n    Box(T v) : value(v) {}\n    T get() const { return value; }\n    void set(T v) { value = v; }\n};\n\nint main() {\n    Box<int> count(3);\n    Box<string> label(\"books\");\n    cout << count.get() << \" \" << label.get() << endl;\n    count.set(4);\n    cout << count.get() << endl;\n    return 0;\n}",
          output: "3 books\n4"
        }
      ],
      callout: {
        type: "tip",
        title: "Start with a concrete class",
        text: "Write `Box` for `int` first, get it right, then turn `int` into `T`. A template that was never concrete is hard to reason about."
      }
    },
    {
      id: "12.3",
      title: "Vectors: Arrays That Grow",
      body: [
        "A C array has a size fixed at compile time. A program that reads an unknown number of scores cannot use one. `std::vector<T>` is a sequence with a size that changes while the program runs.",
        "A vector keeps its items in a contiguous block of memory, exactly like an array, so indexing is fast. When it needs more room, it asks the allocator for a bigger block and copies the items across.",
        "| Operation | Meaning | Cost |\n| --- | --- | --- |\n| `v.push_back(x)` | add at the end | O(1) amortised |\n| `v.pop_back()` | remove the last item | O(1) |\n| `v[i]` | read or write an item | O(1), no bounds check |\n| `v.at(i)` | same, with a bounds check | O(1), throws `out_of_range` |\n| `v.insert(pos, x)` | insert in the middle | O(n) |\n| `v.erase(pos)` | erase in the middle | O(n) |",
        "`[]` does not check the index. Reading `v[99]` of a three-item vector is undefined behaviour: it may print garbage or crash. Use `at()` when the index comes from input or a calculation you do not trust.",
        "A range-based `for` reads the items without an index: `for (int s : scores)`. Use `for (int& s : scores)` when the loop must change them."
      ],
      code: [
        {
          title: "Listing 12.3 — build, change, and traverse a vector",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> scores;\n    scores.push_back(72);\n    scores.push_back(88);\n    scores.push_back(95);\n    scores[1] = 90;\n\n    int total = 0;\n    for (int s : scores) total += s;\n    cout << \"Count: \" << scores.size() << endl;\n    cout << \"First: \" << scores.front() << \", last: \" << scores.back() << endl;\n    cout << \"Total: \" << total << endl;\n    cout << \"At 1: \" << scores.at(1) << endl;\n    return 0;\n}",
          output: "Count: 3\nFirst: 72, last: 95\nTotal: 257\nAt 1: 90"
        }
      ],
      callout: {
        type: "warning",
        title: "A reference into a vector can die",
        text: "`int& first = v[0];` stays valid only until the vector reallocates. After a `push_back` that grows the buffer, `first` points at freed memory. Take a fresh `v[0]` or store the index."
      },
      walkthrough: {
        title: "Size and indexes as the vector grows",
        code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    v.push_back(3);\n    v.push_back(6);\n    v.push_back(9);\n    v[0] = 4;\n    cout << v.size() << \" \" << v[0] << \" \" << v[2] << endl;\n    return 0;\n}",
        steps: [
          { line: 6, vars: { v: "{}", "v.size()": "0" }, note: "The vector starts empty: no items, no index 0." },
          { line: 7, vars: { v: "{3}", "v.size()": "1" }, note: "3 is added at index 0." },
          { line: 8, vars: { v: "{3, 6}", "v.size()": "2" }, note: "6 is added at index 1." },
          { line: 9, vars: { v: "{3, 6, 9}", "v.size()": "3" }, note: "9 is added at index 2." },
          { line: 10, vars: { v: "{4, 6, 9}", "v.size()": "3" }, note: "Index 0 is overwritten; the size does not change." },
          { line: 11, vars: { v: "{4, 6, 9}" }, note: "The program prints `3 4 9`." }
        ]
      },
      keypoints: [
        "`push_back` adds at the end; `size()` counts the items.",
        "`[]` is unchecked, `at()` is checked and throws.",
        "A range-based `for` visits every item in order."
      ]
    },
    {
      id: "12.4",
      title: "Cost, Capacity, and Amortised Time",
      body: [
        "Copying on every `push_back` would make filling a vector cost O(n²). Real implementations avoid that: they double the capacity when the buffer is full.",
        "A vector has two numbers. `size()` is how many items it holds. `capacity()` is how many it could hold before the next reallocation. After the first few pushes the capacity is 1, 2, 4, 8, 16, and so on.",
        "Consider n pushes. The copies happen at sizes 1, 2, 4, 8, ... and the total is fewer than 2n. Spread over n pushes, the cost is O(1) each. That is what **amortised O(1)** means: one push may be expensive, but a long run of pushes averages out.",
        "`reserve(n)` asks for the room in advance. Use it when you know the final size, such as reading a count and then that many values. Do not confuse it with `resize`, which changes the number of items and fills the new ones with default values."
      ],
      code: [
        {
          title: "Listing 12.4 — reserve, resize, and the items",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    v.reserve(8);\n    for (int i = 1; i <= 8; i++) v.push_back(i);\n    cout << \"size: \" << v.size() << endl;\n\n    v.resize(5);\n    cout << \"after resize: \" << v.size() << \", last \" << v.back() << endl;\n\n    v.resize(7);\n    cout << \"after growing: \" << v.size() << \", item 5 is \" << v[5] << endl;\n    return 0;\n}",
          output: "size: 8\nafter resize: 5, last 5\nafter growing: 7, item 5 is 0"
        }
      ],
      callout: {
        type: "key",
        title: "Shrinking keeps the memory",
        text: "`resize` changes the number of items but not the capacity. To give memory back, use `shrink_to_fit()`, and do not expect it to be instant."
      },
      keypoints: [
        "`size` counts items; `capacity` counts the room reserved.",
        "Doubling makes a long run of `push_back` calls cost O(1) each on average.",
        "`reserve` plans the room; `resize` changes the number of items."
      ]
    },
    {
      id: "12.5",
      title: "A Stack Class Template",
      body: [
        "A **stack** is a collection with one rule: last in, first out (**LIFO**). You add at the top with `push`, remove from the top with `pop`, and look at the top with `top`.",
        "All four operations are O(1) when the stack is built on a vector. The vector already knows how to add and remove at the end, so the class is a thin wrapper that hides the other operations.",
        "The standard library has the same idea in `<stack>`: `std::stack<int>` is a container adapter with `push`, `pop`, `top`, `empty`, and `size`. It is built on `deque` by default.",
        "`pop()` returns nothing in the standard library. You read `top()` first, then call `pop()`. Calling `top()` or `pop()` on an empty stack is undefined behaviour, so test `empty()` first."
      ],
      code: [
        {
          title: "Listing 12.5 — a stack of any type, built on a vector",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\ntemplate <typename T>\nclass Stack {\nprivate:\n    vector<T> items;\npublic:\n    void push(const T& item) { items.push_back(item); }\n    void pop() { items.pop_back(); }\n    T& top() { return items.back(); }\n    bool empty() const { return items.empty(); }\n    int size() const { return static_cast<int>(items.size()); }\n};\n\nint main() {\n    Stack<int> s;\n    s.push(10);\n    s.push(20);\n    s.push(30);\n    cout << \"size: \" << s.size() << \", top: \" << s.top() << endl;\n    s.pop();\n    cout << \"top now: \" << s.top() << endl;\n    while (!s.empty()) s.pop();\n    cout << \"empty: \" << s.empty() << endl;\n    return 0;\n}",
          output: "size: 3, top: 30\ntop now: 20\nempty: 1"
        },
        {
          title: "Listing 12.6 — the standard stack checks brackets",
          code: "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nbool balanced(const string& text) {\n    stack<char> open;\n    for (char c : text) {\n        if (c == '(' || c == '{') {\n            open.push(c);\n        } else if (c == ')' || c == '}') {\n            if (open.empty()) return false;\n            char top = open.top();\n            open.pop();\n            if (c == ')' && top != '(') return false;\n            if (c == '}' && top != '{') return false;\n        }\n    }\n    return open.empty();\n}\n\nint main() {\n    string tests[] = {\"(a + b)\", \"{(a)}\", \"(a + b))\", \"{(a})\"};\n    for (const string& t : tests)\n        cout << t << \" -> \" << (balanced(t) ? \"OK\" : \"not balanced\") << endl;\n    return 0;\n}",
          output: "(a + b) -> OK\n{(a)} -> OK\n(a + b)) -> not balanced\n{(a}) -> not balanced"
        }
      ],
      walkthrough: {
        title: "Watching the stack while brackets are checked",
        code: "#include <iostream>\n#include <stack>\nusing namespace std;\n\nint main() {\n    stack<char> open;\n    open.push('(');\n    open.push('{');\n    char top = open.top();\n    open.pop();\n    cout << top << \" \" << open.size() << endl;\n    return 0;\n}",
        steps: [
          { line: 6, vars: { open: "empty" }, note: "An empty stack of characters." },
          { line: 7, vars: { open: "['(']" }, note: "The first bracket goes on top." },
          { line: 8, vars: { open: "['(', '{']" }, note: "The second bracket is now the top; the first is below it." },
          { line: 9, vars: { open: "['(', '{']", top: "'{'" }, note: "`top()` copies the top item. The stack is unchanged." },
          { line: 10, vars: { open: "['(']" }, note: "`pop()` removes the top item, exposing '('." },
          { line: 11, vars: { open: "['(']", top: "'{'" }, note: "The program prints `{ 1`." }
        ]
      },
      keypoints: [
        "A stack is LIFO: the last item pushed is the first popped.",
        "`push`, `pop`, `top`, and `empty` are O(1).",
        "Check `empty()` before `top()` or `pop()`."
      ]
    },
    {
      id: "12.6",
      title: "Choosing a Container",
      body: [
        "Three containers share the same job — hold a sequence — and differ in what they are cheap at.",
        "| Container | Size | Access | Insert or erase in the middle | Memory |\n| --- | --- | --- | --- | --- |\n| `T a[n]` (C array) | fixed | `a[i]`, O(1) | not supported | one block |\n| `vector<T>` | grows | `v[i]`, O(1) | O(n), items shift | one block, some spare room |\n| `list<T>` | grows | no index; iterate | O(1) when you hold an iterator | one node per item, two pointers each |\n| `deque<T>` | grows | `d[i]`, O(1) | O(n) in the middle, O(1) at both ends | several blocks |",
        "Start with `vector`. It is the fastest for reading, the friendliest for the cache, and it supports every algorithm in Chapter 23. Move to `list` only when you truly insert in the middle while holding an iterator, and to `deque` when you need both ends.",
        "A stack is not a fourth kind of storage; it is a rule about access. Chapter 20 builds a queue and a priority queue the same way, as rules on top of existing containers."
      ],
      callout: {
        type: "tip",
        title: "Measure before you change container",
        text: "A `list` looks attractive because insertion is O(1), but walking a list is much slower than walking a vector, because each node sits in a different place in memory. Chapter 18 gives the full argument."
      },
      keypoints: [
        "`vector` is the default choice for a sequence.",
        "`list` wins only for middle insertion with a known position.",
        "A stack is an access rule, not a storage layout."
      ]
    }
  ],
  examples: [
    {
      title: "Reverse the words of a sentence",
      statement: "Read the words of a sentence into a vector and print them in reverse order, separated by single spaces.",
      approach: [
        "Send the text through an `istringstream` so that `>>` splits it at whitespace.",
        "Push each word onto a vector.",
        "Walk the vector backwards, printing one space between words."
      ],
      code: "#include <iostream>\n#include <sstream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nint main() {\n    string text = \"the quick brown fox\";\n    istringstream in(text);\n    vector<string> words;\n    string word;\n    while (in >> word) words.push_back(word);\n\n    for (int i = static_cast<int>(words.size()) - 1; i >= 0; i--) {\n        cout << words[i];\n        if (i > 0) cout << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
      output: "fox brown quick the",
      discussion: "The cast to `int` matters. `words.size()` is unsigned, so a counter of that type would never satisfy `i >= 0` and the loop would run past the start of the vector. With an `int`, an empty vector starts at -1 and the body never runs."
    },
    {
      title: "Keep only the non-negative values",
      statement: "Given a vector of integers with negative values mixed in, build a new vector that keeps only values of zero or more, and print both counts.",
      approach: [
        "Make an empty result vector.",
        "Copy each value that passes the test.",
        "Print the items and the two sizes."
      ],
      code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> values = {4, -2, 7, -9, 3};\n    vector<int> kept;\n    for (int v : values) {\n        if (v >= 0) kept.push_back(v);\n    }\n\n    for (int i = 0; i < static_cast<int>(kept.size()); i++) {\n        if (i > 0) cout << \" \";\n        cout << kept[i];\n    }\n    cout << endl;\n    cout << \"kept \" << kept.size() << \" of \" << values.size() << endl;\n    return 0;\n}",
      output: "4 7 3\nkept 3 of 5",
      discussion: "Building a second vector is O(n) time and O(n) extra memory. Chapter 23 removes the items in place with the erase-remove idiom, which avoids the copy."
    },
    {
      title: "Undo history with a stack of strings",
      statement: "A text editor records each finished action on a stack. Show the last action, undo it, and report how many actions remain.",
      approach: [
        "Push three action names in the order they happened.",
        "Peek with `top` to see the most recent one.",
        "`pop` to undo it, then read the stack size."
      ],
      code: "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    stack<string> undo;\n    undo.push(\"typed title\");\n    undo.push(\"typed body\");\n    undo.push(\"bold\");\n\n    cout << \"undo: \" << undo.top() << endl;\n    undo.pop();\n    cout << \"undo again: \" << undo.top() << endl;\n    cout << \"remaining: \" << undo.size() << endl;\n    return 0;\n}",
      output: "undo: bold\nundo again: typed body\nremaining: 2",
      discussion: "A stack is exactly the right rule here: the action you undo is always the most recent one. A queue would undo the oldest action first, which is not what a user expects."
    }
  ],
  problems: [
    {
      title: "Total and average of a vector",
      level: 1,
      prompt: "Put the values 2.5, 4.0 and 1.5 into a `vector<double>`, print the total and the average with two decimals.",
      hint: "Add the items in a range-based loop, then divide by `scores.size()` as a double.",
      solution: "#include <iostream>\n#include <iomanip>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<double> scores = {2.5, 4.0, 1.5};\n    double total = 0;\n    for (double s : scores) total += s;\n\n    cout << fixed << setprecision(2);\n    cout << \"Total: \" << total << endl;\n    cout << \"Average: \" << total / scores.size() << endl;\n    return 0;\n}",
      output: "Total: 8.00\nAverage: 2.67",
      explain: "`total / scores.size()` is a double divided by an unsigned size, so the division is real division. `fixed` and `setprecision(2)` then fix the printed form."
    },
    {
      title: "One template, two types",
      level: 1,
      prompt: "Write a template function `smaller` and use it once with two integers and once with two strings. Print both results.",
      hint: "`template <typename T>` goes directly above the function. Compare with `<`.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\ntemplate <typename T>\nT smaller(T a, T b) {\n    return (a < b) ? a : b;\n}\n\nint main() {\n    cout << smaller(9, 3) << \" \" << smaller(string(\"pear\"), string(\"apple\")) << endl;\n    return 0;\n}",
      output: "3 apple",
      explain: "The compiler instantiates `smaller<int>` for the first call and `smaller<string>` for the second. `string` compares in dictionary order."
    },
    {
      title: "Read n values, print them backwards",
      level: 2,
      prompt: "Read an integer n, then n integers, store them in a vector, and print them in reverse order on one line. Use the input `4` then `10 20 30 40`.",
      hint: "Read n first, then loop n times with `cin >> value`. Walk the vector down from `size() - 1`.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int n;\n    cout << \"How many values?\" << endl;\n    cin >> n;\n\n    vector<int> values;\n    cout << \"Enter \" << n << \" integers:\" << endl;\n    for (int i = 0; i < n; i++) {\n        int value = 0;\n        cin >> value;\n        values.push_back(value);\n    }\n\n    for (int i = static_cast<int>(values.size()) - 1; i >= 0; i--) {\n        cout << values[i] << (i == 0 ? \"\" : \" \");\n    }\n    cout << endl;\n    return 0;\n}",
      stdin: "4\n10 20 30 40",
      output: "How many values?\nEnter 4 integers:\n40 30 20 10",
      explain: "The vector is needed because the count is only known after the program starts. Walking down from the last index reverses the order without a second container."
    },
    {
      title: "A queue built from two stacks",
      level: 3,
      prompt: "Implement a first-in-first-out queue using two `stack<int>` objects. Enqueue 1, 2, 3, then dequeue three times and print each value plus the final size.",
      hint: "Push onto the input stack. To dequeue, move every item to the output stack first, then pop the top there.",
      solution: "#include <iostream>\n#include <stack>\nusing namespace std;\n\nclass QueueFromStacks {\nprivate:\n    stack<int> in;\n    stack<int> out;\n    void refill() {\n        if (out.empty()) {\n            while (!in.empty()) {\n                out.push(in.top());\n                in.pop();\n            }\n        }\n    }\npublic:\n    void enqueue(int value) { in.push(value); }\n    int dequeue() {\n        refill();\n        int value = out.top();\n        out.pop();\n        return value;\n    }\n    bool empty() { refill(); return out.empty(); }\n    int size() { refill(); return static_cast<int>(out.size()); }\n};\n\nint main() {\n    QueueFromStacks q;\n    q.enqueue(1);\n    q.enqueue(2);\n    q.enqueue(3);\n    for (int i = 0; i < 3; i++) cout << q.dequeue() << (i < 2 ? \" \" : \"\");\n    cout << endl;\n    cout << \"size: \" << q.size() << endl;\n    return 0;\n}",
      output: "1 2 3\nsize: 0",
      explain: "Each item moves between the stacks at most once, so a long run of operations costs O(1) per operation on average. This is the standard way to make a queue when you only have a stack."
    },
    {
      title: "Check three kinds of bracket",
      level: 2,
      prompt: "Extend the bracket checker to handle round, square and curly brackets. Test the inputs `{[()]}`, `{[(])}` and `((`. Print OK or not balanced for each.",
      hint: "Push opening brackets. On a closing bracket, compare with `top` and pop.",
      solution: "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nbool balanced(const string& text) {\n    stack<char> open;\n    for (char c : text) {\n        if (c == '(' || c == '[' || c == '{') {\n            open.push(c);\n        } else if (c == ')' || c == ']' || c == '}') {\n            if (open.empty()) return false;\n            char top = open.top();\n            open.pop();\n            bool match = (c == ')' && top == '(') || (c == ']' && top == '[') || (c == '}' && top == '{');\n            if (!match) return false;\n        }\n    }\n    return open.empty();\n}\n\nint main() {\n    string tests[] = {\"{[()]}\", \"{[(])}\", \"((\"};\n    for (const string& t : tests) cout << t << \" -> \" << (balanced(t) ? \"OK\" : \"not balanced\") << endl;\n    return 0;\n}",
      output: "{[()]} -> OK\n{[(])} -> not balanced\n(( -> not balanced",
      explain: "The stack remembers which opening bracket is still open, in order. A mismatched pair is caught at the moment the closing bracket arrives."
    },
    {
      title: "Grow a vector and report",
      level: 2,
      prompt: "Push the numbers 1 to 10 onto a vector. Print the size, the sum, the first item, the last item, and whether the vector is empty.",
      hint: "Use a `for` loop for the pushes and a range-based loop for the sum.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> numbers;\n    for (int i = 1; i <= 10; i++) numbers.push_back(i);\n\n    int total = 0;\n    for (int n : numbers) total += n;\n\n    cout << \"size: \" << numbers.size() << \", sum: \" << total << endl;\n    cout << \"front: \" << numbers.front() << \", back: \" << numbers.back() << endl;\n    cout << \"empty: \" << numbers.empty() << endl;\n    return 0;\n}",
      output: "size: 10, sum: 55\nfront: 1, back: 10\nempty: 0",
      explain: "`empty()` returns a `bool`, which prints as 0 or 1. Add `boolalpha` if the report should read `false`."
    }
  ],
  quiz: [
    {
      q: "When does the compiler create a concrete version of a function template?",
      options: ["When the program starts", "When the function is called with a type it has not seen", "When the header is included", "When the linker runs"],
      answer: 1,
      explain: "Instantiation happens at compile time, one version for each distinct set of argument types."
    },
    {
      q: "What does `v.capacity()` report?",
      options: ["How many items `v` holds", "How many items it can hold before it must reallocate", "The number of bytes per item", "The maximum size of a `vector`"],
      answer: 1,
      explain: "`size()` counts the items; `capacity()` counts the room reserved in the current buffer."
    },
    {
      q: "What happens on `v[10]` when `v` holds three items?",
      options: ["It throws `out_of_range`", "It returns 0", "It resizes the vector", "Undefined behaviour"],
      answer: 3,
      explain: "`[]` does not check the index. Use `at()` when the index might be wrong."
    },
    {
      q: "Push 1, then 2, then 3 onto a stack, then pop once. What is the top?",
      options: ["1", "2", "3", "It is empty"],
      answer: 1,
      explain: "The last push (3) is popped first, so 2 is now on top."
    },
    {
      q: "Why is `push_back` called O(1) amortised?",
      options: ["It never copies items", "It doubles capacity, so copies spread over many pushes cost little", "It uses a linked list", "It keeps the vector sorted"],
      answer: 1,
      explain: "Reallocation copies many items, but doubling makes those expensive pushes rare."
    },
    {
      q: "Which header declares `std::stack`?",
      options: ["`<vector>`", "`<stack>`", "`<queue>`", "`<list>`"],
      answer: 1,
      explain: "`std::stack` lives in `<stack>` and is a container adapter."
    }
  ]
});

window.CURRICULUM.add({
  id: 13,
  part: 2,
  title: "File Input and Output",
  subtitle: "Read and write files with streams, and handle the file that is not there.",
  objectives: [
    "Choose the right stream class: `ifstream`, `ofstream`, or `fstream`.",
    "Read a file with `>>`, with `getline`, and with both in the correct order.",
    "Write and append to a file, and check every open before you use it.",
    "Parse a line into fields and numbers with `istringstream`."
  ],
  sections: [
    {
      id: "13.1",
      title: "Streams and Files",
      body: [
        "A **stream** is a sequence of characters with a direction. `cin` reads from the keyboard and `cout` writes to the screen. Files use the same idea, so the same operators work.",
        "| Class | Direction | Header |\n| --- | --- | --- |\n| `ifstream` | read from a file | `<fstream>` |\n| `ofstream` | write to a file | `<fstream>` |\n| `fstream` | read and write | `<fstream>` |\n| `stringstream` | read and write a string | `<sstream>` |",
        "A file stream is opened by the constructor or by `open`. The link to the file is released by `close`, and also when the stream object goes out of scope. That second fact is what makes the `with`-style block in the examples below clean: a local `ofstream` closes its file when its block ends.",
        "Every open can fail: the folder may not exist, the name may be misspelled, or another program may hold the file. `is_open()` tells you. A program that skips the test then reads an empty stream and reports nonsense."
      ],
      code: [
        {
          title: "Listing 13.1 — write three numbers to a file",
          code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    ofstream out(\"numbers.txt\");\n    if (!out.is_open()) {\n        cout << \"Could not open the file\" << endl;\n        return 1;\n    }\n    out << 10 << endl;\n    out << 20 << endl;\n    out << 30 << endl;\n    out.close();\n\n    cout << \"Wrote three numbers\" << endl;\n    remove(\"numbers.txt\");\n    return 0;\n}",
          output: "Wrote three numbers"
        }
      ],
      callout: {
        type: "note",
        title: "A file stream is an object",
        text: "`ofstream out(\"numbers.txt\");` opens the file. `out << 10;` writes text, exactly as `cout` would print it, so the file holds the characters `10`, not the bytes of an integer."
      },
      keypoints: [
        "Use `ifstream` to read, `ofstream` to write.",
        "`is_open()` after every open.",
        "Closing is automatic when the stream goes out of scope; `close()` makes it explicit."
      ]
    },
    {
      id: "13.2",
      title: "Writing a File",
      body: [
        "`ofstream` opens in **out** mode by default. That mode truncates an existing file to zero length, so a second run of the program does not add to the old content, it replaces it.",
        "`ios::app` opens in **append** mode: writes go to the end and the old contents stay. The other modes are `ios::in`, `ios::binary`, and `ios::trunc`.",
        "Writing with `<<` sends text. `endl` writes a newline and flushes; `'\\n'` writes a newline and lets the buffer fill up for a while. For small teaching programs the difference does not matter; for a program that writes thousands of lines, `'\\n'` is faster.",
        "A file that is never closed in a long-running program can lose its last buffer. Let the destructor do the work, or call `close()` before the program ends."
      ],
      code: [
        {
          title: "Listing 13.2 — append a second line",
          code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"log.txt\");\n        out << \"start\" << endl;\n    }\n    {\n        ofstream out(\"log.txt\", ios::app);\n        out << \"second run\" << endl;\n    }\n\n    ifstream in(\"log.txt\");\n    string line;\n    int lines = 0;\n    while (getline(in, line)) {\n        lines++;\n        cout << lines << \": \" << line << endl;\n    }\n    in.close();\n    remove(\"log.txt\");\n    return 0;\n}",
          output: "1: start\n2: second run"
        }
      ],
      callout: {
        type: "warning",
        title: "Opening in out mode deletes the old contents",
        text: "`ofstream out(\"data.txt\");` truncates `data.txt` at once. If you want to add, pass `ios::app`. If you want to fail when the file already exists, test for it first."
      }
    },
    {
      id: "13.3",
      title: "Reading a File",
      body: [
        "Reading with `>>` skips whitespace and converts each item to the type you ask for. `while (in >> score)` runs the loop until a read fails, which happens at end of file or at text that does not fit the type.",
        "Reading with `getline(in, line)` takes the whole line, spaces included. The idiom `while (getline(in, line))` is the same idea: the call inside the condition returns the stream, and the stream converts to false when the read fails.",
        "Do not mix the two carelessly. `in >> x` stops before the newline and leaves it in the stream, so the next `getline` returns an empty line. Either read the leftover with `in.ignore()`, or read every value with `getline` and parse it afterwards.",
        "`in.eof()` tells you the reason for the last failure, but it is not a loop condition. It becomes true only after a read has already failed, so `while (!in.eof())` usually runs one pass too many."
      ],
      code: [
        {
          title: "Listing 13.3 — read a file line by line",
          code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"story.txt\");\n        out << \"First line\" << endl;\n        out << \"Second line\" << endl;\n    }\n\n    ifstream in(\"story.txt\");\n    if (!in.is_open()) {\n        cout << \"File not found\" << endl;\n        return 1;\n    }\n\n    string line;\n    int number = 0;\n    while (getline(in, line)) {\n        number++;\n        cout << number << \": \" << line << endl;\n    }\n    in.close();\n    remove(\"story.txt\");\n    return 0;\n}",
          output: "1: First line\n2: Second line"
        },
        {
          title: "Listing 13.4 — read numbers with >>",
          code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"scores.txt\");\n        out << \"72 88 95\" << endl;\n    }\n\n    ifstream in(\"scores.txt\");\n    int score = 0, total = 0, count = 0;\n    while (in >> score) {\n        total += score;\n        count++;\n    }\n    in.close();\n\n    cout << \"Count: \" << count << \", total: \" << total << endl;\n    remove(\"scores.txt\");\n    return 0;\n}",
          output: "Count: 3, total: 255"
        }
      ],
      callout: {
        type: "tip",
        title: "`while (in >> value)` is the safe loop",
        text: "The condition is the read itself. When the read fails, the body does not run and the loop ends, so the last value is never processed twice."
      },
      walkthrough: {
        title: "Following the read loop",
        code: "#include <cstdio>\n#include <fstream>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"data.txt\");\n        out << \"3 5 7\" << endl;\n    }\n    ifstream in(\"data.txt\");\n    int value = 0, total = 0;\n    while (in >> value) {\n        total += value;\n    }\n    remove(\"data.txt\");\n    return 0;\n}",
        steps: [
          { line: 8, vars: {}, note: "The file `data.txt` is created and receives the text `3 5 7`." },
          { line: 10, vars: {}, note: "The file is opened for reading at its start." },
          { line: 11, vars: { value: "0", total: "0" }, note: "Both counters start at zero." },
          { line: 12, vars: { value: "3", total: "0" }, note: "The first read succeeds: 3." },
          { line: 13, vars: { value: "3", total: "3" }, note: "The body adds 3." },
          { line: 12, vars: { value: "5", total: "3" }, note: "The loop returns to the condition and reads 5." },
          { line: 13, vars: { value: "5", total: "8" }, note: "The body adds 5." },
          { line: 12, vars: { value: "7", total: "8" }, note: "The third read succeeds." },
          { line: 13, vars: { value: "7", total: "15" }, note: "The body adds 7." },
          { line: 12, vars: { value: "7", total: "15" }, note: "There is nothing left, so the read fails. The condition is false and the loop ends without using a fourth value." }
        ]
      },
      keypoints: [
        "`while (in >> value)` stops at end of file or at bad text.",
        "`while (getline(in, line))` reads whole lines.",
        "`eof()` is a result, not a loop condition."
      ]
    },
    {
      id: "13.4",
      title: "Parsing Lines and Numbers",
      body: [
        "A data file usually has one record per line. `istringstream` lets you read a line with the same `>>` and `getline` tools you use on `cin`, without touching the file again.",
        "`getline(row, name, ',')` reads up to a delimiter and discards it, which is a simple way to split a comma-separated line. Then `row >> score` reads the number that follows.",
        "To turn text into a number directly, use `stoi` for integers and `stod` for decimals. Both throw `std::invalid_argument` if the text is not a number and `std::out_of_range` if it is too large. Chapter 16 catches those exceptions; until then, only call them on text you trust.",
        "A hand-written parser that splits on spaces is often clearer than a library. Write the small version first, then reach for a library when the format grows."
      ],
      code: [
        {
          title: "Listing 13.5 — split each line at a comma",
          code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"grades.txt\");\n        out << \"Ada,90\" << endl;\n        out << \"Grace,85\" << endl;\n    }\n\n    ifstream in(\"grades.txt\");\n    string line;\n    int total = 0, count = 0;\n    while (getline(in, line)) {\n        istringstream row(line);\n        string name;\n        int score = 0;\n        getline(row, name, ',');\n        row >> score;\n        cout << name << \" scored \" << score << endl;\n        total += score;\n        count++;\n    }\n    in.close();\n\n    cout << \"Average: \" << total / count << endl;\n    remove(\"grades.txt\");\n    return 0;\n}",
          output: "Ada scored 90\nGrace scored 85\nAverage: 87"
        }
      ],
      callout: {
        type: "warning",
        title: "Integer division in a report",
        text: "`total / count` is integer division because both values are `int`, so 175 / 2 prints 87. Use `static_cast<double>(total) / count` when the fraction matters."
      },
      walkthrough: {
        title: "Parsing one line with istringstream",
        code: "#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line = \"Ada,90\";\n    istringstream row(line);\n    string name;\n    int score = 0;\n    getline(row, name, ',');\n    row >> score;\n    cout << name << \" \" << score << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { line: "Ada,90" }, note: "The record arrives as one string." },
          { line: 8, vars: { line: "Ada,90", row: "Ada,90" }, note: "`istringstream row(line)` wraps the string in a stream, so the usual read tools work on it." },
          { line: 9, vars: { name: "" }, note: "`name` starts as an empty string." },
          { line: 10, vars: { name: "", score: "0" }, note: "`score` starts at zero." },
          { line: 11, vars: { name: "Ada", score: "0" }, note: "`getline(row, name, ',')` reads up to the comma and discards it, so `name` is Ada." },
          { line: 12, vars: { name: "Ada", score: "90" }, note: "`row >> score` converts the digits to an `int`." },
          { line: 13, vars: { name: "Ada", score: "90" }, note: "The program prints `Ada 90`." }
        ]
      }
    },
    {
      id: "13.5",
      title: "Traps, Failure States, and a Report Writer",
      body: [
        "A stream that fails stays failed. After a bad read, every later read does nothing and the stream reports failure until you call `clear()`. Check the read that matters, then decide: stop, skip the line, or ask for the value again.",
        "Turning the design around makes the traps easy: read a line, parse the line, and never mix `>>` on the file with `getline` on the file. The two reading styles then live in separate places.",
        "For output, format with `<iomanip>` as you would for the screen. `setw` works between `<<` operators, and it applies only to the next item, so a table needs it on every column entry.",
        "The program below writes a two-column report, reads it back, and removes the file. Every file example in this chapter cleans up after itself, so you can press Run twice and see the same result."
      ],
      code: [
        {
          title: "Listing 13.6 — write a report, then read it back",
          code: "#include <cstdio>\n#include <fstream>\n#include <iomanip>\n#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"report.txt\");\n        out << left << setw(10) << \"item\" << right << setw(6) << \"qty\" << endl;\n        out << left << setw(10) << \"pens\" << right << setw(6) << 12 << endl;\n        out << left << setw(10) << \"paper\" << right << setw(6) << 7 << endl;\n    }\n\n    ifstream in(\"report.txt\");\n    string line;\n    while (getline(in, line)) cout << line << endl;\n    in.close();\n    remove(\"report.txt\");\n    return 0;\n}",
          output: "item         qty\npens          12\npaper          7"
        }
      ],
      callout: {
        type: "key",
        title: "Check, read, close",
        text: "Three habits cover most file bugs: test `is_open()`, use the read itself as the loop condition, and close before you rename or remove the file."
      },
      keypoints: [
        "A failed stream stays failed until `clear()`.",
        "Do not mix `>>` and `getline` on the same file without care.",
        "`setw` applies to one item only."
      ]
    }
  ],
  examples: [
    {
      title: "Average of the numbers in a file",
      statement: "Write five scores to a file, read them back, and print the count, the total, and the average with one decimal.",
      approach: [
        "Create the file in a small block so the stream closes.",
        "Read with `while (in >> score)` and accumulate.",
        "Print with `fixed` and `setprecision(1)`."
      ],
      code: "#include <cstdio>\n#include <fstream>\n#include <iomanip>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"quiz.txt\");\n        out << \"80 95 70 88 92\" << endl;\n    }\n\n    ifstream in(\"quiz.txt\");\n    if (!in.is_open()) {\n        cout << \"Could not open quiz.txt\" << endl;\n        return 1;\n    }\n\n    int score = 0, total = 0, count = 0;\n    while (in >> score) {\n        total += score;\n        count++;\n    }\n    in.close();\n\n    cout << fixed << setprecision(1);\n    cout << \"Count: \" << count << \", total: \" << total << endl;\n    cout << \"Average: \" << static_cast<double>(total) / count << endl;\n    remove(\"quiz.txt\");\n    return 0;\n}",
      output: "Count: 5, total: 425\nAverage: 85.0",
      discussion: "The average needs one `double` in the division. `static_cast<double>(total) / count` converts the numerator, and the division then follows suit."
    },
    {
      title: "Highest score in a comma-separated file",
      statement: "A file holds one name and one score per line, separated by a comma. Print the name and score of the best result.",
      approach: [
        "Read each line with `getline`.",
        "Parse the line with `istringstream` and `getline(row, name, ',')`.",
        "Keep the best name and score seen so far."
      ],
      code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"scores.csv\");\n        out << \"Ada,90\" << endl;\n        out << \"Grace,85\" << endl;\n        out << \"Alan,96\" << endl;\n    }\n\n    ifstream in(\"scores.csv\");\n    string line, bestName;\n    int bestScore = -1;\n    while (getline(in, line)) {\n        istringstream row(line);\n        string name;\n        int score = 0;\n        if (!getline(row, name, ',')) continue;\n        if (!(row >> score)) continue;\n        if (score > bestScore) {\n            bestScore = score;\n            bestName = name;\n        }\n    }\n    in.close();\n\n    cout << \"Best: \" << bestName << \" with \" << bestScore << endl;\n    remove(\"scores.csv\");\n    return 0;\n}",
      output: "Best: Alan with 96",
      discussion: "Starting `bestScore` at -1 works for scores that cannot be negative. When any value is possible, use a `bool found` flag instead of a magic starting value."
    },
    {
      title: "Append a note to a log",
      statement: "Write one line, add a second line in append mode, then print the whole file with line numbers.",
      approach: [
        "Open with the default mode to replace the file.",
        "Open again with `ios::app` to add.",
        "Read back with `getline` and number the lines."
      ],
      code: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"notes.txt\");\n        out << \"first note\" << endl;\n    }\n    {\n        ofstream out(\"notes.txt\", ios::app);\n        out << \"second note\" << endl;\n    }\n\n    ifstream in(\"notes.txt\");\n    string line;\n    int n = 0;\n    while (getline(in, line)) {\n        n++;\n        cout << n << \". \" << line << endl;\n    }\n    in.close();\n    remove(\"notes.txt\");\n    return 0;\n}",
      output: "1. first note\n2. second note",
      discussion: "Appending is the right choice for a log, because older entries must survive. Writing in out mode would delete the first note."
    }
  ],
  problems: [
    {
      title: "Count lines and words",
      level: 1,
      prompt: "Write a file with three short lines, then print how many lines and how many words it contains.",
      hint: "Count lines with `getline`, and words with an `istringstream` and `>>`.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"text.txt\");\n        out << \"one two three\" << endl;\n        out << \"four five\" << endl;\n        out << \"six\" << endl;\n    }\n\n    ifstream in(\"text.txt\");\n    string line;\n    int lines = 0, words = 0;\n    while (getline(in, line)) {\n        lines++;\n        istringstream row(line);\n        string word;\n        while (row >> word) words++;\n    }\n    in.close();\n\n    cout << \"lines: \" << lines << \", words: \" << words << endl;\n    remove(\"text.txt\");\n    return 0;\n}",
      output: "lines: 3, words: 6",
      explain: "One inner loop per line counts the words. This is the same shape as counting lines in a file, one level down."
    },
    {
      title: "Copy a file with line numbers",
      level: 2,
      prompt: "Read a source file and write a numbered copy, then print the copy. Remove both files at the end.",
      hint: "Open the input and the output at the same time; write the number, then the line.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"source.txt\");\n        out << \"alpha\" << endl;\n        out << \"beta\" << endl;\n    }\n\n    ifstream in(\"source.txt\");\n    ofstream copy(\"source_numbered.txt\");\n    string line;\n    int n = 0;\n    while (getline(in, line)) {\n        n++;\n        copy << n << \" \" << line << endl;\n    }\n    in.close();\n    copy.close();\n\n    ifstream check(\"source_numbered.txt\");\n    while (getline(check, line)) cout << line << endl;\n    check.close();\n\n    remove(\"source.txt\");\n    remove(\"source_numbered.txt\");\n    return 0;\n}",
      output: "1 alpha\n2 beta",
      explain: "Two streams are open at once: one reads, one writes. Close the writer before you read the same file again."
    },
    {
      title: "Sum the numbers, skip the rest",
      level: 2,
      prompt: "A file holds `12 x 8` on one line and `4` on the next. Print the sum of the numbers and how many tokens were skipped.",
      hint: "Read tokens as `string`, convert with `stoi` only when every character is a digit.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"mixed.txt\");\n        out << \"12 x 8\" << endl;\n        out << \"4\" << endl;\n    }\n\n    ifstream in(\"mixed.txt\");\n    string token;\n    int total = 0, skipped = 0;\n    while (in >> token) {\n        bool digits = !token.empty();\n        for (char c : token) {\n            if (c < '0' || c > '9') digits = false;\n        }\n        if (digits) total += stoi(token);\n        else skipped++;\n    }\n    in.close();\n\n    cout << \"sum: \" << total << \", skipped: \" << skipped << endl;\n    remove(\"mixed.txt\");\n    return 0;\n}",
      output: "sum: 24, skipped: 1",
      explain: "Checking the characters first means `stoi` is never called on bad text, so no exception is needed yet."
    },
    {
      title: "Write a report and read it back",
      level: 2,
      prompt: "Write a two-column report with the widths 8 and 5. Then read it and print each line.",
      hint: "Use `left` and `setw(8)` for the name, then `right` and `setw(5)` for the number.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iomanip>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"report.txt\");\n        out << left << setw(8) << \"name\" << right << setw(5) << \"n\" << endl;\n        out << left << setw(8) << \"Ada\" << right << setw(5) << 3 << endl;\n        out << left << setw(8) << \"Grace\" << right << setw(5) << 11 << endl;\n    }\n\n    ifstream in(\"report.txt\");\n    string line;\n    while (getline(in, line)) cout << line << endl;\n    in.close();\n    remove(\"report.txt\");\n    return 0;\n}",
      output: "name        n\nAda         3\nGrace      11",
      explain: "`setw` applies to the next item only, so every column entry needs its own call. `left` and `right` do persist."
    },
    {
      title: "Smallest and largest in a file",
      level: 1,
      prompt: "Write the numbers 14, 3, 27 and 9 to a file. Read them and print the smallest and the largest.",
      hint: "Read the first value before the loop so the limits start at real data.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"values.txt\");\n        out << \"14 3 27 9\" << endl;\n    }\n\n    ifstream in(\"values.txt\");\n    int value = 0;\n    if (!(in >> value)) {\n        cout << \"empty file\" << endl;\n        return 1;\n    }\n    int smallest = value, largest = value;\n    while (in >> value) {\n        if (value < smallest) smallest = value;\n        if (value > largest) largest = value;\n    }\n    in.close();\n\n    cout << \"smallest: \" << smallest << \", largest: \" << largest << endl;\n    remove(\"values.txt\");\n    return 0;\n}",
      output: "smallest: 3, largest: 27",
      explain: "Starting from the first value avoids magic limits such as 99999, which fail when the data goes outside them."
    },
    {
      title: "Append, then count the lines",
      level: 2,
      prompt: "Create a file with one line, append two more lines, and print the line count and the last line.",
      hint: "Open once in out mode, twice in `ios::app` mode, then read the whole file.",
      solution: "#include <cstdio>\n#include <fstream>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    {\n        ofstream out(\"log.txt\");\n        out << \"boot\" << endl;\n    }\n    {\n        ofstream out(\"log.txt\", ios::app);\n        out << \"ready\" << endl;\n        out << \"done\" << endl;\n    }\n\n    ifstream in(\"log.txt\");\n    string line, last;\n    int lines = 0;\n    while (getline(in, line)) {\n        lines++;\n        last = line;\n    }\n    in.close();\n\n    cout << \"lines: \" << lines << \", last: \" << last << endl;\n    remove(\"log.txt\");\n    return 0;\n}",
      output: "lines: 3, last: done",
      explain: "Keeping the last line in a variable during the read saves a second pass over the file."
    }
  ],
  quiz: [
    {
      q: "Which class do you use to read from a file?",
      options: ["`ofstream`", "`ifstream`", "`fstream` only", "`iostream`"],
      answer: 1,
      explain: "`ifstream` is the input file stream. `ofstream` writes, and `fstream` can do both."
    },
    {
      q: "What does `ofstream out(\"data.txt\");` do to an existing `data.txt`?",
      options: ["Appends to it", "Truncates it to zero length", "Renames it", "Refuses to open"],
      answer: 1,
      explain: "The default mode is out, which truncates. Use `ios::app` to keep the old contents."
    },
    {
      q: "Which loop reads until the end of the file without an extra pass?",
      options: ["`while (!in.eof())`", "`while (in >> value)`", "`for (int i = 0; i < 10; i++)`", "`if (in.good())`"],
      answer: 1,
      explain: "The read is the condition. `eof()` becomes true only after a failed read, which is one pass too late."
    },
    {
      q: "What does `getline(row, name, ',')` do?",
      options: ["Reads a comma", "Reads up to the next comma and discards it", "Reads a whole line including commas", "Writes a comma"],
      answer: 1,
      explain: "The third argument is a delimiter. It stops there and removes the delimiter from the stream."
    },
    {
      q: "Why check `is_open()` after an open?",
      options: ["It is required by the compiler", "The open can fail and later reads give nothing", "It makes the program faster", "It closes the file"],
      answer: 1,
      explain: "A missing folder or a bad name leaves the stream unusable; without the check the program works with no data."
    },
    {
      q: "What happens to a stream after a failed `>>`?",
      options: ["It recovers on the next read", "It stays failed until `clear()` is called", "It throws an exception automatically", "It closes the file"],
      answer: 1,
      explain: "The fail bit stays set; `clear()` resets the state so the stream can be used again."
    }
  ]
});

window.CURRICULUM.add({
  id: 14,
  part: 2,
  title: "Operator Overloading",
  subtitle: "Give your own types the operators that already make built-in types easy to read.",
  objectives: [
    "Write member and non-member operator functions and say which form an operator needs.",
    "Overload `<<` and `>>` so a class prints and reads like a built-in type.",
    "Implement arithmetic, comparison, indexing, calling, and increment operators.",
    "Explain the rule of three and make a deep copy that survives self-assignment."
  ],
  sections: [
    {
      id: "14.1",
      title: "What Operator Overloading Is",
      body: [
        "An operator is a function with a special name. `a + b` is a call to `operator+(a, b)`. When you write your own type, you can supply your own `operator+`, and the compiler uses it.",
        "The point is readability, not power. `a + b` on two vectors is clearer than `a.add(b)`, and `cout << money` is clearer than `money.printTo(cout)`. A reader who knows what `+` means for numbers should be able to guess what it means for your type.",
        "Overloading is only a good idea when the meaning is obvious. A `+` that removes items, or an `==` that compares only one field, is a bug with polished syntax. When two reasonable readings exist, write a named method instead.",
        "The language fixes a few rules: you cannot invent a new operator, you cannot change its precedence or arity, and at least one operand must be a class type. `int operator+(int, int)` is not allowed."
      ],
      code: [
        {
          title: "Listing 14.1 — member operator+ and operator==",
          code: "#include <iostream>\nusing namespace std;\n\nclass Vector2D {\nprivate:\n    double x, y;\npublic:\n    Vector2D(double xv = 0, double yv = 0) : x(xv), y(yv) {}\n    Vector2D operator+(const Vector2D& other) const {\n        return Vector2D(x + other.x, y + other.y);\n    }\n    bool operator==(const Vector2D& other) const {\n        return x == other.x && y == other.y;\n    }\n    double getX() const { return x; }\n    double getY() const { return y; }\n};\n\nint main() {\n    Vector2D a(1, 2), b(3, 4);\n    Vector2D c = a + b;\n    cout << c.getX() << \", \" << c.getY() << endl;\n    cout << (a == b) << \" \" << (a == Vector2D(1, 2)) << endl;\n    return 0;\n}",
          output: "4, 6\n0 1"
        }
      ],
      callout: {
        type: "note",
        title: "The left operand is `*this`",
        text: "In a member operator, the object on the left of the operator becomes `this`, and the object on the right is the parameter. `a + b` calls `a.operator+(b)`."
      },
      walkthrough: {
        title: "Inside `a + b`",
        code: "#include <iostream>\nusing namespace std;\n\nclass Vec {\npublic:\n    int x, y;\n    Vec(int a, int b) : x(a), y(b) {}\n    Vec operator+(const Vec& o) const { return Vec(x + o.x, y + o.y); }\n};\n\nint main() {\n    Vec a(1, 2), b(10, 20);\n    Vec c = a + b;\n    cout << c.x << \" \" << c.y << endl;\n    return 0;\n}",
        steps: [
          { line: 12, vars: { "a.x": "1", "a.y": "2", "b.x": "10", "b.y": "20" }, note: "Two objects are created by the constructor." },
          { line: 13, vars: { "this": "= a", "o": "= b" }, note: "`a + b` calls `a.operator+(b)`. Inside, `this` points at `a` and `o` refers to `b`." },
          { line: 13, vars: { "x": "1", "o.x": "10", "x + o.x": "11", "y + o.y": "22" }, note: "The member operator reads both objects and builds a new `Vec(11, 22)`." },
          { line: 14, vars: { "c.x": "11", "c.y": "22" }, note: "The returned object is copied into `c`." },
          { line: 15, vars: { "c.x": "11", "c.y": "22" }, note: "The program prints `11 22`." }
        ]
      },
      keypoints: [
        "An operator is a function with a special name.",
        "Overload only when the meaning is obvious to a reader.",
        "Precedence and arity never change."
      ]
    },
    {
      id: "14.2",
      title: "Member Operators and friend Functions",
      body: [
        "A member operator has access to the private data of the left operand. That makes it the natural form for `+`, `+=`, `==`, `<`, `[]`, and `()`.",
        "Some operators cannot be members. `cout << v` needs the left operand to be `ostream`, so the function must be a free function. Declaring it a `friend` inside the class gives it access to the private data.",
        "| Operator | Usual form | Why |\n| --- | --- | --- |\n| `+`, `-`, `*` | member or friend | either works; member is shorter |\n| `+=`, `-=` | member | changes the left operand |\n| `==`, `<` | member | compares against `*this` |\n| `<<`, `>>` | friend (non-member) | the left operand is the stream |\n| `[]`, `()` | member | must be called on an object |",
        "A `friend` declaration is not a member: it does not get a `this` pointer, and it is not inherited. It is a promise that the class trusts this function with its private data.",
        "Mark comparison and printing operators `const` when they do not change the object. A `const` method can be called on a `const` object, and the compiler will then catch an accidental write."
      ],
      callout: {
        type: "tip",
        title: "Prefer the non-member form for symmetry",
        text: "If `a + 2` compiles but `2 + a` does not, the member form has made the operator lopsided. A friend function with two parameters treats both sides the same way."
      },
      code: [
        {
          title: "Listing 14.3 — the same addition from both sides",
          code: "#include <iostream>\nusing namespace std;\n\nclass Meter {\nprivate:\n    int mm;\npublic:\n    Meter(int v = 0) : mm(v) {}\n    Meter operator+(const Meter& other) const { return Meter(mm + other.mm); }\n    friend Meter operator+(int extra, const Meter& m) { return Meter(extra + m.mm); }\n    int get() const { return mm; }\n};\n\nint main() {\n    Meter a(1500);\n    cout << (a + 250).get() << \" \" << (250 + a).get() << endl;\n    return 0;\n}",
          output: "1750 1750"
        }
      ]
    },
    {
      id: "14.3",
      title: "Stream Operators",
      body: [
        "`operator<<` takes an `ostream&` and the object, and returns the same stream. Returning the stream is what allows chaining: `cout << a << \" and \" << b`.",
        "The stream is passed by reference because a stream cannot be copied. The object is passed by `const` reference because printing must not copy it or change it.",
        "`operator>>` follows the same shape with `istream&`. Read into the object's fields and return the stream, so a failed read is visible to the caller: `if (cin >> p)`.",
        "Keep the formatting in the caller's hands. An operator that sets `fixed` or a width changes the stream for every later print on that stream. Print the raw value and let the caller format it."
      ],
      code: [
        {
          title: "Listing 14.2 — a Money class that prints itself",
          code: "#include <iostream>\nusing namespace std;\n\nclass Money {\nprivate:\n    long cents;\npublic:\n    Money(long c = 0) : cents(c) {}\n    Money operator+(const Money& other) const { return Money(cents + other.cents); }\n    friend ostream& operator<<(ostream& out, const Money& m) {\n        out << \"$\" << m.cents / 100 << \".\";\n        long rest = m.cents % 100;\n        if (rest < 10) out << \"0\";\n        out << rest;\n        return out;\n    }\n};\n\nint main() {\n    Money a(1250), b(275);\n    cout << a << \" + \" << b << \" = \" << (a + b) << endl;\n    return 0;\n}",
          output: "$12.50 + $2.75 = $15.25"
        },
        {
          title: "Listing 14.4 — reading an object with operator>>",
          code: "#include <iostream>\nusing namespace std;\n\nclass Point {\nprivate:\n    int x, y;\npublic:\n    Point(int xv = 0, int yv = 0) : x(xv), y(yv) {}\n    friend istream& operator>>(istream& in, Point& p) {\n        in >> p.x >> p.y;\n        return in;\n    }\n    friend ostream& operator<<(ostream& out, const Point& p) {\n        out << \"(\" << p.x << \", \" << p.y << \")\";\n        return out;\n    }\n};\n\nint main() {\n    Point p;\n    cout << \"Enter x and y:\" << endl;\n    if (cin >> p) cout << \"Read \" << p << endl;\n    return 0;\n}",
          stdin: "3 7",
          output: "Enter x and y:\nRead (3, 7)"
        }
      ],
      walkthrough: {
        title: "How the output operator chains",
        code: "#include <iostream>\nusing namespace std;\n\nclass Tag {\npublic:\n    string name;\n    Tag(string n) : name(n) {}\n    friend ostream& operator<<(ostream& out, const Tag& t) {\n        out << \"[\" << t.name << \"]\";\n        return out;\n    }\n};\n\nint main() {\n    Tag a(\"one\"), b(\"two\");\n    cout << a << b << endl;\n    return 0;\n}",
        steps: [
          { line: 15, vars: { "a.name": "\"one\"", "b.name": "\"two\"" }, note: "Two tags are created." },
          { line: 16, vars: { step: "a" }, note: "`cout << a` calls the friend function with `out` and `a`; it prints `[one]` and returns `out`." },
          { line: 16, vars: { step: "b" }, note: "The returned stream continues the chain, so `<< b` prints `[two]`." },
          { line: 16, vars: { step: "endl" }, note: "`endl` ends the line after both tags." }
        ]
      },
      keypoints: [
        "`ostream& operator<<(ostream&, const T&)` is the printing form.",
        "Return the stream so that chaining works.",
        "`operator>>` returns `istream&` and writes into its second parameter."
      ]
    },
    {
      id: "14.4",
      title: "Arithmetic, Comparison, and Compound Assignment",
      body: [
        "Binary arithmetic returns a new object and leaves both operands alone. Pass the right operand by `const` reference and mark the method `const`.",
        "Compound assignment changes the left object and returns a reference to it, so `a += b += c` works the way it does for numbers. Build `+` on top of `+=` or the other way round, then the two can never disagree.",
        "Comparison should be consistent. `==` defines what equal means, and `<` should give a strict order: no item is less than itself, and if `a < b` and `b < c` then `a < c`. With those two, `std::sort` and `std::set` work on your type.",
        "Return by value for arithmetic and by reference for compound assignment. Returning a reference to a local object is the classic bug: the reference points at a destroyed object."
      ],
      code: [
        {
          title: "Listing 14.5 — +=, +, and < for a counter",
          code: "#include <iostream>\nusing namespace std;\n\nclass Run {\nprivate:\n    int km;\npublic:\n    Run(int k = 0) : km(k) {}\n    Run& operator+=(const Run& other) {\n        km += other.km;\n        return *this;\n    }\n    Run operator+(const Run& other) const {\n        Run copy(*this);\n        copy += other;\n        return copy;\n    }\n    bool operator<(const Run& other) const { return km < other.km; }\n    bool operator==(const Run& other) const { return km == other.km; }\n    int getKm() const { return km; }\n};\n\nint main() {\n    Run week(12), friday(5), total;\n    total = week + friday;\n    week += friday;\n    cout << \"total: \" << total.getKm() << \", week: \" << week.getKm() << endl;\n    cout << (friday < week) << \" \" << (friday == Run(5)) << endl;\n    return 0;\n}",
          output: "total: 17, week: 17\n1 1"
        }
      ],
      callout: {
        type: "warning",
        title: "`operator+` must not change `*this`",
        text: "If `a + b` changes `a`, every later line is wrong and the reader has no way to see it. Make a copy, change the copy, and return it."
      }
    },
    {
      id: "14.5",
      title: "Indexing, Calling, and Increment",
      body: [
        "`operator[]` makes a class behave like an array. Provide two versions: a non-const one that returns `int&` so the caller can assign, and a const one that returns a copy or a const reference for reading.",
        "`operator()` makes an object callable, which is useful for a matrix: `grid(2, 3)` reads better than `grid.at(2, 3)`. It also lets an object be passed where a function is expected, which Chapter 23 uses with standard algorithms.",
        "`operator++` comes in two forms. The prefix form takes no parameter and returns a reference to the changed object. The postfix form takes an unused `int` parameter, which exists only to tell the two apart, and returns the old value by value.",
        "A conversion operator such as `operator int() const` turns an object into a built-in type. Use it sparingly: it makes the object usable in places the reader does not expect, and it often hides a logical error."
      ],
      code: [
        {
          title: "Listing 14.6 — operator[] with a read and a write form",
          code: "#include <iostream>\nusing namespace std;\n\nclass Scores {\nprivate:\n    int data[5];\npublic:\n    Scores() {\n        for (int i = 0; i < 5; i++) data[i] = 0;\n    }\n    int& operator[](int index) { return data[index]; }\n    int operator[](int index) const { return data[index]; }\n    int size() const { return 5; }\n};\n\nint main() {\n    Scores s;\n    s[0] = 90;\n    s[4] = 75;\n\n    int total = 0;\n    for (int i = 0; i < s.size(); i++) total += s[i];\n    cout << \"total: \" << total << endl;\n    return 0;\n}",
          output: "total: 165"
        },
        {
          title: "Listing 14.7 — prefix and postfix increment",
          code: "#include <iostream>\nusing namespace std;\n\nclass Counter {\nprivate:\n    int value;\npublic:\n    Counter(int v = 0) : value(v) {}\n    Counter& operator++() {\n        ++value;\n        return *this;\n    }\n    Counter operator++(int) {\n        Counter old(value);\n        ++value;\n        return old;\n    }\n    friend ostream& operator<<(ostream& out, const Counter& c) {\n        out << c.value;\n        return out;\n    }\n};\n\nint main() {\n    Counter c(5);\n    cout << c++ << \" \";\n    cout << c << \" \";\n    cout << ++c << \" \";\n    cout << c << endl;\n    return 0;\n}",
          output: "5 6 7 7"
        }
      ],
      callout: {
        type: "note",
        title: "Why the dummy `int`",
        text: "`operator++()` and `operator++(int)` have different parameter lists, so the compiler can tell prefix from postfix. The `int` argument is never named and never used."
      }
    },
    {
      id: "14.6",
      title: "Copy Semantics and the Rule of Three",
      body: [
        "A class that owns a resource — memory from `new`, a file handle, a socket — needs to say what copying means. The compiler writes three functions for you: the copy constructor, the copy assignment operator, and the destructor. Their defaults copy the pointer, not what it points at.",
        "A **shallow copy** leaves two objects pointing at the same buffer. When the first destructor runs, the buffer is freed; the second object now points at freed memory. This is called a double free, and it is undefined behaviour. The fixed version allocates its own buffer and copies the values: a **deep copy**.",
        "The **rule of three** says: if you need any one of the destructor, the copy constructor, or the copy assignment, you almost certainly need all three. The rule of five adds the move constructor and move assignment for performance.",
        "Copy assignment must handle **self-assignment**, `a = a`. Without the `this == &other` test, the function may delete the buffer it is about to read from. Write to a fresh buffer first, then delete the old one, and the order is safe either way."
      ],
      code: [
        {
          title: "Listing 14.8 — deep copy and a safe assignment",
          code: "#include <iostream>\nusing namespace std;\n\nclass IntArray {\nprivate:\n    int* data;\n    int n;\npublic:\n    IntArray(int size) : data(new int[size]), n(size) {\n        for (int i = 0; i < n; i++) data[i] = 0;\n    }\n    IntArray(const IntArray& other) : data(new int[other.n]), n(other.n) {\n        for (int i = 0; i < n; i++) data[i] = other.data[i];\n    }\n    IntArray& operator=(const IntArray& other) {\n        if (this == &other) return *this;\n        int* fresh = new int[other.n];\n        for (int i = 0; i < other.n; i++) fresh[i] = other.data[i];\n        delete[] data;\n        data = fresh;\n        n = other.n;\n        return *this;\n    }\n    ~IntArray() { delete[] data; }\n    int& operator[](int i) { return data[i]; }\n    int size() const { return n; }\n};\n\nint main() {\n    IntArray a(3);\n    a[0] = 4;\n    a[1] = 5;\n    a[2] = 6;\n\n    IntArray b = a;\n    b[0] = 9;\n    cout << a[0] << \" \" << b[0] << endl;\n\n    a = a;\n    cout << a[2] << endl;\n    return 0;\n}",
          output: "4 9\n6"
        }
      ],
      callout: {
        type: "warning",
        title: "The default copy is the trap",
        text: "`IntArray b = a;` with no copy constructor copies the pointer, and both destructors free the same memory. The program may run correctly in a test and crash later; the bug does not announce itself."
      },
      keypoints: [
        "Owning a resource means writing copy and assignment yourself.",
        "Deep copy allocates and copies the values, not the pointer.",
        "Guard assignment against `this == &other`."
      ]
    }
  ],
  examples: [
    {
      title: "A vector class with arithmetic and printing",
      statement: "Write a `Vector2D` class with `+`, scaling by a `double`, `==`, and `<<`. Print a sum and a scaled vector.",
      approach: [
        "Store two doubles and construct them with a default of 0.",
        "Add with a member `operator+` and scale with `operator*`.",
        "Print through a friend `operator<<` so that `cout << v` works."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nclass Vector2D {\nprivate:\n    double x, y;\npublic:\n    Vector2D(double xv = 0, double yv = 0) : x(xv), y(yv) {}\n    Vector2D operator+(const Vector2D& other) const { return Vector2D(x + other.x, y + other.y); }\n    Vector2D operator*(double k) const { return Vector2D(x * k, y * k); }\n    bool operator==(const Vector2D& other) const { return x == other.x && y == other.y; }\n    friend ostream& operator<<(ostream& out, const Vector2D& v) {\n        out << \"(\" << v.x << \", \" << v.y << \")\";\n        return out;\n    }\n};\n\nint main() {\n    Vector2D a(1, 2), b(3, 4);\n    cout << a << \" + \" << b << \" = \" << (a + b) << endl;\n    cout << a << \" * 3 = \" << (a * 3) << endl;\n    cout << (a + b == Vector2D(4, 6)) << endl;\n    return 0;\n}",
      output: "(1, 2) + (3, 4) = (4, 6)\n(1, 2) * 3 = (3, 6)\n1",
      discussion: "`a * 3` works because the left operand is the object. `3 * a` would need a non-member function; add one only when the symmetry matters to the reader."
    },
    {
      title: "Money that adds and prints correctly",
      statement: "Store money as whole cents, add two amounts, and print the result with two decimals. Include a self-assignment to show it is harmless.",
      approach: [
        "One `long` field in cents avoids rounding errors.",
        "Add with `operator+`, print with a friend `operator<<` that inserts a leading zero.",
        "Assign an object to itself and print it again."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nclass Money {\nprivate:\n    long cents;\npublic:\n    Money(long c = 0) : cents(c) {}\n    Money operator+(const Money& other) const { return Money(cents + other.cents); }\n    int dollars() const { return static_cast<int>(cents / 100); }\n    int remainder() const { return static_cast<int>(cents % 100); }\n    friend ostream& operator<<(ostream& out, const Money& m) {\n        out << \"$\" << m.dollars() << \".\";\n        if (m.remainder() < 10) out << \"0\";\n        out << m.remainder();\n        return out;\n    }\n};\n\nint main() {\n    Money price(1999), tax(165);\n    Money total = price + tax;\n    cout << \"total: \" << total << endl;\n\n    total = total;\n    cout << \"after self-assignment: \" << total << endl;\n    return 0;\n}",
      output: "total: $21.64\nafter self-assignment: $21.64",
      discussion: "The compiler-generated assignment copies one `long`, so self-assignment is harmless here. A class that owns memory has to do more, as the last section shows."
    },
    {
      title: "An indexable container of scores",
      statement: "Build a fixed-size `Scores` class with `operator[]`, set two values, and print the total and the highest value.",
      approach: [
        "Keep a `private` array and initialise it to zero.",
        "Return `int&` from the non-const `operator[]` so that `s[0] = 90` compiles.",
        "Read through the same operator in a loop."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nclass Scores {\nprivate:\n    int data[5];\npublic:\n    Scores() {\n        for (int i = 0; i < 5; i++) data[i] = 0;\n    }\n    int& operator[](int index) { return data[index]; }\n    int operator[](int index) const { return data[index]; }\n    int size() const { return 5; }\n};\n\nint main() {\n    Scores s;\n    s[0] = 90;\n    s[1] = 72;\n    s[4] = 95;\n\n    int total = 0, best = s[0];\n    for (int i = 0; i < s.size(); i++) {\n        total += s[i];\n        if (s[i] > best) best = s[i];\n    }\n    cout << \"total: \" << total << \", best: \" << best << endl;\n    return 0;\n}",
      output: "total: 257, best: 95",
      discussion: "`operator[]` does not check the index, exactly like an array. Chapter 12's `vector::at` shows the checked alternative; add a check here when the index comes from outside."
    }
  ],
  problems: [
    {
      title: "A fraction that adds",
      level: 2,
      prompt: "Write a `Fraction` class with a numerator and a denominator, `operator+`, and `operator<<`. Add 1/2 and 1/3 and print 5/6.",
      hint: "a/b + c/d is (a*d + c*b) / (b*d). Divide both parts by their gcd.",
      solution: "#include <iostream>\nusing namespace std;\n\nint gcd(int a, int b) {\n    while (b != 0) {\n        int t = a % b;\n        a = b;\n        b = t;\n    }\n    return a;\n}\n\nclass Fraction {\nprivate:\n    int num, den;\npublic:\n    Fraction(int n = 0, int d = 1) : num(n), den(d) {}\n    Fraction operator+(const Fraction& other) const {\n        int n = num * other.den + other.num * den;\n        int d = den * other.den;\n        int g = gcd(n, d);\n        return Fraction(n / g, d / g);\n    }\n    friend ostream& operator<<(ostream& out, const Fraction& f) {\n        out << f.num << \"/\" << f.den;\n        return out;\n    }\n};\n\nint main() {\n    Fraction a(1, 2), b(1, 3);\n    cout << a << \" + \" << b << \" = \" << (a + b) << endl;\n    return 0;\n}",
      output: "1/2 + 1/3 = 5/6",
      explain: "Reducing inside `operator+` keeps every fraction in lowest terms, so two equal fractions always print the same way."
    },
    {
      title: "Equality for a complex number",
      level: 1,
      prompt: "Write a `Complex` class with real and imaginary parts, `operator==` and `operator!=`, and print the results of two comparisons.",
      hint: "`operator!=` can return `!(a == b)`.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Complex {\nprivate:\n    int re, im;\npublic:\n    Complex(int r = 0, int i = 0) : re(r), im(i) {}\n    bool operator==(const Complex& other) const { return re == other.re && im == other.im; }\n    bool operator!=(const Complex& other) const { return !(*this == other); }\n    friend ostream& operator<<(ostream& out, const Complex& c) {\n        out << c.re << \"+\" << c.im << \"i\";\n        return out;\n    }\n};\n\nint main() {\n    Complex a(2, 3), b(2, 3), c(2, 4);\n    cout << a << \" == \" << b << \": \" << (a == b) << endl;\n    cout << a << \" != \" << c << \": \" << (a != c) << endl;\n    return 0;\n}",
      output: "2+3i == 2+3i: 1\n2+3i != 2+4i: 1",
      explain: "Defining `!=` in terms of `==` means the two can never disagree, which is the usual source of comparison bugs."
    },
    {
      title: "Prefix and postfix side by side",
      level: 2,
      prompt: "Write a `Counter` with both increment operators. Start at 9, print the value of `c++` and then `++c`, followed by the final value.",
      hint: "The postfix form copies the old value first; the prefix form increments and returns `*this`.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Counter {\nprivate:\n    int value;\npublic:\n    Counter(int v = 0) : value(v) {}\n    Counter& operator++() {\n        ++value;\n        return *this;\n    }\n    Counter operator++(int) {\n        Counter old(value);\n        ++value;\n        return old;\n    }\n    int get() const { return value; }\n};\n\nint main() {\n    Counter c(9);\n    cout << (c++).get() << \" \" << (++c).get() << \" \" << c.get() << endl;\n    return 0;\n}",
      output: "9 11 11",
      explain: "`c++` returns a copy made before the change, so it reads 9. `++c` changes the object and returns it, so it reads 11."
    },
    {
      title: "A grid with operator()",
      level: 2,
      prompt: "Write a `Grid` class that holds a 3 by 3 table of zeros and supports `g(row, col) = value`. Set a few cells green, then print the row sums.",
      hint: "`int& operator()(int r, int c)` returns the cell, so assignment works.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Grid {\nprivate:\n    int cells[3][3];\npublic:\n    Grid() {\n        for (int r = 0; r < 3; r++)\n            for (int c = 0; c < 3; c++)\n                cells[r][c] = 0;\n    }\n    int& operator()(int r, int c) { return cells[r][c]; }\n    int operator()(int r, int c) const { return cells[r][c]; }\n    int rowSum(int r) const {\n        int total = 0;\n        for (int c = 0; c < 3; c++) total += cells[r][c];\n        return total;\n    }\n};\n\nint main() {\n    Grid g;\n    g(0, 1) = 4;\n    g(1, 0) = 5;\n    g(1, 2) = 6;\n    for (int r = 0; r < 3; r++) cout << \"row \" << r << \": \" << g.rowSum(r) << endl;\n    return 0;\n}",
      output: "row 0: 4\nrow 1: 11\nrow 2: 0",
      explain: "`operator()` takes any number of parameters, so it is the natural form for a two-index lookup."
    },
    {
      title: "A deep copy that survives self-assignment",
      level: 3,
      prompt: "Write a small `Buffer` class that owns an `int` array. Give it a copy constructor and a safe assignment, then copy one object, change the copy, and assign an object to itself.",
      hint: "Allocate the new block first, copy, then delete the old block, and test `this == &other` at the top.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Buffer {\nprivate:\n    int* data;\n    int n;\npublic:\n    Buffer(int size) : data(new int[size]), n(size) {\n        for (int i = 0; i < n; i++) data[i] = 0;\n    }\n    Buffer(const Buffer& other) : data(new int[other.n]), n(other.n) {\n        for (int i = 0; i < n; i++) data[i] = other.data[i];\n    }\n    Buffer& operator=(const Buffer& other) {\n        if (this == &other) return *this;\n        int* fresh = new int[other.n];\n        for (int i = 0; i < other.n; i++) fresh[i] = other.data[i];\n        delete[] data;\n        data = fresh;\n        n = other.n;\n        return *this;\n    }\n    ~Buffer() { delete[] data; }\n    int& operator[](int i) { return data[i]; }\n    int size() const { return n; }\n};\n\nint main() {\n    Buffer a(2);\n    a[0] = 1;\n    a[1] = 2;\n\n    Buffer b = a;\n    b[0] = 8;\n\n    a = a;\n    cout << a[0] << \" \" << a[1] << \" \" << b[0] << endl;\n    return 0;\n}",
      output: "1 2 8",
      explain: "The copy owns its own block, so changing `b` leaves `a` alone. Self-assignment returns before any delete, so nothing is freed twice."
    },
    {
      title: "Sort with operator<",
      level: 2,
      prompt: "Write a `Player` class with a name and a score, an `operator<` that compares scores, and print the players in ascending score order using `std::sort`.",
      hint: "Include `<algorithm>` and `<vector>`. `sort` needs a strict order, so a tie returns false.",
      solution: "#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Player {\nprivate:\n    string name;\n    int score;\npublic:\n    Player(string n, int s) : name(n), score(s) {}\n    bool operator<(const Player& other) const { return score < other.score; }\n    string getName() const { return name; }\n    int getScore() const { return score; }\n};\n\nint main() {\n    vector<Player> players;\n    players.push_back(Player(\"Ada\", 88));\n    players.push_back(Player(\"Alan\", 96));\n    players.push_back(Player(\"Grace\", 91));\n\n    sort(players.begin(), players.end());\n    for (const Player& p : players) cout << p.getName() << \" \" << p.getScore() << endl;\n    return 0;\n}",
      output: "Ada 88\nGrace 91\nAlan 96",
      explain: "`sort` uses only `operator<`. A comparison that returns true for equal values breaks the ordering, so `<` must be strict."
    }
  ],
  quiz: [
    {
      q: "Which operator must be a non-member function?",
      options: ["`operator+`", "`operator[]`", "`operator<<` for `ostream`", "`operator==`"],
      answer: 2,
      explain: "The left operand of `cout << x` is an `ostream`, so the function cannot be a member of your class."
    },
    {
      q: "What does `operator<<` return?",
      options: ["`void`", "The object that was printed", "The stream, `ostream&`", "An `int` status"],
      answer: 2,
      explain: "Returning the stream is what makes `cout << a << b` work."
    },
    {
      q: "What tells the compiler that `operator++(int)` is the postfix form?",
      options: ["The `int` parameter", "The return type", "The `const` keyword", "Nothing; it guesses"],
      answer: 0,
      explain: "The unused `int` parameter exists only to distinguish the two forms."
    },
    {
      q: "A class owns a `new[]` buffer and has no copy constructor. What goes wrong?",
      options: ["Nothing", "Two objects share one buffer and it is freed twice", "The program will not compile", "The buffer is never freed"],
      answer: 1,
      explain: "The default copy copies the pointer. Both destructors then free the same memory."
    },
    {
      q: "Why does copy assignment start with `if (this == &other) return *this;`?",
      options: ["For speed only", "To avoid freeing the memory it is about to read", "To satisfy the compiler", "To copy the pointer"],
      answer: 1,
      explain: "Without the guard, `a = a` would delete the buffer before copying from it."
    },
    {
      q: "When is overloading `+` a bad idea?",
      options: ["When the class is a template", "When the meaning is not obvious to a reader", "When the class is large", "When the operator is used with `double`"],
      answer: 1,
      explain: "An operator is syntax. If its meaning surprises the reader, use a named method instead."
    }
  ]
});
