/* Chapters 7-8 — Arrays and C-strings; multidimensional arrays. */

window.CURRICULUM.add({
  id: 7,
  part: 1,
  title: "Single-Dimensional Arrays and C-Strings",
  subtitle: "One name for many values of the same type, and the algorithms every array program is built from.",
  objectives: [
    "Declare and initialise an array, and index it without running past its end.",
    "Find the element count with `sizeof` and walk an array with a loop or a range-based for.",
    "Pass an array to a function together with its size, and change its elements in place.",
    "Write the five standard array algorithms: sum, maximum, search, count, and build.",
    "Read and write C-strings with `<cstring>`, and know when to use `string` instead."
  ],
  sections: [
    {
      id: "7.1",
      title: "Declaring and Initialising an Array",
      body: [
        "A variable holds one value. An **array** holds a fixed number of values of one type, all under one name. Write the element type, the name, and the number of elements in square brackets: `int scores[4];`.",
        "The size must be a constant known when the program is compiled, and it is fixed for the whole life of the array. `int n; cin >> n; int a[n];` is not standard C++; use a `vector` for a size chosen at run time (Chapter 12).",
        "Put the starting values in braces. `int scores[4] = {72, 85, 91, 64};` fills the array in order. Missing values become zero: `int a[5] = {3, 1, 4};` gives `3, 1, 4, 0, 0`.",
        "Indexes start at 0. An array of four elements has valid indexes 0, 1, 2, and 3. The last index is always **size minus one**.",
        "C++ does not check indexes. `scores[4]` on a four-element array compiles, runs, and reads whatever memory lies next. That is **undefined behaviour**: it may print junk, corrupt another variable, or crash. The rule is simple: you keep the index inside the bounds, every time."
      ],
      code: [
        {
          title: "Listing 7.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int scores[4] = {72, 85, 91, 64};\n    cout << scores[0] << \" \" << scores[3] << endl;\n\n    scores[3] = 70;\n    cout << \"last: \" << scores[3] << endl;\n\n    cout << \"bytes: \" << sizeof(scores) << endl;\n    cout << \"elements: \" << sizeof(scores) / sizeof(scores[0]) << endl;\n    return 0;\n}",
          output: "72 64\nlast: 70\nbytes: 16\nelements: 4"
        },
        {
          title: "Listing 7.2 — partial and empty initialisation",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int partial[5] = {3, 1, 4};\n    for (int i = 0; i < 5; i++) cout << (i ? \" \" : \"\") << partial[i];\n    cout << endl;\n\n    int zeros[3] = {};\n    for (int i = 0; i < 3; i++) cout << (i ? \" \" : \"\") << zeros[i];\n    cout << endl;\n    return 0;\n}",
          output: "3 1 4 0 0\n0 0 0"
        }
      ],
      callout: {
        type: "warning",
        title: "The last index is size minus one",
        text: "An index equal to the size is out of bounds, and C++ will not tell you. When a loop counts elements, use `i < size`, never `i <= size`."
      },
      walkthrough: {
        title: "Tracing a sum over an array",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int values[4] = {4, 9, 2, 7};\n    int total = 0;\n    for (int v : values) {\n        total += v;\n    }\n    cout << total << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { "values[0..3]": "4, 9, 2, 7" }, note: "Four integers are stored in a row, at indexes 0 to 3." },
          { line: 6, vars: { total: "0" }, note: "The accumulator starts at zero." },
          { line: 7, vars: { total: "0", v: "4" }, note: "The range-based for copies the first element into `v`." },
          { line: 8, vars: { total: "4", v: "4" }, note: "`total` becomes 4." },
          { line: 8, vars: { total: "13", v: "9" }, note: "Next element is 9, so `total` becomes 13." },
          { line: 8, vars: { total: "15", v: "2" }, note: "Then 2, so `total` becomes 15." },
          { line: 8, vars: { total: "22", v: "7" }, note: "Then 7, so `total` becomes 22. The loop ends." },
          { line: 10, vars: { total: "22" }, note: "Prints `22`. The array itself was never changed." }
        ]
      },
      keypoints: [
        "An array has a fixed size and one element type, decided at compile time.",
        "Indexes run from 0 to size minus one, and C++ does not check them.",
        "Missing initialisers become zero."
      ]
    },
    {
      id: "7.2",
      title: "Element Counts and Range-Based For",
      body: [
        "The byte size of an array is `sizeof(a)`, and the byte size of one element is `sizeof(a[0])`. Their ratio is the element count: `sizeof(a) / sizeof(a[0])`.",
        "That idiom works only where the array is still an array. Inside a function that received the array, `sizeof(a)` gives the size of a pointer, so pass the count as a second parameter.",
        "Name the count once and use it everywhere: `const int SIZE = 5; int a[SIZE];`. A named constant makes the loops and the declaration agree, and one edit changes both.",
        "A **range-based for** visits every element without an index: `for (int v : values)`. It is shorter and cannot run past the end. Use it when you only need the values.",
        "To change the elements, loop by reference: `for (int &v : values) v *= 2;`. Without the `&`, `v` is a copy and the array stays unchanged. Use `const int &v` when you read large objects and want to avoid copying."
      ],
      code: [
        {
          title: "Listing 7.3",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    const int SIZE = 5;\n    int values[SIZE] = {4, 9, 2, 9, 7};\n\n    int total = 0;\n    for (int v : values) total += v;\n    cout << \"total \" << total << endl;\n\n    for (int &v : values) v *= 2;\n    for (int i = 0; i < SIZE; i++) cout << (i ? \" \" : \"\") << values[i];\n    cout << endl;\n    return 0;\n}",
          output: "total 31\n8 18 4 18 14"
        },
        {
          title: "Listing 7.4 — count and average",
          code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    const int SIZE = 4;\n    double prices[SIZE] = {4.5, 12.0, 7.25, 12.0};\n    double total = 0;\n    for (double p : prices) total += p;\n\n    cout << fixed << setprecision(2);\n    cout << \"items \" << sizeof(prices) / sizeof(prices[0]) << endl;\n    cout << \"total \" << total << endl;\n    cout << \"average \" << total / SIZE << endl;\n    return 0;\n}",
          output: "items 4\ntotal 35.75\naverage 8.94"
        }
      ],
      callout: {
        type: "tip",
        title: "Reference to change, copy to read",
        text: "`for (int v : a)` copies each element, so changes are lost. `for (int &v : a)` changes the array. A `const int &v` reads without copying."
      },
      keypoints: [
        "`sizeof(a) / sizeof(a[0])` gives the element count, but only for a real array.",
        "A `const int SIZE` keeps the declaration and the loops in step.",
        "Range-based for with `&` changes elements; without it, you get copies."
      ]
    },
    {
      id: "7.3",
      title: "Arrays as Function Parameters",
      body: [
        "An array parameter is written `int a[]` or `int* a`, and it does **not** carry the element count. The function receives the address of the first element, so it must be told how many elements to use.",
        "Pass the size as a second parameter and keep it `const` correct: `int sum(const int a[], int size)`. The `const` promises the function will not change the array, and the compiler enforces the promise.",
        "Because the function receives the address, changes to the elements are visible to the caller. Assigning `a[i] = 0` inside the function changes the caller's array. Assigning `a = something` only changes the local copy of the pointer.",
        "The array name in the caller is the address of the first element: `sum(scores, 5)` passes `&scores[0]`. Pointer syntax `sum(scores + 1, 4)` passes a view that starts at the second element.",
        "This is why the standard algorithms take two iterators: a beginning and an end. `sort(a, a + size)` sorts from the first element up to, but not including, `a + size`."
      ],
      code: [
        {
          title: "Listing 7.5",
          code: "#include <iostream>\nusing namespace std;\n\nint sumArray(const int a[], int size) {\n    int total = 0;\n    for (int i = 0; i < size; i++) total += a[i];\n    return total;\n}\n\nint maxArray(const int a[], int size) {\n    int best = a[0];\n    for (int i = 1; i < size; i++)\n        if (a[i] > best) best = a[i];\n    return best;\n}\n\nint countValue(const int a[], int size, int target) {\n    int count = 0;\n    for (int i = 0; i < size; i++)\n        if (a[i] == target) count++;\n    return count;\n}\n\nint main() {\n    int data[5] = {4, 9, 2, 9, 7};\n    cout << \"sum \" << sumArray(data, 5) << endl;\n    cout << \"max \" << maxArray(data, 5) << endl;\n    cout << \"count of 9: \" << countValue(data, 5, 9) << endl;\n    return 0;\n}",
          output: "sum 31\nmax 9\ncount of 9: 2"
        },
        {
          title: "Listing 7.6 — a function that changes the array",
          code: "#include <iostream>\nusing namespace std;\n\nvoid addOne(int a[], int size) {\n    for (int i = 0; i < size; i++) a[i]++;\n}\n\nint main() {\n    int data[4] = {1, 2, 3, 4};\n    addOne(data, 4);\n    for (int i = 0; i < 4; i++) cout << (i ? \" \" : \"\") << data[i];\n    cout << endl;\n    return 0;\n}",
          output: "2 3 4 5"
        }
      ],
      callout: {
        type: "warning",
        title: "sizeof inside a function is the pointer size",
        text: "In `void f(int a[])`, `sizeof(a)` is the size of a pointer, not of the caller's array. Always pass the count, or use a template that deduces it."
      },
      walkthrough: {
        title: "Tracing a linear search",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int data[3] = {5, 8, 2};\n    int target = 8;\n    int found = -1;\n    for (int i = 0; i < 3; i++) {\n        if (data[i] == target) { found = i; break; }\n    }\n    cout << found << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { "data[0..2]": "5, 8, 2" }, note: "Three elements, so valid indexes are 0, 1, 2." },
          { line: 6, vars: { target: "8" }, note: "The value we are looking for." },
          { line: 7, vars: { found: "-1" }, note: "`-1` means 'not found yet'. It is a safe value because no index can be negative." },
          { line: 8, vars: { target: "8", found: "-1", i: "0" }, note: "The loop starts at index 0." },
          { line: 9, vars: { target: "8", found: "-1", i: "0" }, note: "`data[0]` is 5, which is not 8. Nothing happens." },
          { line: 8, vars: { target: "8", found: "-1", i: "1" }, note: "Index moves to 1." },
          { line: 9, vars: { target: "8", found: "1", i: "1" }, note: "`data[1]` is 8, so `found` becomes 1 and `break` leaves the loop." },
          { line: 11, vars: { found: "1" }, note: "Prints `1`, the index of the first match." }
        ]
      },
      keypoints: [
        "An array parameter loses its size, so pass the count.",
        "A `const` array parameter cannot be changed by the function.",
        "A non-const array parameter changes the caller's array."
      ]
    },
    {
      id: "7.4",
      title: "Copies, Sorting, and the Standard Algorithms",
      body: [
        "Arrays cannot be assigned. `b = a;` does not compile, because an array is not a value you can copy in one statement. Copy element by element with a loop.",
        "The `<algorithm>` header gives you the work you would otherwise write by hand: `sort`, `reverse`, `min_element`, `max_element`, `find`, `count`, `copy`, and `fill`. Each takes a beginning and an end pointer.",
        "The end is **one past the last element**: for `int a[4]`, the pair is `a` and `a + 4`. `a + 4` is a valid pointer to compare against, but you must never read `*a + 4`.",
        "`min_element` and `max_element` return iterators, not values. Add `*` to read the element: `*max_element(a, a + size)`. That star catches beginners every time.",
        "`sort` puts the elements in ascending order using `<`. It sorts the array in place and returns nothing useful. Sorting a copy leaves the original in its original order, which is why copying first is often the right move."
      ],
      code: [
        {
          title: "Listing 7.7",
          code: "#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int a[4] = {9, 4, 7, 1};\n    int copy[4];\n    for (int i = 0; i < 4; i++) copy[i] = a[i];\n\n    sort(copy, copy + 4);\n    cout << \"original:\";\n    for (int v : a) cout << \" \" << v;\n    cout << endl;\n\n    cout << \"sorted:\";\n    for (int v : copy) cout << \" \" << v;\n    cout << endl;\n\n    cout << \"min \" << *min_element(a, a + 4) << \" max \" << *max_element(a, a + 4) << endl;\n    reverse(a, a + 4);\n    cout << \"reversed:\";\n    for (int v : a) cout << \" \" << v;\n    cout << endl;\n    return 0;\n}",
          output: "original: 9 4 7 1\nsorted: 1 4 7 9\nmin 1 max 9\nreversed: 1 7 4 9"
        }
      ],
      callout: {
        type: "note",
        title: "Why two pointers instead of a size",
        text: "A pair of pointers describes any range, including part of an array. `sort(a + 1, a + 3)` sorts two elements in the middle. The same pattern works for `vector`, which is why the standard library uses it everywhere."
      },
      keypoints: [
        "Arrays cannot be assigned or compared with `=`; copy element by element.",
        "The end pointer is one past the last element.",
        "`min_element` and `max_element` return iterators, so read them with `*`."
      ]
    },
    {
      id: "7.5",
      title: "Building a Result Array",
      body: [
        "Many programs read an array and produce a smaller one: the values that pass a test, the values above the average, the unique values. The pattern needs a result array and a counter for how many slots are filled.",
        "Declare the result with the same size as the input. That is always enough, because the answer can never be longer than the question. Fill from the front with a write index: `result[n] = value; n++;`.",
        "After the loop, `n` is the number of valid elements. Use `n` in later loops, not the declared size. The unused slots still exist, but they hold nothing you should read.",
        "The same pattern removes duplicates and filters bad data. It is the array version of the 'build a list' shape, and it is exactly what `std::copy_if` does for you once you know `back_inserter`.",
        "Guard the write index when the input can be larger than the result: check `n < capacity` before writing. A silent out-of-bounds write is the worst kind of bug, because it may only fail on the last day of the term."
      ],
      code: [
        {
          title: "Listing 7.8 — keep the values below a limit",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    double prices[5] = {4.5, 12.0, 7.25, 12.0, 9.75};\n    double cheap[5];\n    int n = 0;\n    for (int i = 0; i < 5; i++) {\n        if (prices[i] < 10) {\n            cheap[n] = prices[i];\n            n++;\n        }\n    }\n    cout << \"kept \" << n << \":\";\n    for (int i = 0; i < n; i++) cout << \" \" << cheap[i];\n    cout << endl;\n    return 0;\n}",
          output: "kept 3: 4.5 7.25 9.75"
        },
        {
          title: "Listing 7.9 — keep the first of each value",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char raw[6] = {'b', 'a', 'b', 'c', 'a', 'd'};\n    char unique[6];\n    int n = 0;\n    for (int i = 0; i < 6; i++) {\n        bool seen = false;\n        for (int j = 0; j < n; j++) {\n            if (unique[j] == raw[i]) { seen = true; break; }\n        }\n        if (!seen) {\n            unique[n] = raw[i];\n            n++;\n        }\n    }\n    cout << \"kept \" << n << \":\";\n    for (int i = 0; i < n; i++) cout << \" \" << unique[i];\n    cout << endl;\n    return 0;\n}",
          output: "kept 4: b a c d"
        }
      ],
      callout: {
        type: "tip",
        title: "The write index trick",
        text: "`a[n++] = x` appends to the filled part of the array. Keep `n` separate from the loop index; mixing them is the usual bug in this pattern."
      },
      keypoints: [
        "A result array as large as the input is always big enough.",
        "A separate write index tracks how many slots are filled.",
        "Loop over `n`, not the declared size, when you read the result."
      ]
    },
    {
      id: "7.6",
      title: "C-Strings: char Arrays with a Terminator",
      body: [
        "C++ inherited C-strings: a `char` array that ends with the **null character** `'\\0'`, whose value is 0. Functions move through the array until they meet that zero.",
        "`char word[20] = \"Hello\";` stores five letters plus the terminator. The array holds 20 bytes, but the string length is 5. `strlen(word)` counts characters and stops at the zero; it does not count the terminator and it does not know the array size.",
        "`<cstring>` gives the classic functions: `strlen`, `strcpy`, `strcat`, `strcmp`. `strcmp` returns 0 when the strings are equal, a negative value when the left one comes first, and a positive value otherwise. Compare with `strcmp(a, b) == 0`, never with `a == b`, which compares addresses.",
        "These functions do not know how much space you have. `strcpy` to a buffer that is too small writes past the end: a **buffer overflow**. That bug is the source of many security holes. Use `strncpy` with a limit, and always leave room for the terminator.",
        "A `char` array without a terminator is not a string. `char a[3] = {'a', 'b', 'c'}; cout << a;` reads past the array until it happens to find a zero. Add the terminator or use `std::string`.",
        "Prefer `std::string` for new code: it grows as needed, does not overflow, and compares with `==`. Learn C-strings so you can read older code and understand what `string` wraps."
      ],
      code: [
        {
          title: "Listing 7.10",
          code: "#include <iostream>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    char word[20] = \"Hello\";\n    cout << word << endl;\n    cout << strlen(word) << endl;\n    cout << sizeof(word) << endl;\n\n    strcat(word, \", world\");\n    cout << word << endl;\n\n    char other[20];\n    strcpy(other, word);\n    cout << strcmp(word, other) << endl;\n    cout << (strcmp(\"apple\", \"banana\") < 0) << endl;\n    return 0;\n}",
          output: "Hello\n5\n20\nHello, world\n0\n1"
        },
        {
          title: "Listing 7.11 — a char array and a string side by side",
          code: "#include <iostream>\n#include <string>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    char letters[6] = {'a', 'b', 'c', 'd', 'e', '\\0'};\n    cout << letters << \" has \" << strlen(letters) << \" characters\" << endl;\n\n    string s = letters;\n    s[0] = 'A';\n    cout << s << \" \" << letters << endl;\n\n    string name = \"Ada\";\n    cout << name + \" Lovelace\" << endl;\n    cout << name.length() << \" \" << name.substr(1, 2) << endl;\n    return 0;\n}",
          output: "abcde has 5 characters\nAbcde abcde\nAda Lovelace\n3 da"
        }
      ],
      callout: {
        type: "warning",
        title: "The terminator is not optional",
        text: "`char a[3] = {'a', 'b', 'c'};` is not a string. Printing it walks off the end of the array. Every C-string needs one extra cell for `'\\0'`."
      },
      keypoints: [
        "A C-string is a `char` array that ends with `'\\0'`.",
        "`strlen` counts characters up to the terminator; `sizeof` counts bytes in the array.",
        "Use `std::string` unless you have a reason to work with char arrays."
      ]
    }
  ],
  examples: [
    {
      title: "Best, worst, average, and how many beat the average",
      statement: "Given five exam scores, print the best score, the worst score, the average, and how many scores are above the average.",
      approach: [
        "One pass to add the scores, then divide for the average.",
        "Use `max_element` and `min_element` for the extremes, remembering the `*`.",
        "A second pass counts the scores above the average."
      ],
      code: "#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int scores[5] = {78, 92, 65, 88, 71};\n    int total = 0;\n    for (int s : scores) total += s;\n    double average = total / 5.0;\n\n    int above = 0;\n    for (int s : scores)\n        if (s > average) above++;\n\n    cout << \"Best: \" << *max_element(scores, scores + 5) << endl;\n    cout << \"Worst: \" << *min_element(scores, scores + 5) << endl;\n    cout << \"Average: \" << average << endl;\n    cout << \"Above average: \" << above << endl;\n    return 0;\n}",
      output: "Best: 92\nWorst: 65\nAverage: 78.8\nAbove average: 2",
      discussion: "The average must be finished before the comparison pass starts, so the program uses two loops. The total is an int, but the division uses 5.0 so the answer keeps the fractional part."
    },
    {
      title: "Remove duplicates and keep the order",
      statement: "Given a list of letters, print a new array with duplicates removed, in order of first appearance.",
      approach: [
        "Keep the result in a second array and a count `n` of filled slots.",
        "Before adding a letter, search the result array for it.",
        "Add only when the search finds nothing."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char raw[6] = {'b', 'a', 'b', 'c', 'a', 'd'};\n    char unique[6];\n    int n = 0;\n    for (int i = 0; i < 6; i++) {\n        bool seen = false;\n        for (int j = 0; j < n; j++)\n            if (unique[j] == raw[i]) { seen = true; break; }\n        if (!seen) unique[n++] = raw[i];\n    }\n    cout << \"kept \" << n << \":\";\n    for (int i = 0; i < n; i++) cout << \" \" << unique[i];\n    cout << endl;\n    return 0;\n}",
      output: "kept 4: b a c d",
      discussion: "The inner search costs time proportional to `n`, so the whole job costs about n squared steps. A hash table does it in one pass; Chapter 24 shows how."
    },
    {
      title: "Word frequencies with parallel arrays",
      statement: "Count how often each word appears in a sentence, using two arrays instead of a map.",
      approach: [
        "`unique` holds one copy of each word; `counts` holds its frequency at the same index.",
        "Search `unique` for the word. If found, increase the matching count.",
        "If not found, append the word and start its count at 1."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string words[7] = {\"the\", \"quick\", \"the\", \"lazy\", \"the\", \"quick\", \"dog\"};\n    string unique[7];\n    int counts[7] = {0};\n    int n = 0;\n\n    for (int i = 0; i < 7; i++) {\n        int found = -1;\n        for (int j = 0; j < n; j++)\n            if (unique[j] == words[i]) { found = j; break; }\n\n        if (found == -1) {\n            unique[n] = words[i];\n            counts[n] = 1;\n            n++;\n        } else {\n            counts[found]++;\n        }\n    }\n    for (int i = 0; i < n; i++)\n        cout << unique[i] << \" \" << counts[i] << endl;\n    return 0;\n}",
      output: "the 3\nquick 2\nlazy 1\ndog 1",
      discussion: "The two arrays stay aligned: index `i` always refers to the same word in both. This works, but the search makes it quadratic in the number of distinct words. Chapter 22 replaces the pair with `map`."
    }
  ],
  problems: [
    {
      title: "Second largest",
      level: 1,
      prompt: "Find the second largest value in an array of numbers. If the largest appears twice, the second largest is the same value. Assume at least two elements.",
      hint: "Keep two values, `largest` and `second`, and update both in one pass.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {12, 45, 7, 45, 30};\n    int largest = nums[0];\n    int second = nums[0];\n    for (int i = 1; i < 5; i++) {\n        if (nums[i] > largest) {\n            second = largest;\n            largest = nums[i];\n        } else if (nums[i] > second && nums[i] != largest) {\n            second = nums[i];\n        }\n    }\n    cout << \"second largest: \" << second << endl;\n    return 0;\n}",
      output: "second largest: 30",
      explain: "The `!= largest` test stops a repeated maximum from being reported as the second largest. Both values move together in a single pass."
    },
    {
      title: "Rotate left",
      level: 2,
      prompt: "Move the first `k` elements of an array to the end. Print the result for `{1, 2, 3, 4, 5}` with `k = 2`.",
      hint: "The element at index `i` moves to `(i + size - k) % size`, or read from `(i + k) % size` when building the output.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {1, 2, 3, 4, 5};\n    const int SIZE = 5;\n    int k = 2;\n    int rotated[SIZE];\n    for (int i = 0; i < SIZE; i++) {\n        rotated[i] = nums[(i + k) % SIZE];\n    }\n    for (int i = 0; i < SIZE; i++) cout << (i ? \" \" : \"\") << rotated[i];\n    cout << endl;\n    return 0;\n}",
      output: "3 4 5 1 2",
      explain: "The modulo operator wraps the index around the end. A second array avoids the shifting bug that appears when you rotate in place from the front."
    },
    {
      title: "Running totals",
      level: 1,
      prompt: "Read `n`, then `n` integers. Print a running total after each value, separated by spaces.",
      hint: "Keep `total` and write the new total into `running[i]` on each pass.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cout << \"How many numbers?\" << endl;\n    cin >> n;\n\n    int running[20];\n    int total = 0;\n    cout << \"Enter the numbers:\" << endl;\n    for (int i = 0; i < n; i++) {\n        int value;\n        cin >> value;\n        total += value;\n        running[i] = total;\n    }\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << running[i];\n    cout << endl;\n    return 0;\n}",
      stdin: "5\n3 1 4 1 5",
      output: "How many numbers?\nEnter the numbers:\n3 4 8 9 14",
      explain: "The running total is a single accumulator written into the array as it grows. The array keeps the history that the accumulator alone would lose."
    },
    {
      title: "Remove every occurrence, in place",
      level: 2,
      prompt: "Remove every element equal to a target from `{1, 2, 1, 3, 1}` without a second array. Report the new size and the remaining values.",
      hint: "Keep a write index and copy every value that is not the target.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {1, 2, 1, 3, 1};\n    int target = 1;\n    int n = 5;\n    int w = 0;\n    for (int i = 0; i < n; i++) {\n        if (nums[i] != target) {\n            nums[w] = nums[i];\n            w++;\n        }\n    }\n    cout << \"size \" << w << \":\";\n    for (int i = 0; i < w; i++) cout << \" \" << nums[i];\n    cout << endl;\n    return 0;\n}",
      output: "size 2: 2 3",
      explain: "The write index is never ahead of the read index, so the copy is always safe. The array keeps its old length; only `w` says how much of it is valid."
    },
    {
      title: "Merge two sorted arrays",
      level: 3,
      prompt: "Merge `{1, 4, 9}` and `{2, 3, 10, 11}` into one ascending array, without sorting. Print the result on one line.",
      hint: "Keep one index per array, take the smaller front value, then copy whatever is left.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[3] = {1, 4, 9};\n    int b[4] = {2, 3, 10, 11};\n    int merged[7];\n    int i = 0, j = 0, k = 0;\n\n    while (i < 3 && j < 4) {\n        if (a[i] <= b[j]) merged[k++] = a[i++];\n        else merged[k++] = b[j++];\n    }\n    while (i < 3) merged[k++] = a[i++];\n    while (j < 4) merged[k++] = b[j++];\n\n    for (int t = 0; t < 7; t++) cout << (t ? \" \" : \"\") << merged[t];\n    cout << endl;\n    return 0;\n}",
      output: "1 2 3 4 9 10 11",
      explain: "This is the merge step of merge sort (Chapter 19). Each comparison writes one value, so the cost is linear in the total length."
    },
    {
      title: "Vowels and palindromes",
      level: 2,
      prompt: "For the word `Level`, count the vowels (a, e, i, o, u, any case) and report whether the lowercase word reads the same backwards.",
      hint: "Build a lowercase copy first, then use `tolower` and a two-index comparison.",
      solution: "#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string word = \"Level\";\n    string clean;\n    for (char ch : word) clean += (char) tolower(ch);\n\n    int vowels = 0;\n    for (char ch : clean)\n        if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') vowels++;\n\n    bool palindrome = true;\n    for (int i = 0; i < (int) clean.size() / 2; i++)\n        if (clean[i] != clean[clean.size() - 1 - i]) palindrome = false;\n\n    cout << \"vowels: \" << vowels << endl;\n    cout << \"palindrome: \" << (palindrome ? \"true\" : \"false\") << endl;\n    return 0;\n}",
      output: "vowels: 2\npalindrome: true",
      explain: "The mirrored index is `size - 1 - i`. Only the first half is checked, because the second half repeats the same comparisons."
    }
  ],
  quiz: [
    {
      q: "What is the last valid index of `int a[5];`?",
      options: ["5", "4", "6", "It depends on the values"],
      answer: 1,
      explain: "Indexes run from 0 to size minus one, so the last one is 4."
    },
    {
      q: "What does `sizeof(a) / sizeof(a[0])` give for an array in `main`?",
      options: ["The number of bytes", "The number of elements", "The address of the array", "The value of the last element"],
      answer: 1,
      explain: "The total bytes divided by the bytes of one element is the element count."
    },
    {
      q: "`int a[3] = {1, 2, 3}; cout << a[3];` compiles. What happens?",
      options: ["It prints 0", "It prints 3", "Undefined behaviour", "It is a compile error"],
      answer: 2,
      explain: "C++ does not check array bounds. Reading past the end is undefined behaviour: any result is possible."
    },
    {
      q: "Which loop can change the elements of `int a[4]`?",
      options: ["`for (int v : a) v = 0;`", "`for (int &v : a) v = 0;`", "`for (const int v : a) v = 0;`", "`for (int v : a) v++;`"],
      answer: 1,
      explain: "Without `&`, `v` is a copy. With `&`, `v` refers to the element itself."
    },
    {
      q: "A valid C-string ends with which character?",
      options: ["`' '` (space)", "`'\\n'`", "`'\\0'`", "`'.'`"],
      answer: 2,
      explain: "The null character marks the end. Every C-string function stops when it reaches it."
    },
    {
      q: "`strcmp(a, b)` returns 0 when the two strings are…",
      options: ["the same length", "equal", "in different memory", "both empty"],
      answer: 1,
      explain: "A return value of 0 means the contents match. The sign of a non-zero result tells you which string sorts first."
    }
  ]
});

window.CURRICULUM.add({
  id: 8,
  part: 1,
  title: "Multidimensional Arrays",
  subtitle: "Rows of rows: grids, tables, matrices, and the loops that visit them in the right order.",
  objectives: [
    "Declare and initialise a two-dimensional array, and read a cell with `grid[i][j]`.",
    "Traverse a table by row and by column with nested loops.",
    "Pass a 2-D array to a function, giving the column count.",
    "Compute row sums, column sums, and averages for a grading table.",
    "Transpose, add, and multiply matrices with size checks.",
    "Search a table and work with rows that hold a label plus a variable number of values."
  ],
  sections: [
    {
      id: "8.1",
      title: "A Grid Is an Array of Rows",
      body: [
        "`int grid[3][4];` declares a two-dimensional array: 3 rows and 4 columns, so 12 integers. Memory holds them in one block, row by row: the four cells of row 0, then the four cells of row 1, and so on.",
        "Two indexes select one **cell**: `grid[row][column]`, usually `grid[i][j]`. The first index picks the row; the second picks the column inside that row. `grid[2][0]` is the first value of the third row.",
        "All rows have the same length. That is the main difference from a list of lists in a scripting language: here the column count is part of the type, and every row uses the same amount of space.",
        "Initialise with nested braces: `int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};`. Missing values become zero. `int grid[3][3] = {};` fills the whole table with zeros.",
        "Indexes are not checked, as with one-dimensional arrays. `grid[3][0]` on a three-row table reads memory outside the array. Bounds are your job."
      ],
      code: [
        {
          title: "Listing 8.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[3][3] = {\n        {4, 8, 2},\n        {9, 1, 7},\n        {3, 6, 5}\n    };\n\n    cout << grid[0][2] << \" \" << grid[2][0] << endl;\n    grid[1][0] = 90;\n    cout << grid[1][0] << \" \" << grid[1][1] << \" \" << grid[1][2] << endl;\n\n    cout << \"rows \" << sizeof(grid) / sizeof(grid[0]) << endl;\n    cout << \"cols \" << sizeof(grid[0]) / sizeof(grid[0][0]) << endl;\n    return 0;\n}",
          output: "2 3\n90 1 7\nrows 3\ncols 3"
        },
        {
          title: "Listing 8.2 — a zero-filled table",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[2][4] = {};\n    grid[0][0] = 1;\n    grid[1][3] = 9;\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 4; j++) cout << (j ? \" \" : \"\") << grid[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "1 0 0 0\n0 0 0 9"
        }
      ],
      callout: {
        type: "warning",
        title: "Row first, then column",
        text: "`grid[j][i]` compiles when both sizes are equal, so the compiler cannot catch the mistake. Say the words out loud: row, then column."
      },
      keypoints: [
        "`int grid[rows][cols]` stores rows one after another in memory.",
        "`grid[i][j]` means row `i`, column `j`.",
        "Braces that are missing give zeros, and bounds are not checked."
      ]
    },
    {
      id: "8.2",
      title: "Row-Major and Column-Major Traversal",
      body: [
        "A table needs two loops. Which loop is outside decides the order in which the cells are visited.",
        "**Row-major** puts the row loop outside: `for (int i ...) for (int j ...)`. It visits `[0][0]`, `[0][1]`, `[0][2]`, then `[1][0]`, and so on. This matches the memory layout, so it is the natural order for printing and for summing everything.",
        "**Column-major** puts the column loop outside: `for (int j ...) for (int i ...)`. It visits down the first column, then down the second. Use it for column sums.",
        "The number of cells is rows times columns. When a total looks wrong, check that the loops cover every cell exactly once.",
        "Print with a separator only between values: `cout << (j ? \" \" : \"\") << grid[i][j];`. A trailing space is invisible in the terminal but makes output comparisons in tests fail."
      ],
      code: [
        {
          title: "Listing 8.3 — print and total, row-major",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int total = 0;\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 3; j++) {\n            total += grid[i][j];\n            cout << grid[i][j];\n            if (j < 2) cout << \" \";\n        }\n        cout << endl;\n    }\n    cout << \"total \" << total << endl;\n    return 0;\n}",
          output: "1 2 3\n4 5 6\ntotal 21"
        },
        {
          title: "Listing 8.4 — column sums",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};\n    for (int j = 0; j < 3; j++) {\n        int col = 0;\n        for (int i = 0; i < 3; i++) col += grid[i][j];\n        cout << \"column \" << j << \" = \" << col << endl;\n    }\n    return 0;\n}",
          output: "column 0 = 12\ncolumn 1 = 15\ncolumn 2 = 18"
        }
      ],
      walkthrough: {
        title: "Two loop variables in a nested sum",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[2][2] = {{1, 2}, {3, 4}};\n    int total = 0;\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 2; j++) {\n            total += grid[i][j];\n        }\n    }\n    cout << total << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { "grid[0]": "{1, 2}", "grid[1]": "{3, 4}" }, note: "Two rows of two values each. Memory order is 1, 2, 3, 4." },
          { line: 6, vars: { total: "0" }, note: "The accumulator starts at zero." },
          { line: 7, vars: { total: "0", i: "0" }, note: "The outer loop starts with row 0." },
          { line: 8, vars: { total: "0", i: "0", j: "0" }, note: "The inner loop starts at column 0." },
          { line: 9, vars: { total: "1", i: "0", j: "0" }, note: "`grid[0][0]` is 1, so `total` becomes 1." },
          { line: 8, vars: { total: "1", i: "0", j: "1" }, note: "The inner loop advances to column 1 of the same row." },
          { line: 9, vars: { total: "3", i: "0", j: "1" }, note: "`grid[0][1]` is 2, so `total` becomes 3. The inner loop ends." },
          { line: 7, vars: { total: "3", i: "1", j: "1" }, note: "The outer loop moves to row 1. The inner loop will restart at column 0." },
          { line: 9, vars: { total: "6", i: "1", j: "0" }, note: "`grid[1][0]` is 3, so `total` becomes 6." },
          { line: 9, vars: { total: "10", i: "1", j: "1" }, note: "`grid[1][1]` is 4, so `total` becomes 10. Both loops finish." },
          { line: 12, vars: { total: "10" }, note: "Prints `10`." }
        ]
      },
      keypoints: [
        "The outer loop decides the visiting order.",
        "Rows times columns is the number of cells.",
        "Row-major matches memory order; column-major suits column work."
      ]
    },
    {
      id: "8.3",
      title: "Passing a 2-D Array to a Function",
      body: [
        "A 2-D array parameter must state the **column count**: `int sum(const int grid[][COLS])`. The column count is needed to compute the address of `grid[i][j]`, so the compiler cannot guess it.",
        "The row count is not part of the type, so pass it as a separate parameter: `int tableTotal(const int grid[][COLS], int rows)`.",
        "Use a named constant for the columns, declared above the functions: `const int COLS = 3;`. Every caller and every function then agrees, and the loops cannot drift apart.",
        "The `const` on the parameter keeps the function honest: it may read the table but not change it. Drop the `const` only when the function really writes to the grid.",
        "For tables whose size is chosen at run time, use `vector<vector<int>>` (Chapter 12) or a flat `vector<int>` with an index computed as `row * cols + col`."
      ],
      code: [
        {
          title: "Listing 8.5",
          code: "#include <iostream>\nusing namespace std;\n\nconst int COLS = 3;\n\nint rowSum(const int grid[][COLS], int row) {\n    int total = 0;\n    for (int j = 0; j < COLS; j++) total += grid[row][j];\n    return total;\n}\n\nint tableTotal(const int grid[][COLS], int rows) {\n    int total = 0;\n    for (int i = 0; i < rows; i++)\n        for (int j = 0; j < COLS; j++)\n            total += grid[i][j];\n    return total;\n}\n\nint main() {\n    int scores[2][COLS] = {{80, 90, 75}, {60, 72, 68}};\n    cout << \"row 0: \" << rowSum(scores, 0) << endl;\n    cout << \"row 1: \" << rowSum(scores, 1) << endl;\n    cout << \"all: \" << tableTotal(scores, 2) << endl;\n    return 0;\n}",
          output: "row 0: 245\nrow 1: 200\nall: 445"
        },
        {
          title: "Listing 8.6 — a function that changes the grid",
          code: "#include <iostream>\nusing namespace std;\n\nconst int COLS = 3;\n\nvoid scaleRow(int grid[][COLS], int row, int factor) {\n    for (int j = 0; j < COLS; j++) grid[row][j] *= factor;\n}\n\nint main() {\n    int grid[2][COLS] = {{1, 2, 3}, {4, 5, 6}};\n    scaleRow(grid, 1, 10);\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < COLS; j++) cout << (j ? \" \" : \"\") << grid[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "1 2 3\n40 50 60"
        }
      ],
      callout: {
        type: "warning",
        title: "The column count is not optional",
        text: "`void f(int a[][])` does not compile, because the compiler cannot compute `a[i][j]` without knowing how long a row is. Always name the columns."
      },
      keypoints: [
        "Declare the column count in the parameter type, and pass the row count.",
        "A `const` grid parameter can read but not write.",
        "Use one named constant for the columns across the whole program."
      ]
    },
    {
      id: "8.4",
      title: "Row and Column Reports for a Grading Table",
      body: [
        "In a grade table, each row is a student and each column is a test. Most questions are answered with one careful pass in the right direction.",
        "A **row average** reads one row at a time: sum `scores[i][j]` for a fixed `i` as `j` changes, then divide by the column count.",
        "A **test average** reads one column: sum `scores[i][j]` for a fixed `j` as `i` changes, then divide by the row count. The loops are swapped, and so are the divisors.",
        "Use `double` division. `(double) total / TESTS` keeps the fraction; `total / TESTS` with two ints drops it, and every average becomes a whole number.",
        "Fixed formatting belongs at the top of the report: `cout << fixed << setprecision(1);` then print each average. Print the label first, so a reader knows which number belongs to which student."
      ],
      code: [
        {
          title: "Listing 8.7",
          code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nconst int TESTS = 3;\n\nint main() {\n    int scores[3][TESTS] = {{80, 90, 75}, {60, 72, 68}, {100, 95, 98}};\n    cout << fixed << setprecision(1);\n\n    for (int i = 0; i < 3; i++) {\n        int total = 0;\n        for (int j = 0; j < TESTS; j++) total += scores[i][j];\n        cout << \"Student \" << i + 1 << \": average \" << (double) total / TESTS << endl;\n    }\n\n    for (int j = 0; j < TESTS; j++) {\n        int total = 0;\n        for (int i = 0; i < 3; i++) total += scores[i][j];\n        cout << \"Test \" << j + 1 << \": average \" << (double) total / 3 << endl;\n    }\n    return 0;\n}",
          output: "Student 1: average 81.7\nStudent 2: average 66.7\nStudent 3: average 97.7\nTest 1: average 80.0\nTest 2: average 85.7\nTest 3: average 80.3"
        }
      ],
      callout: {
        type: "tip",
        title: "Return the report, do not print it",
        text: "A function that fills an array of averages can be tested and reused. Printing inside the loop ties the calculation to the screen layout."
      },
      keypoints: [
        "A row statistic fixes the row index and varies the column index.",
        "A column statistic fixes the column index and varies the row index.",
        "Divide by the right count and use `double` for averages."
      ]
    },
    {
      id: "8.5",
      title: "Matrices: Transpose, Add, Multiply",
      body: [
        "A matrix is a rectangular table of numbers. Three operations appear again and again in later chapters.",
        "**Transpose** swaps rows and columns: the cell at `[i][j]` moves to `[j][i]`. A 2 by 3 matrix becomes 3 by 2, so the result needs its own dimensions.",
        "**Addition** needs two matrices of the same shape. Add cell by cell, and check the shapes before you start. A clear message beats a crash or a wrong answer.",
        "**Multiplication** is legal only when the columns of the left matrix equal the rows of the right one. The result has the left matrix's rows and the right matrix's columns. Each cell is a dot product: multiply one row of A by one column of B and add the products.",
        "With fixed-size arrays the shapes are constants, so a mismatch is a compile error: `int c[2][2] = a * b` cannot even be written. When the sizes arrive from data instead, compare them first and print a clear message: `if (rowsA != rowsB) cout << \"shape mismatch\" << endl;`. A wrong shape must never turn into an out-of-bounds read.",
        "Dims are easy to check on paper: 2 by 3 times 3 by 2 gives a 2 by 2 result. Write the inner numbers next to each other; if they match, the multiplication is legal, and they disappear from the answer's shape.",
        "Matrix multiplication needs three loops: output row, output column, and the shared index `k`. That is n cubed multiplications for square matrices, which is why Chapter 18 treats growth rates seriously."
      ],
      code: [
        {
          title: "Listing 8.8 — transpose and addition",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int b[2][3] = {{7, 8, 9}, {10, 11, 12}};\n\n    int sum[2][3];\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 3; j++)\n            sum[i][j] = a[i][j] + b[i][j];\n\n    int t[3][2];\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 3; j++)\n            t[j][i] = a[i][j];\n\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 3; j++) cout << (j ? \" \" : \"\") << sum[i][j];\n        cout << endl;\n    }\n    for (int i = 0; i < 3; i++) {\n        for (int j = 0; j < 2; j++) cout << (j ? \" \" : \"\") << t[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "8 10 12\n14 16 18\n1 4\n2 5\n3 6"
        },
        {
          title: "Listing 8.9 — multiplication of a 2x3 by a 3x2",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int m1[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int m2[3][2] = {{7, 8}, {9, 10}, {11, 12}};\n    int result[2][2] = {};\n\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 2; j++)\n            for (int k = 0; k < 3; k++)\n                result[i][j] += m1[i][k] * m2[k][j];\n\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 2; j++) cout << (j ? \" \" : \"\") << result[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
          output: "58 64\n139 154"
        }
      ],
      walkthrough: {
        title: "One cell of a transpose",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int t[3][2];\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 3; j++)\n            t[j][i] = m[i][j];\n    cout << t[0][0] << \" \" << t[1][0] << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { "m[0]": "{1, 2, 3}", "m[1]": "{4, 5, 6}" }, note: "The input has 2 rows and 3 columns." },
          { line: 6, vars: { "t rows": "3", "t cols": "2" }, note: "The output needs 3 rows and 2 columns, because the shape flips." },
          { line: 7, vars: { i: "0" }, note: "Outer loop: input row 0." },
          { line: 8, vars: { i: "0", j: "0" }, note: "Inner loop: input column 0." },
          { line: 9, vars: { i: "0", j: "0", "t[0][0]": "1" }, note: "`m[0][0]` is 1 and it moves to `t[0][0]`: the row and column indexes swap." },
          { line: 8, vars: { i: "0", j: "1" }, note: "Next column of the same row." },
          { line: 9, vars: { i: "0", j: "1", "t[1][0]": "2" }, note: "`m[0][1]` is 2 and it moves to `t[1][0]`, a different row of the output. The loops go on to fill the other four cells." },
          { line: 10, vars: { "t[0][0]": "1", "t[1][0]": "2" }, note: "Prints `1 2`, the first column of the input now standing as the first row of the output." }
        ]
      }
    },
    {
      id: "8.6",
      title: "Searching a Table and Rows of Unequal Length",
      body: [
        "Searching a table is a nested loop with a plan for what to do when the value is found. Keep a flag or a pair of indexes, and stop early when you can.",
        "The common pattern keeps the best cell and its position: `if (grid[i][j] > best) { best = ...; row = i; col = j; }`. Use `>` rather than `>=` so the first of equal values wins and the answer is predictable.",
        "If the table is sorted by rows and columns, you can search faster: start at the top-right corner and move left when the value is too big, down when it is too small. That visits at most rows plus columns cells.",
        "Real data is often ragged: one row holds three scores and the next holds two. A fixed 2-D array cannot store that. Use an array of `vector<double>` instead, one vector per row, and read the size from each row.",
        "For numeric tables, one flat array with an index of `row * cols + col` is often better than a vector of vectors. It uses one block of memory, and it passes to functions with a single pointer and the row and column counts."
      ],
      code: [
        {
          title: "Listing 8.10 — largest cell and its position",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[3][4] = {{4, 9, 2, 5}, {8, 1, 7, 6}, {3, 0, 9, 2}};\n    int best = grid[0][0];\n    int bestRow = 0, bestCol = 0;\n\n    for (int i = 0; i < 3; i++)\n        for (int j = 0; j < 4; j++)\n            if (grid[i][j] > best) {\n                best = grid[i][j];\n                bestRow = i;\n                bestCol = j;\n            }\n\n    cout << \"largest \" << best << \" at (\" << bestRow << \", \" << bestCol << \")\" << endl;\n    return 0;\n}",
          output: "largest 9 at (0, 1)"
        },
        {
          title: "Listing 8.11 — rows of different lengths, padded",
          code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    const char* names[3] = {\"Ada\", \"Grace\", \"Linus\"};\n    int marks[3][4] = {{92, 88, 95, 0}, {80, 86, 0, 0}, {70, 0, 0, 0}};\n    int counts[3] = {3, 2, 1};\n\n    cout << fixed << setprecision(1);\n    for (int i = 0; i < 3; i++) {\n        int total = 0;\n        for (int j = 0; j < counts[i]; j++) total += marks[i][j];\n        cout << names[i] << \": \" << (double) total / counts[i] << endl;\n    }\n    return 0;\n}",
          output: "Ada: 91.7\nGrace: 83.0\nLinus: 70.0"
        }
      ],
      callout: {
        type: "note",
        title: "When a table stops being rectangular",
        text: "Use `vector<vector<int>>` for rows of different lengths. Use a flat array when every row has the same length and the table is large."
      },
      keypoints: [
        "Search with nested loops and keep the position as you go.",
        "Strict `>` keeps the first of equal values, so the result is predictable.",
        "Ragged rows need `vector`, not a fixed 2-D array."
      ]
    }
  ],
  examples: [
    {
      title: "The largest row total",
      statement: "For a 3 by 4 table, print each row total and then name the row with the largest total.",
      approach: [
        "One pass per row: add the row, then print it.",
        "Keep the best total and the best row index, updating only on a strict improvement.",
        "The row index is the same `i` the loop already uses."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int table[3][4] = {{3, 8, 1, 4}, {9, 2, 7, 5}, {6, 6, 6, 6}};\n    int bestTotal = 0;\n    int bestRow = 0;\n\n    for (int i = 0; i < 3; i++) {\n        int total = 0;\n        for (int j = 0; j < 4; j++) total += table[i][j];\n        cout << \"row \" << i << \": \" << total << endl;\n        if (i == 0 || total > bestTotal) {\n            bestTotal = total;\n            bestRow = i;\n        }\n    }\n    cout << \"largest row \" << bestRow << \" with \" << bestTotal << endl;\n    return 0;\n}",
      output: "row 0: 16\nrow 1: 23\nrow 2: 24\nlargest row 2 with 24",
      discussion: "The `i == 0` test seeds the best total from the real first row. Starting the best total at 0 would be wrong for a table of negative numbers."
    },
    {
      title: "Build a board from rows of text",
      statement: "The strings `\"#.#.\"`, `\".#.#\"`, `\"#.#.\"` describe a 3 by 4 pattern. Copy them into a char table and print the table.",
      approach: [
        "Declare the table with the right dimensions: 3 rows, 4 columns.",
        "Loop over rows and columns and copy one character at a time.",
        "Print with no spaces, so the pattern stays visible."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string rows[3] = {\"#.#.\", \".#.#\", \"#.#.\"};\n    char board[3][4];\n\n    for (int i = 0; i < 3; i++)\n        for (int j = 0; j < 4; j++)\n            board[i][j] = rows[i][j];\n\n    for (int i = 0; i < 3; i++) {\n        for (int j = 0; j < 4; j++) cout << board[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
      output: "#.#.\n.#.#\n#.#.",
      discussion: "The string and the array both count from 0, so `rows[i][j]` maps straight onto `board[i][j]`. Check the lengths before copying: a shorter string would leave cells uninitialised."
    },
    {
      title: "Transpose through a function",
      statement: "Write a function that transposes a 2 by 3 matrix into a 3 by 2 matrix, and print both.",
      approach: [
        "The function takes the input table, the output table, and the fixed sizes.",
        "Swap the indexes when writing: `out[j][i] = in[i][j]`.",
        "Print the result row by row."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nvoid transpose(const int in[][3], int out[][2]) {\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 3; j++)\n            out[j][i] = in[i][j];\n}\n\nint main() {\n    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int t[3][2];\n    transpose(m, t);\n    for (int i = 0; i < 3; i++) {\n        for (int j = 0; j < 2; j++) cout << (j ? \" \" : \"\") << t[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
      output: "1 4\n2 5\n3 6",
      discussion: "The `const` on the input stops the function from writing to the caller's matrix. The output table must be passed in, because the function cannot return an array."
    }
  ],
  problems: [
    {
      title: "Sum and average of a table",
      level: 1,
      prompt: "For the table `{{1, 2, 3}, {4, 5, 6}}`, print the sum of all cells and the average with two decimals.",
      hint: "Add inside the nested loop, then divide by rows times columns.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int total = 0;\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 3; j++)\n            total += grid[i][j];\n    cout << \"sum \" << total << endl;\n    cout << fixed << setprecision(2) << \"average \" << (double) total / 6 << endl;\n    return 0;\n}",
      output: "sum 21\naverage 3.50",
      explain: "Six cells hold 21, so the average is 3.5. The cast to `double` before dividing keeps the fraction."
    },
    {
      title: "Largest cell and position",
      level: 2,
      prompt: "Find the largest value in `{{5, 1, 2}, {3, 9, 4}, {8, 7, 6}}` and print it with its row and column.",
      hint: "Keep the best value and two indexes; use a strict `>` so the first of equal values wins.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[3][3] = {{5, 1, 2}, {3, 9, 4}, {8, 7, 6}};\n    int best = grid[0][0];\n    int br = 0, bc = 0;\n    for (int i = 0; i < 3; i++)\n        for (int j = 0; j < 3; j++)\n            if (grid[i][j] > best) {\n                best = grid[i][j];\n                br = i;\n                bc = j;\n            }\n    cout << \"largest \" << best << \" at (\" << br << \", \" << bc << \")\" << endl;\n    return 0;\n}",
      output: "largest 9 at (1, 1)",
      explain: "The pair of indexes travels with the best value. That is the standard shape for any 'best cell' question."
    },
    {
      title: "Add two matrices",
      level: 2,
      prompt: "Add `{{1, 2}, {3, 4}}` and `{{10, 20}, {30, 40}}` and print the result row by row.",
      hint: "Both tables have the same shape, so one nested loop is enough.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[2][2] = {{1, 2}, {3, 4}};\n    int b[2][2] = {{10, 20}, {30, 40}};\n    int sum[2][2];\n    for (int i = 0; i < 2; i++)\n        for (int j = 0; j < 2; j++)\n            sum[i][j] = a[i][j] + b[i][j];\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 2; j++) cout << (j ? \" \" : \"\") << sum[i][j];\n        cout << endl;\n    }\n    return 0;\n}",
      output: "11 22\n33 44",
      explain: "Addition is cell by cell, so the result keeps the shape of the inputs. Multiplication does not."
    },
    {
      title: "Row sums from input",
      level: 2,
      prompt: "Read the number of rows, then that many rows of three integers each. Print the sum of each row, one per line.",
      hint: "Read with a nested loop, then sum with another nested loop, or accumulate while reading.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int rows;\n    cout << \"How many rows?\" << endl;\n    cin >> rows;\n\n    int grid[3][3];\n    cout << \"Enter the values:\" << endl;\n    for (int i = 0; i < rows; i++)\n        for (int j = 0; j < 3; j++)\n            cin >> grid[i][j];\n\n    for (int i = 0; i < rows; i++) {\n        int total = 0;\n        for (int j = 0; j < 3; j++) total += grid[i][j];\n        cout << total << endl;\n    }\n    return 0;\n}",
      stdin: "3\n1 2 3\n4 5 6\n7 8 9",
      output: "How many rows?\nEnter the values:\n6\n15\n24",
      explain: "`cin >>` ignores line breaks, so the rows may be typed in any layout as long as the values arrive in order."
    },
    {
      title: "Winner or draw",
      level: 3,
      prompt: "Write a program with a `winner` function that returns `'X'` or `'O'` for a win, `'N'` when empty cells remain, and `'D'` when the board is full with no winner. Test it on `{{'X','O','X'},{'O','X','O'},{'O','X','O'}}`.",
      hint: "Build rows, columns, and the two diagonals, then check each line for three equal non-empty cells.",
      solution: "#include <iostream>\nusing namespace std;\n\nchar winner(char board[3][3]) {\n    for (int i = 0; i < 3; i++) {\n        if (board[i][0] != '.' && board[i][0] == board[i][1] && board[i][1] == board[i][2])\n            return board[i][0];\n        if (board[0][i] != '.' && board[0][i] == board[1][i] && board[1][i] == board[2][i])\n            return board[0][i];\n    }\n    if (board[0][0] != '.' && board[0][0] == board[1][1] && board[1][1] == board[2][2])\n        return board[0][0];\n    if (board[0][2] != '.' && board[0][2] == board[1][1] && board[1][1] == board[2][0])\n        return board[0][2];\n\n    for (int i = 0; i < 3; i++)\n        for (int j = 0; j < 3; j++)\n            if (board[i][j] == '.') return 'N';\n    return 'D';\n}\n\nint main() {\n    char board[3][3] = {{'X', 'O', 'X'}, {'O', 'X', 'O'}, {'O', 'X', 'O'}};\n    char result = winner(board);\n    if (result == 'D') cout << \"draw\" << endl;\n    else if (result == 'N') cout << \"no winner\" << endl;\n    else cout << result << \" wins\" << endl;\n    return 0;\n}",
      output: "draw",
      explain: "Single-character results keep the function free of printing and avoid multi-character constants such as `'draw'`, which are not chars at all. Test the lines first and the full board second, because a win can happen on the last move."
    },
    {
      title: "Trace the diagonal sum",
      level: 2,
      prompt: "For the table `{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}`, print the sum of the main diagonal and the sum of the other diagonal, using one loop.",
      hint: "The main diagonal cells are `grid[i][i]`. The other diagonal is `grid[i][2 - i]`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int grid[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};\n    int mainSum = 0, otherSum = 0;\n    for (int i = 0; i < 3; i++) {\n        mainSum += grid[i][i];\n        otherSum += grid[i][2 - i];\n    }\n    cout << \"main \" << mainSum << endl;\n    cout << \"other \" << otherSum << endl;\n    return 0;\n}",
      output: "main 15\nother 15",
      explain: "Both diagonals can be read in one pass because each index depends only on `i`. In an odd-sized table the centre cell belongs to both."
    }
  ],
  quiz: [
    {
      q: "For `int grid[3][4];`, how many integers does the table hold?",
      options: ["7", "12", "10", "3"],
      answer: 1,
      explain: "3 rows times 4 columns is 12 integers."
    },
    {
      q: "Which expression reads row 2, column 1?",
      options: ["`grid[1][2]`", "`grid[2][1]`", "`grid[2, 1]`", "`grid(2)(1)`"],
      answer: 1,
      explain: "The first index is the row. Row 2, column 1 is `grid[2][1]`."
    },
    {
      q: "Why must a 2-D array parameter name its column count?",
      options: ["To check the rows", "To compute the address of each cell", "To sort the table", "To copy the table"],
      answer: 1,
      explain: "The compiler needs the row length to find `grid[i][j]`. Without it the address cannot be computed."
    },
    {
      q: "Which loop order reads down a single column of a table?",
      options: ["Row loop outside", "Column loop outside", "Two independent loops", "A range-based for over `grid`"],
      answer: 1,
      explain: "Fixing the column and moving down the rows needs the column loop outside or `grid[i][j]` with `j` fixed."
    },
    {
      q: "`A` is 2 by 3 and `B` is 3 by 2. What is the shape of `A * B`?",
      options: ["3 by 3", "2 by 2", "2 by 3", "Not possible"],
      answer: 1,
      explain: "The inner dimensions match (3 = 3), so the result takes the outer ones: 2 by 2."
    },
    {
      q: "What does `int grid[2][2] = {};` do?",
      options: ["Fails to compile", "Sets every cell to 0", "Leaves the cells uninitialised", "Sets the size to 2 by 2 at run time"],
      answer: 1,
      explain: "Empty braces value-initialise the array, so every cell becomes zero."
    }
  ]
});
