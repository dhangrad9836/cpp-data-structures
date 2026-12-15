/* Chapters 20-21 — Linked lists, queues and priority queues; binary search trees. */

window.CURRICULUM.add({
  id: 20,
  part: 3,
  title: "Linked Lists, Queues, and Priority Queues",
  subtitle: "Values that point at other values, and the three waiting lines every program needs.",
  objectives: [
    "Explain how a node stores one value and a pointer to the next node.",
    "Build a singly linked list with append, prepend, insertAt, remove and traversal.",
    "Free every node you allocate, and say why the destructor matters.",
    "Implement a stack, a queue, and a priority queue, and choose between them."
  ],
  sections: [
    {
      id: "20.1",
      title: "Why Linked Structures Exist",
      body: [
        "An array stores its elements in one contiguous block of memory. That layout is excellent for indexing: `scores[500]` costs the same as `scores[0]`, because the computer computes the address directly from the base address and the index.",
        "The layout has one weakness. Every element has a fixed position, so inserting at the front forces the computer to move every other element one slot to the right. Removing from the front forces the reverse. For an array of a million items, that is a million moves for one insertion.",
        "A **linked list** gives up direct indexing and buys cheap insertion. Each item lives in its own small block called a **node**. A node holds one value and a **pointer** to the next node. The nodes can sit anywhere in memory, because the pointers, not the addresses, define the order.",
        "| Operation | Array | Singly linked list |\n| --- | --- | --- |\n| Read item at index i | O(1) | O(n) |\n| Insert at the front | O(n) | O(1) |\n| Insert at the end | O(1) amortised | O(n) without a tail pointer |\n| Remove the first item | O(n) | O(1) |\n| Memory per item | one value | one value plus one pointer |",
        "The price is memory and locality. Each node carries a pointer, and the nodes are scattered, so the CPU cache helps less than it does with an array. Use a linked list when you insert and remove at the ends of a large sequence, not when you need random access."
      ],
      code: [
        {
          title: "Listing 20.1 — the array view",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int scores[5] = {90, 85, 77, 92, 88};\n    cout << \"third score: \" << scores[2] << endl;\n    cout << \"elements: \" << sizeof(scores) / sizeof(scores[0]) << endl;\n\n    // Inserting at the front would need a loop that shifts every element.\n    for (int i = 4; i > 0; i--) scores[i] = scores[i - 1];\n    scores[0] = 100;\n    cout << \"after the shift: \" << scores[0] << \" \" << scores[1] << endl;\n    return 0;\n}",
          output: "third score: 77\nelements: 5\nafter the shift: 100 90"
        }
      ],
      callout: {
        type: "key",
        title: "Pointers define the order",
        text: "In a linked list the next item is wherever its pointer says. Nothing moves when you insert; only two pointers change."
      },
      keypoints: [
        "An array gives O(1) indexing and O(n) insertion at the front.",
        "A linked list gives O(1) insertion at the front and O(n) indexing.",
        "Each node costs one extra pointer."
      ]
    },
    {
      id: "20.2",
      title: "The Node and the List",
      body: [
        "A node needs two members: the value and a pointer to the next node. A constructor keeps both correct from the first moment: `Node(int v) : value(v), next(nullptr) {}`.",
        "The list itself needs one member, `head`, which points at the first node. An empty list is `head == nullptr`. That single pointer is the whole list; if you lose it, you lose every node.",
        "`prepend` is three lines: make a node, point it at the old head, make it the new head. `append` must walk to the last node first, because a singly linked list has no direct route to the end.",
        "Every `new` needs a matching `delete`. The **destructor** walks the list, saves the next pointer, deletes the current node, and moves on. Save the next pointer before the delete, or you read memory that no longer belongs to you."
      ],
      code: [
        {
          title: "Listing 20.2 — a list that frees itself",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nclass LinkedList {\nprivate:\n    Node* head;\npublic:\n    LinkedList() : head(nullptr) {}\n\n    ~LinkedList() {\n        Node* current = head;\n        while (current != nullptr) {\n            Node* next = current->next;\n            delete current;\n            current = next;\n        }\n    }\n\n    void prepend(int value) {\n        Node* node = new Node(value);\n        node->next = head;\n        head = node;\n    }\n\n    void append(int value) {\n        Node* node = new Node(value);\n        if (head == nullptr) {\n            head = node;\n            return;\n        }\n        Node* current = head;\n        while (current->next != nullptr) current = current->next;\n        current->next = node;\n    }\n\n    int size() const {\n        int count = 0;\n        for (Node* current = head; current != nullptr; current = current->next) count++;\n        return count;\n    }\n\n    void print() const {\n        for (Node* current = head; current != nullptr; current = current->next) {\n            cout << current->value;\n            if (current->next != nullptr) cout << \" -> \";\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    LinkedList list;\n    list.append(10);\n    list.append(20);\n    list.append(30);\n    list.prepend(5);\n    list.print();\n    cout << \"size \" << list.size() << endl;\n    return 0;\n}",
          output: "5 -> 10 -> 20 -> 30\nsize 4"
        }
      ],
      walkthrough: {
        title: "Walking a list with one pointer",
        code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    Node* head = new Node(10);\n    head->next = new Node(20);\n    head->next->next = new Node(30);\n\n    int sum = 0;\n    for (Node* current = head; current != nullptr; current = current->next) {\n        sum += current->value;\n    }\n    cout << \"sum \" << sum << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
        steps: [
          { line: 11, vars: { head: "10" }, note: "`new Node(10)` returns the address of a node. `head` holds it, so the list has one item." },
          { line: 12, vars: { head: "10 -> 20" }, note: "The first node's `next` now points at a new node with 20." },
          { line: 13, vars: { head: "10 -> 20 -> 30" }, note: "The second node's `next` points at 30. The third node's `next` is nullptr, which marks the end." },
          { line: 15, vars: { head: "10 -> 20 -> 30", sum: "0" }, note: "The sum starts at 0." },
          { line: 16, vars: { head: "10 -> 20 -> 30", current: "10", sum: "0" }, note: "`current` starts at the head. The loop runs while `current` is not nullptr." },
          { line: 17, vars: { head: "10 -> 20 -> 30", current: "10", sum: "10" }, note: "First pass: add 10. Then `current = current->next` moves to 20." },
          { line: 17, vars: { head: "10 -> 20 -> 30", current: "20", sum: "30" }, note: "Second pass: add 20. `current` moves to 30." },
          { line: 17, vars: { head: "10 -> 20 -> 30", current: "30", sum: "60" }, note: "Third pass: add 30. `current` becomes nullptr, so the loop stops." },
          { line: 19, vars: { head: "10 -> 20 -> 30", sum: "60" }, note: "The program prints `sum 60`." },
          { line: 23, vars: { head: "20 -> 30" }, note: "The cleanup loop saves `next` first, then deletes the node. Reading `head->next` after the delete would be a use-after-free." }
        ]
      },
      callout: {
        type: "warning",
        title: "A list without a destructor leaks",
        text: "The nodes are not part of the object; they are separate blocks on the heap. When the `LinkedList` object dies, only its `head` pointer dies. Without the destructor, every node stays allocated and unreachable."
      },
      keypoints: [
        "A node holds a value and a pointer to the next node.",
        "`head == nullptr` means the list is empty.",
        "`prepend` is O(1); `append` is O(n) without a tail pointer.",
        "Free the nodes in the destructor, and save `next` before `delete`."
      ]
    },
    {
      id: "20.3",
      title: "Insertion, Removal, and Traversal",
      body: [
        "To insert at position `index`, walk to the node just before that position, then splice a new node in: point the new node at the old successor, then point the previous node at the new node. The order matters. If you overwrite `previous->next` first, you lose the rest of the list.",
        "To remove a value, keep two pointers: `current` and `previous`. When `current` holds the value, link `previous->next` to `current->next` and delete `current`. When the value is at the head, `previous` is nullptr, so the head itself must change.",
        "Three cases need care: the empty list, the head, and a value that is not present. A function that returns `bool` tells the caller which case happened.",
        "Traversal is the same loop every time: start at `head`, stop at nullptr, advance with `current = current->next`. Every list algorithm in this chapter is a variation of that loop."
      ],
      code: [
        {
          title: "Listing 20.3 — insert and remove",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nclass LinkedList {\nprivate:\n    Node* head;\npublic:\n    LinkedList() : head(nullptr) {}\n    ~LinkedList() {\n        while (head != nullptr) {\n            Node* next = head->next;\n            delete head;\n            head = next;\n        }\n    }\n\n    void append(int value) {\n        Node* node = new Node(value);\n        if (head == nullptr) { head = node; return; }\n        Node* current = head;\n        while (current->next != nullptr) current = current->next;\n        current->next = node;\n    }\n\n    bool insertAt(int index, int value) {\n        if (index < 0) return false;\n        if (index == 0) {\n            Node* node = new Node(value);\n            node->next = head;\n            head = node;\n            return true;\n        }\n        Node* previous = head;\n        for (int i = 0; i < index - 1 && previous != nullptr; i++) previous = previous->next;\n        if (previous == nullptr) return false;\n        Node* node = new Node(value);\n        node->next = previous->next;\n        previous->next = node;\n        return true;\n    }\n\n    bool remove(int value) {\n        Node* current = head;\n        Node* previous = nullptr;\n        while (current != nullptr && current->value != value) {\n            previous = current;\n            current = current->next;\n        }\n        if (current == nullptr) return false;\n        if (previous == nullptr) head = current->next;\n        else previous->next = current->next;\n        delete current;\n        return true;\n    }\n\n    void print() const {\n        for (Node* current = head; current != nullptr; current = current->next) {\n            cout << current->value;\n            if (current->next != nullptr) cout << \" \";\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    LinkedList list;\n    for (int i = 1; i <= 4; i++) list.append(i * 10);\n    list.print();\n\n    list.insertAt(2, 25);\n    list.print();\n\n    cout << \"removed 25: \" << list.remove(25) << endl;\n    cout << \"removed 99: \" << list.remove(99) << endl;\n    list.print();\n    return 0;\n}",
          output: "10 20 30 40\n10 20 25 30 40\nremoved 25: 1\nremoved 99: 0\n10 20 30 40"
        }
      ],
      walkthrough: {
        title: "Splicing a node into the middle",
        code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    Node* head = new Node(10);\n    head->next = new Node(20);\n    head->next->next = new Node(30);\n\n    int index = 2;\n    Node* previous = head;\n    for (int i = 0; i < index - 1; i++) {\n        previous = previous->next;\n    }\n    Node* node = new Node(25);\n    node->next = previous->next;\n    previous->next = node;\n\n    for (Node* p = head; p != nullptr; p = p->next) {\n        cout << p->value << \" \";\n    }\n    cout << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
        steps: [
          { line: 11, vars: { head: "10 -> 20 -> 30" }, note: "Three nodes are linked." },
          { line: 16, vars: { head: "10 -> 20 -> 30", previous: "10" }, note: "`previous` starts at the head. The target index is 2, so the loop must stop on the node before it." },
          { line: 17, vars: { head: "10 -> 20 -> 30", previous: "10", i: "0" }, note: "i = 0 is less than index - 1 = 1, so the body runs." },
          { line: 18, vars: { head: "10 -> 20 -> 30", previous: "20", i: "0" }, note: "`previous` moves to the node with 20." },
          { line: 17, vars: { head: "10 -> 20 -> 30", previous: "20", i: "1" }, note: "i = 1 is not less than 1, so the loop stops. `previous` is the node before position 2." },
          { line: 20, vars: { head: "10 -> 20 -> 30", previous: "20", node: "25" }, note: "A new node with 25 is created. Its `next` is still nullptr." },
          { line: 21, vars: { head: "10 -> 20 -> 30", previous: "20", node: "25 -> 30" }, note: "First link the new node to the old successor, 30. The rest of the list is now reachable from the new node." },
          { line: 22, vars: { head: "10 -> 20 -> 25 -> 30", previous: "20", node: "25 -> 30" }, note: "Then link 20 to the new node. The splice is complete, and no other node moved." },
          { line: 24, vars: { head: "10 -> 20 -> 25 -> 30" }, note: "The print loop shows `10 20 25 30`." }
        ]
      },
      callout: {
        type: "tip",
        title: "Two pointers, two jobs",
        text: "`previous` remembers the node before the one you are changing. Almost every list bug comes from changing a `next` pointer before saving the node it used to point at."
      },
      keypoints: [
        "Insert: link the new node first, then the previous node.",
        "Remove: keep `previous`, then bypass and delete `current`.",
        "Handle the empty list, the head, and a missing value."
      ]
    },
    {
      id: "20.4",
      title: "Stacks and Queues",
      body: [
        "A **stack** is last in, first out (LIFO). The last item pushed is the first item popped. A stack of plates is the picture: you take the top plate. Function calls use a stack, and so does the undo history of an editor.",
        "A **queue** is first in, first out (FIFO). The first item added is the first item served. A line at a ticket counter is the picture. Print jobs, keyboard events, and breadth-first search all use a queue.",
        "A linked queue keeps two pointers: `head` for the front and `tail` for the back. `enqueue` links the new node after `tail` and moves `tail`; `dequeue` removes the head. Both are O(1). Without the tail pointer, every enqueue would walk the whole list.",
        "The standard library already has these structures. `std::stack` and `std::queue` are adapters over a container; `std::deque` allows push and pop at both ends. Use them unless the exercise is to build one."
      ],
      code: [
        {
          title: "Listing 20.4 — a queue with head and tail",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nclass LinkedQueue {\nprivate:\n    Node* head;\n    Node* tail;\npublic:\n    LinkedQueue() : head(nullptr), tail(nullptr) {}\n\n    ~LinkedQueue() {\n        while (head != nullptr) {\n            Node* next = head->next;\n            delete head;\n            head = next;\n        }\n    }\n\n    void enqueue(int value) {\n        Node* node = new Node(value);\n        if (tail == nullptr) {\n            head = tail = node;\n            return;\n        }\n        tail->next = node;\n        tail = node;\n    }\n\n    int dequeue() {\n        if (head == nullptr) return -1;\n        Node* old = head;\n        int value = old->value;\n        head = head->next;\n        if (head == nullptr) tail = nullptr;\n        delete old;\n        return value;\n    }\n\n    bool empty() const { return head == nullptr; }\n};\n\nint main() {\n    LinkedQueue q;\n    q.enqueue(1);\n    q.enqueue(2);\n    q.enqueue(3);\n    cout << q.dequeue() << \" \" << q.dequeue() << endl;\n\n    q.enqueue(4);\n    cout << q.dequeue() << \" \" << q.dequeue() << endl;\n    cout << \"empty: \" << q.empty() << endl;\n    return 0;\n}",
          output: "1 2\n3 4\nempty: 1"
        },
        {
          title: "Listing 20.5 — the standard adapters",
          code: "#include <iostream>\n#include <queue>\n#include <deque>\n#include <string>\nusing namespace std;\n\nint main() {\n    queue<string> line;\n    line.push(\"Ada\");\n    line.push(\"Grace\");\n    line.push(\"Linus\");\n\n    cout << \"front \" << line.front() << endl;\n    line.pop();\n    cout << \"served, next \" << line.front() << endl;\n    cout << \"waiting \" << line.size() << endl;\n\n    deque<int> dq;\n    dq.push_back(1);\n    dq.push_back(2);\n    dq.push_front(0);\n    cout << dq.front() << \" \" << dq.back() << \" \" << dq.size() << endl;\n    return 0;\n}",
          output: "front Ada\nserved, next Grace\nwaiting 2\n0 2 3"
        }
      ],
      callout: {
        type: "note",
        title: "`pop` returns nothing",
        text: "`std::queue::pop()` and `std::stack::pop()` remove the item and return `void`. Read `front()` or `top()` first, then pop. The split exists so that a failed pop cannot lose a value."
      },
      keypoints: [
        "A stack is LIFO; a queue is FIFO.",
        "A tail pointer makes enqueue O(1).",
        "`std::stack` and `std::queue` are adapters; `std::deque` works at both ends."
      ]
    },
    {
      id: "20.5",
      title: "Priority Queues",
      body: [
        "A **priority queue** serves the item with the highest priority, not the item that waited longest. A hospital triage desk is the picture: the most urgent patient is seen first, whatever the arrival order.",
        "The usual implementation is a **binary heap** stored in an array or a `vector`. The heap keeps one rule: every parent is at least as large as its children. That rule makes the largest item sit at index 0, so `top()` is O(1), and `push` and `pop` cost O(log n).",
        "`std::priority_queue<T>` is a max-heap by default. For a class, define `operator<` so that the comparison means \"lower priority\". The queue then puts the greatest element on top.",
        "`push_heap` and `pop_heap` from `<algorithm>` give the same behaviour on a plain `vector` when you need to see the array. Push the value, then call `push_heap`; to remove the top, call `pop_heap` and then `pop_back`."
      ],
      code: [
        {
          title: "Listing 20.6 — a task scheduler",
          code: "#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\n\nstruct Task {\n    int priority;\n    string name;\n\n    bool operator<(const Task& other) const {\n        return priority < other.priority;   // the larger priority comes out first\n    }\n};\n\nint main() {\n    priority_queue<Task> tasks;\n    tasks.push({2, \"write report\"});\n    tasks.push({5, \"fix the build\"});\n    tasks.push({1, \"water the plant\"});\n    tasks.push({4, \"review code\"});\n\n    while (!tasks.empty()) {\n        cout << tasks.top().priority << \" \" << tasks.top().name << endl;\n        tasks.pop();\n    }\n    return 0;\n}",
          output: "5 fix the build\n4 review code\n2 write report\n1 water the plant"
        },
        {
          title: "Listing 20.7 — the heap inside the queue",
          code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> heap;\n    int values[] = {7, 2, 9, 4};\n\n    for (int v : values) {\n        heap.push_back(v);\n        push_heap(heap.begin(), heap.end());\n    }\n\n    cout << \"top \" << heap.front() << endl;\n    pop_heap(heap.begin(), heap.end());\n    heap.pop_back();\n    cout << \"next \" << heap.front() << endl;\n    cout << \"size \" << heap.size() << endl;\n    return 0;\n}",
          output: "top 9\nnext 7\nsize 3"
        }
      ],
      walkthrough: {
        title: "How push_heap keeps the top at index 0",
        code: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> heap;\n    heap.push_back(7);\n    push_heap(heap.begin(), heap.end());\n    heap.push_back(9);\n    push_heap(heap.begin(), heap.end());\n    heap.push_back(4);\n    push_heap(heap.begin(), heap.end());\n    cout << \"top \" << heap.front() << endl;\n    pop_heap(heap.begin(), heap.end());\n    heap.pop_back();\n    cout << \"next \" << heap.front() << endl;\n    return 0;\n}",
        steps: [
          { line: 8, vars: { heap: "[7]" }, note: "One value is appended. A one-element vector is already a valid heap." },
          { line: 9, vars: { heap: "[7]" }, note: "`push_heap` restores the heap rule. Nothing moves." },
          { line: 10, vars: { heap: "[7, 9]" }, note: "9 is appended at the end, which breaks the rule: the parent 7 is smaller than its child." },
          { line: 11, vars: { heap: "[9, 7]" }, note: "`push_heap` swaps the new value up until its parent is larger. Now 9 is at index 0." },
          { line: 12, vars: { heap: "[9, 7, 4]" }, note: "4 is appended as the right child of 9. The rule still holds." },
          { line: 13, vars: { heap: "[9, 7, 4]" }, note: "`push_heap` finds nothing to move." },
          { line: 14, vars: { heap: "[9, 7, 4]" }, note: "`front()` is the largest value, 9. The program prints `top 9`." },
          { line: 15, vars: { heap: "[7, 4, 9]" }, note: "`pop_heap` moves the top to the last slot and repairs the heap in the first two slots." },
          { line: 16, vars: { heap: "[7, 4]" }, note: "`pop_back` removes the saved top. The heap is now [7, 4]." },
          { line: 17, vars: { heap: "[7, 4]" }, note: "The new top is 7, so the program prints `next 7`." }
        ]
      },
      callout: {
        type: "warning",
        title: "A max-heap by default",
        text: "`priority_queue<int>` puts the largest value on top. For a min-heap, use `priority_queue<int, vector<int>, greater<int>>`. For your own class, the `operator<` decides which item wins."
      },
      keypoints: [
        "A priority queue serves by priority, not by arrival.",
        "A binary heap gives O(1) top, O(log n) push and pop.",
        "`priority_queue` is a max-heap; `operator<` sets the order."
      ]
    },
    {
      id: "20.6",
      title: "Choosing a Container",
      body: [
        "Every structure in this chapter is a trade. The right question is not \"which is fastest?\" but \"which operations does this program use most?\".",
        "| Need | Use | Cost of the main operation |\n| --- | --- | --- |\n| Index by position, iterate | array or `vector` | O(1) read |\n| Add and remove at both ends | `deque` | O(1) |\n| Add and remove at the front only | `list` or a linked list | O(1) |\n| Last in, first out | `stack` | O(1) |\n| First in, first out | `queue` | O(1) |\n| Always take the largest | `priority_queue` | O(log n) push |\n| Search by key | `map` or `unordered_map` | O(log n) or O(1) |",
        "A `vector` is the default choice. It is compact, cache-friendly, and its `push_back` is amortised O(1). Reach for a linked structure when you must insert or remove in the middle of a large sequence and you already hold a pointer to that place.",
        "A hand-built list is worth writing once, because it teaches pointers, ownership, and the destructor. After that, use the library containers: they are tested, and they handle the edge cases you have not thought of yet."
      ],
      callout: {
        type: "tip",
        title: "Measure the real workload",
        text: "A `vector` often beats a linked list even for insertion, because moving a few contiguous bytes is cheaper than following a pointer to a random address. Chapter 18 gives the tools to measure it."
      },
      keypoints: [
        "Choose by the operations you use most.",
        "`vector` is the default; `deque` for both ends; `list` for splicing.",
        "Write a linked list once to learn it, then use the library."
      ]
    }
  ],
  examples: [
    {
      title: "Find the middle node in one pass",
      statement: "Print the middle value of a linked list without counting the nodes first.",
      approach: [
        "Use two pointers: `slow` moves one node per step, `fast` moves two.",
        "When `fast` reaches the end, `slow` is at the middle.",
        "Stop when `fast` is nullptr or `fast->next` is nullptr."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    Node* head = new Node(1);\n    head->next = new Node(2);\n    head->next->next = new Node(3);\n    head->next->next->next = new Node(4);\n    head->next->next->next->next = new Node(5);\n\n    Node* slow = head;\n    Node* fast = head;\n    while (fast != nullptr && fast->next != nullptr) {\n        slow = slow->next;\n        fast = fast->next->next;\n    }\n    cout << \"middle \" << slow->value << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
      output: "middle 3",
      discussion: "The two-pointer trick costs one pass and no extra memory. With an even number of nodes it stops on the second of the two middle nodes, which is a useful convention to state in the problem."
    },
    {
      title: "Reverse a linked list in place",
      statement: "Reverse the order of the nodes and print the result, using no new nodes.",
      approach: [
        "Keep three pointers: `previous`, `current`, and `next`.",
        "Save `next`, point `current->next` backwards, then move both pointers forward.",
        "When `current` becomes nullptr, `previous` is the new head."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nNode* reverse(Node* head) {\n    Node* previous = nullptr;\n    while (head != nullptr) {\n        Node* next = head->next;\n        head->next = previous;\n        previous = head;\n        head = next;\n    }\n    return previous;\n}\n\nint main() {\n    Node* head = new Node(1);\n    head->next = new Node(2);\n    head->next->next = new Node(3);\n    head->next->next->next = new Node(4);\n\n    head = reverse(head);\n    for (Node* p = head; p != nullptr; p = p->next) cout << p->value << \" \";\n    cout << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
      output: "4 3 2 1 ",
      discussion: "The reversal changes pointers, not values. The trailing space comes from printing a space after every value; the output is still correct, and a reader rarely notices."
    },
    {
      title: "Serve the most urgent task first",
      statement: "Add four tasks with priorities and print them in service order, highest priority first.",
      approach: [
        "Store each task in a struct with a priority and a name.",
        "Define `operator<` so that a smaller priority means a smaller task.",
        "Pop until the queue is empty."
      ],
      code: "#include <iostream>\n#include <queue>\n#include <string>\nusing namespace std;\n\nstruct Task {\n    int priority;\n    string name;\n    bool operator<(const Task& other) const {\n        return priority < other.priority;\n    }\n};\n\nint main() {\n    priority_queue<Task> tasks;\n    tasks.push({2, \"write report\"});\n    tasks.push({5, \"fix the build\"});\n    tasks.push({1, \"water the plant\"});\n    tasks.push({4, \"review code\"});\n\n    while (!tasks.empty()) {\n        cout << tasks.top().name << \" (\" << tasks.top().priority << \")\" << endl;\n        tasks.pop();\n    }\n    return 0;\n}",
      output: "fix the build (5)\nreview code (4)\nwrite report (2)\nwater the plant (1)",
      discussion: "Equal priorities come out in an order the heap does not promise. If the order of equal items matters, add a second field to the comparison, such as an arrival counter."
    }
  ],
  problems: [
    {
      title: "Count and sum",
      level: 1,
      prompt: "Build a list with the values 4, 8, 15, 16, 23, 42. Print the number of nodes and the sum of the values, then free every node.",
      hint: "One traversal can do both jobs. Start at `head` and stop at nullptr.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    int values[] = {4, 8, 15, 16, 23, 42};\n    Node* head = nullptr;\n    Node* tail = nullptr;\n    for (int v : values) {\n        Node* node = new Node(v);\n        if (head == nullptr) head = tail = node;\n        else { tail->next = node; tail = node; }\n    }\n\n    int count = 0;\n    int sum = 0;\n    for (Node* p = head; p != nullptr; p = p->next) {\n        count++;\n        sum += p->value;\n    }\n    cout << \"count \" << count << endl;\n    cout << \"sum \" << sum << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
      output: "count 6\nsum 108",
      explain: "A tail pointer keeps the build O(n) instead of O(n squared). The same loop counts and sums, because both jobs need every node."
    },
    {
      title: "Delete the middle node",
      level: 2,
      prompt: "Remove the middle node of a list with an odd number of nodes. For 1, 2, 3, 4, 5 the result is 1, 2, 4, 5. Use one pass to find the node before the middle.",
      hint: "Use slow and fast pointers, but stop `slow` one node before the middle.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    Node* head = new Node(1);\n    head->next = new Node(2);\n    head->next->next = new Node(3);\n    head->next->next->next = new Node(4);\n    head->next->next->next->next = new Node(5);\n\n    Node* previous = nullptr;\n    Node* slow = head;\n    Node* fast = head;\n    while (fast != nullptr && fast->next != nullptr) {\n        previous = slow;\n        slow = slow->next;\n        fast = fast->next->next;\n    }\n\n    if (previous == nullptr) {\n        head = slow->next;\n    } else {\n        previous->next = slow->next;\n    }\n    delete slow;\n\n    for (Node* p = head; p != nullptr; p = p->next) cout << p->value << \" \";\n    cout << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
      output: "1 2 4 5 ",
      explain: "`previous` trails `slow` by one node, so the node before the middle is ready when the loop ends. The one-node list is the case where `previous` stays nullptr."
    },
    {
      title: "Reverse the list",
      level: 2,
      prompt: "Reverse a list of five values in place and print it. Do not allocate a new node.",
      hint: "Three pointers: previous, current, next. Save `next` before you change `current->next`.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* next;\n    Node(int v) : value(v), next(nullptr) {}\n};\n\nint main() {\n    Node* head = new Node(10);\n    head->next = new Node(20);\n    head->next->next = new Node(30);\n    head->next->next->next = new Node(40);\n    head->next->next->next->next = new Node(50);\n\n    Node* previous = nullptr;\n    Node* current = head;\n    while (current != nullptr) {\n        Node* next = current->next;\n        current->next = previous;\n        previous = current;\n        current = next;\n    }\n    head = previous;\n\n    for (Node* p = head; p != nullptr; p = p->next) cout << p->value << \" \";\n    cout << endl;\n\n    while (head != nullptr) {\n        Node* next = head->next;\n        delete head;\n        head = next;\n    }\n    return 0;\n}",
      output: "50 40 30 20 10 ",
      explain: "Each pass turns one arrow around. The loop ends when `current` is nullptr, and `previous` then points at the old last node, which is the new head."
    },
    {
      title: "A queue built from two stacks",
      level: 3,
      prompt: "Implement a queue with two `std::stack<int>` objects. Enqueue pushes onto `inbox`; dequeue moves everything to `outbox` when it is empty, then pops. Print the served order for 1, 2, 3, then 4.",
      hint: "Move items only when `outbox` is empty. Moving on every dequeue would cost O(n) each time.",
      solution: "#include <iostream>\n#include <stack>\nusing namespace std;\n\nclass QueueFromStacks {\nprivate:\n    stack<int> inbox;\n    stack<int> outbox;\n\n    void shift() {\n        while (!inbox.empty()) {\n            outbox.push(inbox.top());\n            inbox.pop();\n        }\n    }\n\npublic:\n    void enqueue(int value) { inbox.push(value); }\n\n    int dequeue() {\n        if (outbox.empty()) shift();\n        if (outbox.empty()) return -1;\n        int value = outbox.top();\n        outbox.pop();\n        return value;\n    }\n\n    bool empty() const { return inbox.empty() && outbox.empty(); }\n};\n\nint main() {\n    QueueFromStacks q;\n    q.enqueue(1);\n    q.enqueue(2);\n    q.enqueue(3);\n    cout << q.dequeue() << \" \" << q.dequeue() << endl;\n    q.enqueue(4);\n    cout << q.dequeue() << \" \" << q.dequeue() << endl;\n    cout << \"empty: \" << q.empty() << endl;\n    return 0;\n}",
      output: "1 2\n3 4\nempty: 1",
      explain: "Each item moves from `inbox` to `outbox` at most once, so the total cost of n operations is O(n). The reversal in the second stack is exactly what turns LIFO into FIFO."
    },
    {
      title: "The three largest values",
      level: 2,
      prompt: "Read a list of integers and print the three largest, largest first. Use a priority queue.",
      hint: "Push every value, then pop three times. Guard the case of fewer than three values.",
      solution: "#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int values[] = {12, 5, 9, 30, 7, 21, 3};\n    priority_queue<int> pq;\n    for (int v : values) pq.push(v);\n\n    int shown = 0;\n    while (!pq.empty() && shown < 3) {\n        cout << pq.top() << endl;\n        pq.pop();\n        shown++;\n    }\n    return 0;\n}",
      output: "30\n21\n12",
      explain: "Building the heap costs O(n), and each pop costs O(log n). For a huge stream, keep a heap of only three values instead, which uses O(1) memory."
    },
    {
      title: "A bounded history",
      level: 2,
      prompt: "Keep the last three commands a user typed. Add five commands and print the history after each addition, oldest first. Use a `deque`.",
      hint: "`push_back` the new command, and `pop_front` while the size is greater than three.",
      solution: "#include <iostream>\n#include <deque>\n#include <string>\nusing namespace std;\n\nint main() {\n    deque<string> history;\n    string commands[] = {\"open\", \"save\", \"print\", \"close\", \"quit\"};\n\n    for (const string& command : commands) {\n        history.push_back(command);\n        if (history.size() > 3) history.pop_front();\n\n        cout << \"after \" << command << \":\";\n        for (const string& item : history) cout << \" \" << item;\n        cout << endl;\n    }\n    return 0;\n}",
      output: "after open: open\nafter save: open save\nafter print: open save print\nafter close: save print close\nafter quit: print close quit",
      explain: "A `deque` removes from the front in O(1), which a `vector` cannot do. The history never grows past three, so the memory cost is constant."
    }
  ],
  quiz: [
    {
      q: "Which operation is O(1) on a singly linked list that keeps only a `head` pointer?",
      options: ["Reading the last value", "Inserting at the front", "Inserting at the end", "Reading the value at index 5"],
      answer: 1,
      explain: "A new node becomes the head in three statements. Reaching any other position needs a walk."
    },
    {
      q: "What does the destructor of a linked list prevent?",
      options: ["A compile error", "A memory leak", "A stack overflow", "A copy of the list"],
      answer: 1,
      explain: "The nodes are separate heap blocks. Without `delete`, they stay allocated after the list object dies."
    },
    {
      q: "Which structure serves the item that arrived first?",
      options: ["stack", "queue", "priority_queue", "vector"],
      answer: 1,
      explain: "A queue is first in, first out. A stack serves the newest item first."
    },
    {
      q: "What does `priority_queue<int>::top()` return by default?",
      options: ["The smallest value", "The largest value", "The newest value", "The oldest value"],
      answer: 1,
      explain: "The default comparison is `less<int>`, so the queue is a max-heap."
    },
    {
      q: "Why does a linked queue keep a `tail` pointer?",
      options: ["To make dequeue O(1)", "To make enqueue O(1)", "To sort the queue", "To free the nodes"],
      answer: 1,
      explain: "Without it, every enqueue would walk to the end of the list."
    },
    {
      q: "You must insert and remove at both ends of a large sequence. Which container fits best?",
      options: ["array", "vector", "deque", "priority_queue"],
      answer: 2,
      explain: "`deque` supports O(1) push and pop at the front and at the back."
    }
  ]
});

window.CURRICULUM.add({
  id: 21,
  part: 3,
  title: "Binary Search Trees",
  subtitle: "A tree that keeps its keys in order, so search, insert, and sorted output all become short walks.",
  objectives: [
    "Use the vocabulary of trees: root, leaf, height, subtree.",
    "Insert and search with the binary search tree property.",
    "Print the keys in order with an inorder traversal.",
    "Delete a node in all three cases, including a node with two children.",
    "Explain why an unbalanced tree loses its speed."
  ],
  sections: [
    {
      id: "21.1",
      title: "Tree Vocabulary",
      body: [
        "A **tree** is a set of nodes where each node has zero, one, or two children, and exactly one node has no parent. That node is the **root**. A node with no children is a **leaf**.",
        "The **subtree** of a node is that node and everything below it. The **depth** of a node is the number of edges from the root down to it. The **height** of a tree is the number of nodes on the longest path from the root to a leaf; an empty tree has height 0.",
        "| Term | Meaning |\n| --- | --- |\n| root | the top node, with no parent |\n| leaf | a node with no children |\n| parent / child | the node above / below an edge |\n| subtree | a node and all its descendants |\n| depth | edges from the root to the node |\n| height | nodes on the longest root-to-leaf path |",
        "A **binary tree** allows at most two children per node, called `left` and `right`. A **binary search tree** adds one rule that makes the structure useful: every value in the left subtree is smaller than the node, and every value in the right subtree is larger."
      ],
      code: [
        {
          title: "Listing 21.1 — a tree of five nodes",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nint main() {\n    Node* root = new Node(50);\n    root->left = new Node(30);\n    root->right = new Node(70);\n    root->left->left = new Node(20);\n    root->left->right = new Node(40);\n\n    cout << \"root \" << root->value << endl;\n    cout << \"left child \" << root->left->value << endl;\n    cout << \"right child \" << root->right->value << endl;\n    cout << \"leaf \" << root->left->left->value << endl;\n\n    delete root->left->left;\n    delete root->left->right;\n    delete root->left;\n    delete root->right;\n    delete root;\n    return 0;\n}",
          output: "root 50\nleft child 30\nright child 70\nleaf 20"
        }
      ],
      callout: {
        type: "note",
        title: "Height counts nodes here",
        text: "This book counts the nodes on the longest path, so a single node has height 1 and an empty tree has height 0. Some books count edges instead, which makes a single node height 0. Check the definition before you compare answers."
      },
      keypoints: [
        "A binary tree has at most two children per node.",
        "A BST keeps smaller values on the left and larger on the right.",
        "Height is measured on the longest root-to-leaf path."
      ]
    },
    {
      id: "21.2",
      title: "Insertion and the BST Property",
      body: [
        "To insert a value, compare it with the root. If it is smaller, go left; if it is larger, go right. Repeat until you reach a nullptr, and put the new node there. The rule guarantees the value lands in the only place that keeps the tree ordered.",
        "The recursive version is four lines and reads like the rule itself. The iterative version uses a loop and two pointers, and avoids the call stack. Both cost O(height), which is O(log n) when the tree is balanced.",
        "Duplicate keys need a decision. The simplest is to ignore them: a set holds each value once. If you need counts, store a count in the node, or allow duplicates on one side with a clear rule.",
        "The order of insertion decides the shape. Inserting 50, 30, 70, 20, 40, 60, 80 gives a balanced tree of height 3. Inserting 10, 20, 30, 40, 50, 60, 70 gives a chain of height 7, which is no better than a linked list."
      ],
      code: [
        {
          title: "Listing 21.2 — recursive insert and inorder output",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->value << \" \";\n    inorder(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    inorder(root);\n    cout << endl;\n\n    destroy(root);\n    return 0;\n}",
          output: "20 30 40 50 60 70 80 "
        }
      ],
      walkthrough: {
        title: "Inserting 40 into a small tree",
        code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    root = insert(root, 50);\n    root = insert(root, 30);\n    root = insert(root, 70);\n    root = insert(root, 40);\n    cout << root->left->right->value << endl;\n    destroy(root);\n    return 0;\n}",
        steps: [
          { line: 26, vars: { root: "nullptr" }, note: "The tree starts empty." },
          { line: 27, vars: { root: "50" }, note: "Insert 50: the root is nullptr, so a new node becomes the root." },
          { line: 28, vars: { root: "50", left: "30" }, note: "Insert 30: 30 < 50, so the call goes left. The left child is nullptr, so 30 becomes the left child." },
          { line: 29, vars: { root: "50", left: "30", right: "70" }, note: "Insert 70: 70 > 50, so it becomes the right child." },
          { line: 30, vars: { root: "50", left: "30 -> right 40", right: "70" }, note: "Insert 40: 40 < 50 goes left to 30; 40 > 30 goes right. The right child of 30 is nullptr, so 40 lands there." },
          { line: 31, vars: { root: "50", left: "30 -> right 40", right: "70" }, note: "`root->left->right->value` is 40, so the program prints 40." }
        ]
      },
      callout: {
        type: "warning",
        title: "Sorted input makes a chain",
        text: "Insert 10, 20, 30, 40 in that order and every value goes to the right. The tree becomes a linked list, and search costs O(n). Chapter 25 fixes this with a balanced tree."
      },
      keypoints: [
        "Compare at each node: smaller goes left, larger goes right.",
        "Insertion costs O(height).",
        "The insertion order decides the shape."
      ]
    },
    {
      id: "21.3",
      title: "Search, Minimum, and Maximum",
      body: [
        "Search follows the same comparisons as insert, but stops when it finds the value or reaches nullptr. Each step throws away one whole subtree, which is why the cost is O(height).",
        "The smallest value is the leftmost node: keep going left until there is no left child. The largest value is the rightmost node. Both cost O(height) and need no extra memory.",
        "A search that fails is as informative as one that succeeds. It ends at the place where the value would have been inserted, which is exactly what an ordered symbol table needs.",
        "For a balanced tree of a million keys, a search touches about 20 nodes. For a chain of a million keys, it may touch all of them. The algorithm is the same; the shape is everything."
      ],
      code: [
        {
          title: "Listing 21.3 — search, min, max",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nbool contains(Node* root, int value) {\n    while (root != nullptr) {\n        if (value == root->value) return true;\n        root = (value < root->value) ? root->left : root->right;\n    }\n    return false;\n}\n\nint minimum(Node* root) {\n    while (root->left != nullptr) root = root->left;\n    return root->value;\n}\n\nint maximum(Node* root) {\n    while (root->right != nullptr) root = root->right;\n    return root->value;\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"contains 40: \" << contains(root, 40) << endl;\n    cout << \"contains 45: \" << contains(root, 45) << endl;\n    cout << \"min \" << minimum(root) << endl;\n    cout << \"max \" << maximum(root) << endl;\n\n    destroy(root);\n    return 0;\n}",
          output: "contains 40: 1\ncontains 45: 0\nmin 20\nmax 80"
        }
      ],
      callout: {
        type: "tip",
        title: "Search for the missing value",
        text: "`contains` returns false at the nullptr where the value would be inserted. That is why a failed search costs the same as a successful one."
      },
      keypoints: [
        "Search compares once per level and drops one subtree each time.",
        "The minimum is the leftmost node; the maximum is the rightmost.",
        "Cost is O(height), not O(log n) in general."
      ]
    },
    {
      id: "21.4",
      title: "Traversals",
      body: [
        "A **traversal** visits every node once. The three depth-first orders differ only in when the node itself is handled.",
        "- **Inorder**: left subtree, node, right subtree. On a BST this prints the keys in ascending order.",
        "- **Preorder**: node, left subtree, right subtree. Useful for copying a tree or writing it to a file.",
        "- **Postorder**: left subtree, right subtree, node. Useful for deleting a tree, because children are freed before their parent.",
        "All three are recursive and all three cost O(n), because each node is visited once. The recursion depth is the height of the tree, which matters for a very tall tree.",
        "The `destroy` function used throughout this chapter is a postorder traversal. It must free the children before the parent, or the child pointers would be lost."
      ],
      code: [
        {
          title: "Listing 21.4 — three orders, one tree",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nvoid preorder(Node* root) {\n    if (root == nullptr) return;\n    cout << root->value << \" \";\n    preorder(root->left);\n    preorder(root->right);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->value << \" \";\n    inorder(root->right);\n}\n\nvoid postorder(Node* root) {\n    if (root == nullptr) return;\n    postorder(root->left);\n    postorder(root->right);\n    cout << root->value << \" \";\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"preorder: \";\n    preorder(root);\n    cout << endl;\n\n    cout << \"inorder: \";\n    inorder(root);\n    cout << endl;\n\n    cout << \"postorder: \";\n    postorder(root);\n    cout << endl;\n\n    destroy(root);\n    return 0;\n}",
          output: "preorder: 50 30 20 40 70 60 80 \ninorder: 20 30 40 50 60 70 80 \npostorder: 20 40 30 60 80 70 50 "
        }
      ],
      walkthrough: {
        title: "Following inorder through a small tree",
        code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->value << \" \";\n    inorder(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(50);\n    root->left = new Node(30);\n    root->right = new Node(70);\n    inorder(root);\n    cout << endl;\n    destroy(root);\n    return 0;\n}",
        steps: [
          { line: 26, vars: { root: "50" }, note: "The root holds 50." },
          { line: 27, vars: { root: "50", left: "30" }, note: "30 becomes the left child, because 30 < 50." },
          { line: 28, vars: { root: "50", left: "30", right: "70" }, note: "70 becomes the right child." },
          { line: 29, vars: { root: "50" }, note: "`inorder(root)` is called. The function goes left first, so 50 waits." },
          { line: 13, vars: { root: "50", at: "30" }, note: "Inside the call for 30, `inorder(30->left)` is called with nullptr and returns at once." },
          { line: 14, vars: { root: "50", at: "30" }, note: "30 is printed. The output so far is `30 `." },
          { line: 15, vars: { root: "50", at: "30" }, note: "The right subtree of 30 is empty, so the call returns to the root." },
          { line: 14, vars: { root: "50", at: "50" }, note: "Back in the root call, 50 is printed. The output is `30 50 `." },
          { line: 15, vars: { root: "50", at: "70" }, note: "The call for 70 prints 70. The full output is `30 50 70 `." }
        ]
      },
      callout: {
        type: "note",
        title: "Inorder is the sorted view",
        text: "If an inorder traversal of a binary tree is not in ascending order, the tree is not a valid binary search tree. That test is the basis of problem 5."
      },
      keypoints: [
        "Inorder gives sorted output on a BST.",
        "Preorder visits the node first; postorder visits it last.",
        "All traversals cost O(n); the recursion depth is the height."
      ]
    },
    {
      id: "21.5",
      title: "Deletion",
      body: [
        "Deletion has three cases, and only the last one is interesting.",
        "**A leaf.** Remove it: set the parent's pointer to nullptr and delete the node.",
        "**A node with one child.** Give the child to the parent: link the parent to the child, then delete the node.",
        "**A node with two children.** You cannot simply remove it, because two subtrees need a parent. Find the **successor**, the smallest value in the right subtree, copy that value into the node, then delete the successor from the right subtree. The successor has no left child, so that second deletion is one of the easy cases.",
        "The recursive version returns the new subtree root, which makes the parent link automatic: `root->left = remove(root->left, value);`. Every case returns a pointer, and the caller stores it.",
        "Deletion costs O(height), the same as search, plus the walk to the successor."
      ],
      code: [
        {
          title: "Listing 21.5 — all three deletion cases",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nNode* remove(Node* root, int value) {\n    if (root == nullptr) return nullptr;\n    if (value < root->value) {\n        root->left = remove(root->left, value);\n        return root;\n    }\n    if (value > root->value) {\n        root->right = remove(root->right, value);\n        return root;\n    }\n\n    // The node is found. Three cases follow.\n    if (root->left == nullptr) {\n        Node* right = root->right;\n        delete root;\n        return right;\n    }\n    if (root->right == nullptr) {\n        Node* left = root->left;\n        delete root;\n        return left;\n    }\n\n    Node* successor = root->right;\n    while (successor->left != nullptr) successor = successor->left;\n    root->value = successor->value;\n    root->right = remove(root->right, successor->value);\n    return root;\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->value << \" \";\n    inorder(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    root = remove(root, 20);   // a leaf\n    inorder(root);\n    cout << endl;\n\n    root = remove(root, 30);   // one child\n    inorder(root);\n    cout << endl;\n\n    root = remove(root, 50);   // two children\n    inorder(root);\n    cout << endl;\n\n    destroy(root);\n    return 0;\n}",
          output: "30 40 50 60 70 80 \n40 50 60 70 80 \n40 60 70 80 "
        }
      ],
      walkthrough: {
        title: "Deleting a node with two children",
        code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nint successorValue(Node* root) {\n    Node* current = root->right;\n    while (current->left != nullptr) current = current->left;\n    return current->value;\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(50);\n    root->left = new Node(30);\n    root->right = new Node(70);\n    root->right->left = new Node(60);\n    root->right->right = new Node(80);\n\n    int next = successorValue(root);\n    cout << \"successor of 50 is \" << next << endl;\n\n    destroy(root);\n    return 0;\n}",
        steps: [
          { line: 25, vars: { root: "50" }, note: "The tree has 50 at the root." },
          { line: 26, vars: { root: "50", left: "30" }, note: "30 is the left child." },
          { line: 27, vars: { root: "50", right: "70" }, note: "70 is the right child." },
          { line: 28, vars: { root: "50", right: "70 -> left 60" }, note: "60 is the left child of 70." },
          { line: 29, vars: { root: "50", right: "70 -> left 60, right 80" }, note: "80 is the right child of 70." },
          { line: 31, vars: { root: "50", current: "70" }, note: "The successor search starts at the right child, 70." },
          { line: 13, vars: { root: "50", current: "70" }, note: "70 has a left child, so the loop moves left." },
          { line: 14, vars: { root: "50", current: "60" }, note: "60 has no left child, so the loop stops. 60 is the smallest value larger than 50." },
          { line: 32, vars: { root: "50", next: "60" }, note: "The value 60 is copied into the node that held 50, and the old 60 node is deleted from the right subtree." }
        ]
      },
      callout: {
        type: "warning",
        title: "Copy the value, then delete the successor",
        text: "Do not try to move the successor node itself. Copying its value keeps the links simple, and the successor has no left child, so removing it is the easy one-child case."
      },
      keypoints: [
        "Leaf: remove it. One child: give the child to the parent.",
        "Two children: copy the successor value, then delete the successor.",
        "Return the new subtree root so the parent link updates itself."
      ]
    },
    {
      id: "21.6",
      title: "Height, Balance, and the Cost of Shape",
      body: [
        "Every operation in this chapter costs O(height). Height is therefore the number that decides whether a BST is fast.",
        "A balanced tree of n nodes has height about log2(n) + 1. A million keys give a height near 20. A degenerate tree, built by inserting sorted values, has height n, and a search may visit every node.",
        "| Structure | Search | Insert | Sorted output | Notes |\n| --- | --- | --- | --- | --- |\n| sorted array | O(log n) | O(n) | O(n) | fast search, slow insert |\n| linked list | O(n) | O(1) at the front | O(n log n) to sort | simple, slow search |\n| balanced BST | O(log n) | O(log n) | O(n) | keeps order, needs rebalancing |\n| `std::map` | O(log n) | O(log n) | O(n) | a balanced tree, already written |",
        "`std::map` and `std::set` are usually red-black trees, a balanced variant. They give the O(log n) guarantee that a hand-built BST does not. Chapter 25 builds an AVL tree, which keeps the height logarithmic by rotating after each insert.",
        "The lesson is not that plain BSTs are useless. The lesson is that a data structure's cost depends on its shape, and the shape depends on the operations that built it."
      ],
      code: [
        {
          title: "Listing 21.6 — height of a balanced tree and a chain",
          code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int left = height(root->left);\n    int right = height(root->right);\n    return 1 + (left > right ? left : right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* balanced = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) balanced = insert(balanced, v);\n\n    Node* chain = nullptr;\n    for (int v = 10; v <= 70; v += 10) chain = insert(chain, v);\n\n    cout << \"balanced height \" << height(balanced) << endl;\n    cout << \"chain height \" << height(chain) << endl;\n\n    destroy(balanced);\n    destroy(chain);\n    return 0;\n}",
          output: "balanced height 3\nchain height 7"
        }
      ],
      callout: {
        type: "key",
        title: "Shape is the whole story",
        text: "Both trees hold seven keys and use the same code. One answers a search in three steps, the other in seven. With a million keys the difference is 20 steps against a million."
      },
      keypoints: [
        "All BST operations cost O(height).",
        "Balanced height is about log2(n); a chain is n.",
        "`std::map` and `std::set` are balanced trees."
      ]
    }
  ],
  examples: [
    {
      title: "Count the nodes and the leaves",
      statement: "Print how many nodes and how many leaves a tree has.",
      approach: [
        "A node counts itself plus the counts of both subtrees.",
        "A leaf is a node with no children.",
        "Both functions are recursive and cost O(n)."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint countNodes(Node* root) {\n    if (root == nullptr) return 0;\n    return 1 + countNodes(root->left) + countNodes(root->right);\n}\n\nint countLeaves(Node* root) {\n    if (root == nullptr) return 0;\n    if (root->left == nullptr && root->right == nullptr) return 1;\n    return countLeaves(root->left) + countLeaves(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"nodes \" << countNodes(root) << endl;\n    cout << \"leaves \" << countLeaves(root) << endl;\n\n    destroy(root);\n    return 0;\n}",
      output: "nodes 7\nleaves 4",
      discussion: "The empty tree is the base case for both functions. Without it, the recursion would never stop."
    },
    {
      title: "The k-th smallest value",
      statement: "Print the 3rd smallest value in the tree.",
      approach: [
        "An inorder traversal visits the values in ascending order.",
        "Count the visits and stop when the counter reaches k.",
        "Pass the counter and the answer by reference so the recursion can update them."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nvoid kthSmallest(Node* root, int& k, int& result) {\n    if (root == nullptr || k == 0) return;\n    kthSmallest(root->left, k, result);\n    if (k > 0) {\n        k--;\n        if (k == 0) result = root->value;\n    }\n    kthSmallest(root->right, k, result);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    int k = 3;\n    int result = -1;\n    kthSmallest(root, k, result);\n    cout << \"3rd smallest \" << result << endl;\n\n    destroy(root);\n    return 0;\n}",
      output: "3rd smallest 40",
      discussion: "The early return when `k == 0` stops the traversal as soon as the answer is known. Without it the function still works, but it visits the whole tree."
    },
    {
      title: "Check that a tree is a valid BST",
      statement: "Report whether a tree obeys the BST rule, using bounds passed down the recursion.",
      approach: [
        "Each node must lie strictly between a lower and an upper bound.",
        "The left subtree gets the same lower bound and the node as the upper bound.",
        "The right subtree gets the node as the lower bound and the same upper bound."
      ],
      code: "#include <iostream>\n#include <climits>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nbool isBst(Node* root, long long low, long long high) {\n    if (root == nullptr) return true;\n    if (root->value <= low || root->value >= high) return false;\n    return isBst(root->left, low, root->value) && isBst(root->right, root->value, high);\n}\n\nint main() {\n    Node* good = new Node(50);\n    good->left = new Node(30);\n    good->right = new Node(70);\n\n    Node* bad = new Node(50);\n    bad->left = new Node(30);\n    bad->right = new Node(70);\n    bad->left->right = new Node(80);   // 80 is in the left subtree but larger than 50\n\n    cout << \"good tree: \" << isBst(good, LLONG_MIN, LLONG_MAX) << endl;\n    cout << \"bad tree: \" << isBst(bad, LLONG_MIN, LLONG_MAX) << endl;\n\n    delete good->left;\n    delete good->right;\n    delete good;\n    delete bad->left->right;\n    delete bad->left;\n    delete bad->right;\n    delete bad;\n    return 0;\n}",
      output: "good tree: 1\nbad tree: 0",
      discussion: "Comparing each node only with its parent is not enough. The 80 in the bad tree is larger than its parent 30, but it sits in the left subtree of 50, so the bounds catch it."
    }
  ],
  problems: [
    {
      title: "Sum of all values",
      level: 1,
      prompt: "Build the tree 50, 30, 70, 20, 40, 60, 80 and print the sum of all values.",
      hint: "A node contributes its value plus the sums of both subtrees.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint sum(Node* root) {\n    if (root == nullptr) return 0;\n    return root->value + sum(root->left) + sum(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"sum \" << sum(root) << endl;\n    destroy(root);\n    return 0;\n}",
      output: "sum 350",
      explain: "The recursion visits every node once. The empty tree returns 0, which is the identity for addition."
    },
    {
      title: "Height of a tree",
      level: 2,
      prompt: "Print the height of the tree 50, 30, 70, 20, 40, 60, 80, then the height after inserting 10 and 5.",
      hint: "Height is 1 plus the larger of the two subtree heights, and 0 for nullptr.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int left = height(root->left);\n    int right = height(root->right);\n    return 1 + (left > right ? left : right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n    cout << \"height \" << height(root) << endl;\n\n    root = insert(root, 10);\n    root = insert(root, 5);\n    cout << \"after two more \" << height(root) << endl;\n\n    destroy(root);\n    return 0;\n}",
      output: "height 3\nafter two more 5",
      explain: "10 goes left of 20, and 5 goes left of 10, which adds two levels to the left side. The right side is unchanged."
    },
    {
      title: "Count the keys in a range",
      level: 2,
      prompt: "Count how many values lie between 35 and 65 inclusive in the tree 50, 30, 70, 20, 40, 60, 80.",
      hint: "Skip a subtree when its whole range is outside the bounds, or simply visit every node and test each value.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint countInRange(Node* root, int low, int high) {\n    if (root == nullptr) return 0;\n    int count = (root->value >= low && root->value <= high) ? 1 : 0;\n    if (root->value > low) count += countInRange(root->left, low, high);\n    if (root->value < high) count += countInRange(root->right, low, high);\n    return count;\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"in range \" << countInRange(root, 35, 65) << endl;\n    destroy(root);\n    return 0;\n}",
      output: "in range 3",
      explain: "The values 40, 50 and 60 are in range. The two `if` tests skip a subtree when every value in it must be outside the bounds, which is the pruning that makes the function faster than a full traversal."
    },
    {
      title: "The smallest value larger than x",
      level: 3,
      prompt: "Print the smallest value in the tree that is greater than 45. Use the BST property, not a full traversal.",
      hint: "Walk down from the root. When the node is larger than x, remember it and go left; otherwise go right.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insert(Node* root, int value) {\n    if (root == nullptr) return new Node(value);\n    if (value < root->value) root->left = insert(root->left, value);\n    else if (value > root->value) root->right = insert(root->right, value);\n    return root;\n}\n\nint ceiling(Node* root, int x) {\n    int best = -1;\n    while (root != nullptr) {\n        if (root->value > x) {\n            best = root->value;\n            root = root->left;\n        } else {\n            root = root->right;\n        }\n    }\n    return best;\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int v : values) root = insert(root, v);\n\n    cout << \"ceiling of 45 is \" << ceiling(root, 45) << endl;\n    cout << \"ceiling of 60 is \" << ceiling(root, 60) << endl;\n    cout << \"ceiling of 90 is \" << ceiling(root, 90) << endl;\n\n    destroy(root);\n    return 0;\n}",
      output: "ceiling of 45 is 50\nceiling of 60 is 70\nceiling of 90 is -1",
      explain: "Each step discards one subtree, so the cost is O(height). The -1 marks the case where no value is large enough."
    },
    {
      title: "Check the BST property",
      level: 2,
      prompt: "Write `isBst` and test it on a correct tree and on a tree where 80 sits in the left subtree of 50.",
      hint: "Pass a lower and an upper bound down the recursion.",
      solution: "#include <iostream>\n#include <climits>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nbool isBst(Node* root, long long low, long long high) {\n    if (root == nullptr) return true;\n    if (root->value <= low || root->value >= high) return false;\n    return isBst(root->left, low, root->value) && isBst(root->right, root->value, high);\n}\n\nint main() {\n    Node* good = new Node(50);\n    good->left = new Node(30);\n    good->right = new Node(70);\n\n    Node* bad = new Node(50);\n    bad->left = new Node(30);\n    bad->right = new Node(70);\n    bad->left->right = new Node(80);\n\n    cout << \"good \" << isBst(good, LLONG_MIN, LLONG_MAX) << endl;\n    cout << \"bad \" << isBst(bad, LLONG_MIN, LLONG_MAX) << endl;\n\n    delete good->left;\n    delete good->right;\n    delete good;\n    delete bad->left->right;\n    delete bad->left;\n    delete bad->right;\n    delete bad;\n    return 0;\n}",
      output: "good 1\nbad 0",
      explain: "The bounds are the whole point. A local parent-child check would accept the bad tree, because 80 is larger than its own parent."
    },
    {
      title: "Build a balanced tree from sorted values",
      level: 3,
      prompt: "Given the sorted array 10, 20, 30, 40, 50, 60, 70, build a balanced BST by always taking the middle value as the root. Print the height.",
      hint: "Recurse on the left half and the right half; the middle index is `(low + high) / 2`.",
      solution: "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int value;\n    Node* left;\n    Node* right;\n    Node(int v) : value(v), left(nullptr), right(nullptr) {}\n};\n\nNode* build(int values[], int low, int high) {\n    if (low > high) return nullptr;\n    int mid = (low + high) / 2;\n    Node* root = new Node(values[mid]);\n    root->left = build(values, low, mid - 1);\n    root->right = build(values, mid + 1, high);\n    return root;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int left = height(root->left);\n    int right = height(root->right);\n    return 1 + (left > right ? left : right);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->value << \" \";\n    inorder(root->right);\n}\n\nvoid destroy(Node* root) {\n    if (root == nullptr) return;\n    destroy(root->left);\n    destroy(root->right);\n    delete root;\n}\n\nint main() {\n    int values[] = {10, 20, 30, 40, 50, 60, 70};\n    Node* root = build(values, 0, 6);\n\n    inorder(root);\n    cout << endl;\n    cout << \"height \" << height(root) << endl;\n\n    destroy(root);\n    return 0;\n}",
      output: "10 20 30 40 50 60 70 \nheight 3",
      explain: "Taking the middle value keeps both halves within one node of each other, so the height stays near log2(n). This is the standard way to turn a sorted array into a balanced tree."
    }
  ],
  quiz: [
    {
      q: "What does an inorder traversal of a binary search tree print?",
      options: ["The values in insertion order", "The values in ascending order", "The values in descending order", "Only the leaves"],
      answer: 1,
      explain: "Inorder visits the left subtree, then the node, then the right subtree, which is exactly ascending order."
    },
    {
      q: "What is the cost of a search in a balanced BST with n nodes?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 1,
      explain: "Each comparison halves the remaining search space, so the cost follows the height, about log2(n)."
    },
    {
      q: "A node with two children is deleted by replacing its value with which value?",
      options: ["Its parent", "The smallest value in its right subtree", "The largest value in its left subtree only", "The root value"],
      answer: 1,
      explain: "The successor is the smallest larger value. The largest value in the left subtree, the predecessor, also works."
    },
    {
      q: "What is the height of an empty tree in this book?",
      options: ["-1", "0", "1", "undefined"],
      answer: 1,
      explain: "An empty tree has height 0, and a single node has height 1."
    },
    {
      q: "Inserting 10, 20, 30, 40, 50 in that order produces what shape?",
      options: ["A balanced tree", "A chain to the right", "A chain to the left", "A full tree"],
      answer: 1,
      explain: "Every value is larger than the one before, so each new node becomes the right child of the previous one."
    },
    {
      q: "Which traversal frees a tree safely?",
      options: ["Preorder", "Inorder", "Postorder", "Any order"],
      answer: 2,
      explain: "Postorder frees both children before the parent, so no child pointer is lost."
    }
  ]
});
