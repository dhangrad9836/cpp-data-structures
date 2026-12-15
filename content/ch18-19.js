/* Chapters 18-19 — Developing efficient algorithms; sorting. */

window.CURRICULUM.add({
  id: 18,
  part: 3,
  title: "Developing Efficient Algorithms",
  subtitle: "How to count the work a program does, and how to tell which of two correct programs will still be fast when the input grows.",
  objectives: [
    "Count the operations an algorithm performs instead of guessing from the clock.",
    "Read and write Big-O notation, and rank the common growth classes.",
    "Explain best, average, and worst case with a concrete example.",
    "Compare linear search with binary search, and trial division with the square-root rule.",
    "Recognise when memoisation or an amortised argument changes the cost."
  ],
  sections: [
    {
      id: "18.1",
      title: "Counting the Work",
      body: [
        "Two programs can produce the same answer and differ by a factor of a thousand in running time. To choose between them you need a measure of work that does not depend on the machine, the compiler flags, or what else the computer is doing.",
        "The standard measure is an **operation count**: how many comparisons, assignments, or array reads the algorithm performs as a function of the input size `n`. Counting is exact, repeatable, and portable.",
        "Wall-clock timing with `std::chrono` is still useful, but only as a check. A single timing includes process start-up, cache effects, and noise from other programs. A count does not.",
        "Look at linear search. It compares the target with each element in turn and stops when it finds a match. The number of comparisons depends on where the target sits, or on whether it is there at all.",
        "```cpp\nint comparisons = 0;\nfor (int i = 0; i < n; i++) {\n    comparisons++;\n    if (data[i] == target) break;\n}\n```",
        "That counter is the whole idea. Everything in this chapter is a more careful version of it."
      ],
      code: [
        {
          title: "Listing 18.1 — counting the comparisons of a linear search",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int data[] = {4, 8, 15, 16, 23, 42};\n    int n = 6;\n    int target = 16;\n\n    int comparisons = 0;\n    int found = -1;\n    for (int i = 0; i < n; i++) {\n        comparisons++;\n        if (data[i] == target) {\n            found = i;\n            break;\n        }\n    }\n\n    cout << \"found at \" << found << \" after \" << comparisons << \" comparisons\" << endl;\n    return 0;\n}",
          output: "found at 3 after 4 comparisons"
        }
      ],
      callout: {
        type: "tip",
        title: "Count, then time",
        text: "Count operations to compare algorithms. Time them only to confirm that the constant factors are not absurd. A count of 20 against a count of 1,000,000 is a decision; a difference of 3 milliseconds is noise."
      },
      keypoints: [
        "An operation count measures work without depending on the machine.",
        "The count is a function of the input size `n`.",
        "Timing is a check, not the main tool."
      ]
    },
    {
      id: "18.2",
      title: "Big-O Notation",
      body: [
        "An exact count such as `3n + 2` is more detail than anyone needs. **Big-O notation** keeps only the part that decides the growth: `3n + 2` is `O(n)`.",
        "The rule has three steps. Drop constant factors, because they do not change how the curve bends. Keep the fastest-growing term, because it dominates for large `n`. Drop the rest.",
        "| Count | Big-O | Why |\n| --- | --- | --- |\n| `7` | `O(1)` | no dependence on `n` |\n| `3n + 2` | `O(n)` | keep `n`, drop 3 and 2 |\n| `n(n - 1) / 2` | `O(n^2)` | the `n^2` term dominates |\n| `2n + n log n` | `O(n log n)` | `n log n` grows faster |\n| `2^n` | `O(2^n)` | exponential, unusable beyond small `n` |",
        "The common classes, from cheap to hopeless: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, `O(n^3)`, `O(2^n)`, `O(n!)`.",
        "A table makes the difference concrete. For `n = 1000`, `log2 n` is about 10, `n log2 n` is about 10,000, and `n^2` is 1,000,000. Doubling `n` doubles a linear algorithm, adds one step to a logarithmic one, and multiplies a quadratic one by four.",
        "Big-O describes an upper bound on growth, not a stopwatch. An `O(n^2)` sort can beat an `O(n log n)` sort on twelve items, because the constant factor of the simple algorithm is smaller. For large inputs the class wins."
      ],
      code: [
        {
          title: "Listing 18.2 — the same input, two growth classes",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int sizes[] = {10, 100, 1000};\n\n    for (int k = 0; k < 3; k++) {\n        int n = sizes[k];\n        long long linear = 0;\n        long long quadratic = 0;\n\n        for (int i = 0; i < n; i++) linear++;\n        for (int i = 0; i < n; i++)\n            for (int j = 0; j < n; j++) quadratic++;\n\n        cout << n << \" \" << linear << \" \" << quadratic << endl;\n    }\n    return 0;\n}",
          output: "10 10 100\n100 100 10000\n1000 1000 1000000"
        }
      ],
      callout: {
        type: "note",
        title: "Logarithms in this book",
        text: "`log n` in algorithm analysis means `log2 n`, the number of times you can halve `n` before reaching 1. The base changes the value by a constant factor, and Big-O ignores constant factors."
      },
      walkthrough: {
        title: "Counting a nested loop",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 3;\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) {\n            count++;\n        }\n    }\n    cout << count << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { n: "3" }, note: "The input size is 3." },
          { line: 6, vars: { n: "3", count: "0" }, note: "The counter starts at 0." },
          { line: 7, vars: { n: "3", count: "0", i: "0" }, note: "The outer loop starts. Its body runs three times." },
          { line: 8, vars: { n: "3", count: "0", i: "0", j: "0" }, note: "For each `i`, the inner loop runs three times." },
          { line: 9, vars: { n: "3", count: "1", i: "0", j: "0" }, note: "One increment. The inner loop will do this three times per outer pass." },
          { line: 12, vars: { n: "3", count: "9", i: "2", j: "2" }, note: "Three outer passes times three inner passes is 9, so the count is `n * n` and the algorithm is O(n^2)." }
        ]
      },
      keypoints: [
        "Drop constants and lower-order terms to get Big-O.",
        "`O(n log n)` is much better than `O(n^2)` for large `n`.",
        "Big-O hides constant factors, so small inputs can behave differently."
      ]
    },
    {
      id: "18.3",
      title: "Best, Average, and Worst Case",
      body: [
        "The same algorithm can do different amounts of work on different inputs of the same size. Linear search finds the first element in one comparison and misses entirely after `n` comparisons.",
        "The **best case** is the cheapest input. The **worst case** is the most expensive. The **average case** is the expected cost over a stated distribution of inputs, and it needs that distribution to mean anything.",
        "| Case | Input for linear search | Comparisons |\n| --- | --- | --- |\n| Best | target is the first element | 1 |\n| Average | target is present, any position | about `n / 2` |\n| Worst | target is absent | `n` |",
        "Report the worst case unless you have a reason not to. It is the promise you make to every user, including the one with the awkward input. The average case is a bonus, not a guarantee.",
        "Insertion sort shows the same split. On already sorted data it makes one comparison per element and no shifts, which is `O(n)`. On reversed data it shifts every element across the whole array, which is `O(n^2)`."
      ],
      code: [
        {
          title: "Listing 18.3 — three inputs, three counts",
          code: "#include <iostream>\nusing namespace std;\n\nint countComparisons(const int data[], int n, int target) {\n    int comparisons = 0;\n    for (int i = 0; i < n; i++) {\n        comparisons++;\n        if (data[i] == target) break;\n    }\n    return comparisons;\n}\n\nint main() {\n    int data[] = {4, 8, 15, 16, 23, 42};\n    cout << countComparisons(data, 6, 4) << endl;\n    cout << countComparisons(data, 6, 16) << endl;\n    cout << countComparisons(data, 6, 99) << endl;\n    return 0;\n}",
          output: "1\n4\n6"
        }
      ],
      callout: {
        type: "warning",
        title: "An average needs a distribution",
        text: "\"About n/2\" assumes every position is equally likely and that the target is present. Change either assumption and the average changes. Say which one you mean."
      }
    },
    {
      id: "18.4",
      title: "Linear Search and Binary Search",
      body: [
        "Linear search looks at every element in turn. It works on any array, sorted or not, and costs `O(n)`.",
        "**Binary search** needs the array sorted. It looks at the middle element, then throws away the half that cannot contain the target. Each step halves what is left, so the cost is `O(log n)`.",
        "For one thousand elements, linear search needs up to 1,000 comparisons and binary search needs about 10. For one million, it is 1,000,000 against about 20. That is the difference between a click and a coffee break.",
        "The price is the sort. Sorting once costs `O(n log n)`, so binary search pays off when you search many times. One search in unsorted data is cheaper with a plain loop.",
        "The loop must be written carefully. `mid = (low + high) / 2` is correct while `low + high` fits in an `int`. For very large indexes, write `low + (high - low) / 2` to avoid overflow."
      ],
      code: [
        {
          title: "Listing 18.4 — binary search with a step counter",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int data[] = {2, 4, 6, 8, 10, 12, 14, 16, 18, 20};\n    int n = 10;\n    int target = 14;\n\n    int low = 0;\n    int high = n - 1;\n    int steps = 0;\n    int found = -1;\n\n    while (low <= high) {\n        steps++;\n        int mid = low + (high - low) / 2;\n        if (data[mid] == target) {\n            found = mid;\n            break;\n        } else if (data[mid] < target) {\n            low = mid + 1;\n        } else {\n            high = mid - 1;\n        }\n    }\n\n    cout << \"found at \" << found << \" in \" << steps << \" steps\" << endl;\n    return 0;\n}",
          output: "found at 6 in 4 steps"
        }
      ],
      walkthrough: {
        title: "Halving the range",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int data[] = {2, 4, 6, 8, 10, 12, 14, 16};\n    int low = 0;\n    int high = 7;\n    int target = 14;\n    while (low <= high) {\n        int mid = (low + high) / 2;\n        if (data[mid] == target) break;\n        else if (data[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    cout << low << \" \" << high << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { target: "14" }, note: "Eight sorted values, indexes 0 to 7." },
          { line: 6, vars: { low: "0", high: "7", target: "14" }, note: "The range starts as the whole array." },
          { line: 10, vars: { low: "0", high: "7", mid: "3", target: "14" }, note: "mid is 3, and `data[3]` is 8. 8 < 14, so the answer is to the right." },
          { line: 12, vars: { low: "4", high: "7", mid: "3", target: "14" }, note: "Discard indexes 0 to 3. Four values remain." },
          { line: 10, vars: { low: "4", high: "7", mid: "5", target: "14" }, note: "mid is 5, and `data[5]` is 12. Still too small." },
          { line: 12, vars: { low: "6", high: "7", mid: "5", target: "14" }, note: "Discard again. Two values remain." },
          { line: 10, vars: { low: "6", high: "7", mid: "6", target: "14" }, note: "mid is 6, and `data[6]` is 14. Found." },
          { line: 11, vars: { low: "6", high: "7", mid: "6", target: "14" }, note: "`break` leaves the loop. Three comparisons found the value in eight items." }
        ]
      },
      callout: {
        type: "warning",
        title: "Binary search on unsorted data is wrong, not slow",
        text: "It does not fail loudly. It returns \"not found\" for values that are present, because it discarded the half that held them."
      }
    },
    {
      id: "18.5",
      title: "Primality: Trial Division and the Square-Root Rule",
      body: [
        "A prime is a whole number greater than 1 whose only divisors are 1 and itself. The obvious test tries every divisor from 2 to `n - 1`. That is `O(n)` divisions.",
        "The improvement comes from a fact about factors: if `n = a * b` with `a <= b`, then `a <= sqrt(n)`. Every composite number has a factor no larger than its square root. So the loop can stop at `sqrt(n)`.",
        "That turns `O(n)` into `O(sqrt(n))`. For one million, the count falls from about a million divisions to about one thousand.",
        "The loop condition `d * d <= n` avoids calling `sqrt` on every pass and avoids floating-point error. Cast to `long long` before multiplying if `n` can be large, or `d * d` overflows.",
        "This is a good example of the whole chapter: the algorithm did not get faster by better code. It got faster by using a fact about the problem."
      ],
      code: [
        {
          title: "Listing 18.5 — counting the divisions",
          code: "#include <iostream>\nusing namespace std;\n\nbool isPrime(int n, long long& divisions) {\n    if (n < 2) return false;\n    for (long long d = 2; d * d <= n; d++) {\n        divisions++;\n        if (n % d == 0) return false;\n    }\n    return true;\n}\n\nint main() {\n    int tests[] = {97, 91, 1000003};\n    for (int k = 0; k < 3; k++) {\n        int n = tests[k];\n        long long divisions = 0;\n        bool prime = isPrime(n, divisions);\n        cout << n << \" \" << (prime ? \"prime\" : \"composite\") << \" \" << divisions << \" divisions\" << endl;\n    }\n    return 0;\n}",
          output: "97 prime 8 divisions\n91 composite 6 divisions\n1000003 prime 999 divisions"
        }
      ],
      callout: {
        type: "note",
        title: "Why 91 is the useful test",
        text: "91 = 7 * 13. The loop finds the small factor 7 quickly and stops, so a composite number is often cheaper than a prime of the same size."
      }
    },
    {
      id: "18.6",
      title: "Recursion, Space, and Amortised Cost",
      body: [
        "The naive recursive Fibonacci function calls itself twice per step. The number of calls grows like `2^n`, so `fib(40)` takes about a thousand million calls. The memoised version stores each answer once and costs `O(n)` time and `O(n)` space.",
        "**Space complexity** counts memory, not time. A loop that sums an array needs `O(1)` extra space. A memo table needs `O(n)`. A recursive function needs stack frames, one per level of depth, so deep recursion costs space even when it does no allocation.",
        "`vector::push_back` looks like it costs `O(1)`, and it does on average. When the buffer is full, the vector allocates a bigger one and copies everything, which is `O(n)` for that single call. Because the capacity doubles, those expensive copies are rare, and the **amortised** cost per push is still `O(1)`.",
        "The last rule of the chapter is the most practical: measure before you optimise. A clear `O(n^2)` loop over twenty items beats a clever `O(n log n)` structure that nobody can read. Optimise the part that the profile names, not the part that looks slow."
      ],
      code: [
        {
          title: "Listing 18.6 — exponential against linear",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nlong long calls = 0;\n\nlong long fibNaive(int n) {\n    calls++;\n    if (n < 2) return n;\n    return fibNaive(n - 1) + fibNaive(n - 2);\n}\n\nlong long fibMemo(int n, vector<long long>& memo) {\n    if (n < 2) return n;\n    if (memo[n] != -1) return memo[n];\n    memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);\n    return memo[n];\n}\n\nint main() {\n    cout << \"fib(20) = \" << fibNaive(20) << \" after \" << calls << \" calls\" << endl;\n\n    vector<long long> memo(31, -1);\n    cout << \"fib(30) = \" << fibMemo(30, memo) << endl;\n    return 0;\n}",
          output: "fib(20) = 6765 after 21891 calls\nfib(30) = 832040"
        }
      ],
      callout: {
        type: "tip",
        title: "The trade is time for space",
        text: "Memoisation buys speed with memory. When memory is the limit, use the iterative version, which keeps only the last two values and costs `O(1)` space."
      },
      keypoints: [
        "Naive Fibonacci is `O(2^n)`; memoised Fibonacci is `O(n)`.",
        "Space complexity counts memory, including stack frames.",
        "`push_back` is amortised `O(1)` because capacity doubles.",
        "Measure before you optimise."
      ]
    }
  ],
  examples: [
    {
      title: "Two algorithms, one answer",
      statement: "Compute the sum of the squares from 1 to 1000 twice: once with a loop and once with the closed formula n(n+1)(2n+1)/6. Count the loop's operations and show that both answers agree.",
      approach: [
        "The loop does one multiplication and one addition per value, so about `2n` operations.",
        "The formula does a fixed number of operations, whatever `n` is.",
        "Print both results and the operation count."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 1000;\n    long long loopSum = 0;\n    long long operations = 0;\n\n    for (int i = 1; i <= n; i++) {\n        loopSum += (long long)i * i;\n        operations += 2;\n    }\n\n    long long formula = (long long)n * (n + 1) * (2LL * n + 1) / 6;\n\n    cout << loopSum << \" \" << formula << endl;\n    cout << \"loop operations: \" << operations << endl;\n    return 0;\n}",
      output: "333833500 333833500\nloop operations: 2000",
      discussion: "The formula is `O(1)` and the loop is `O(n)`. Both are correct. The formula is better here because the mathematics is known; when no formula exists, the loop is the honest answer."
    },
    {
      title: "How many comparisons can binary search need?",
      statement: "For a sorted array of one million values, compute the largest number of comparisons binary search can make.",
      approach: [
        "Each comparison halves the range, so the count is the number of halvings needed to reach one element.",
        "Halve with `(n + 1) / 2` and count the steps.",
        "Report the count, not a timing."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 1000000;\n    int steps = 0;\n    while (n > 1) {\n        n = (n + 1) / 2;\n        steps++;\n    }\n    cout << \"at most \" << steps << \" comparisons\" << endl;\n    return 0;\n}",
      output: "at most 20 comparisons",
      discussion: "Twenty comparisons for a million values is the power of `O(log n)`. Linear search would need up to a million."
    },
    {
      title: "Counting the pairs in a nested loop",
      statement: "Count how many pairs of different elements a double loop visits for n = 10, and compare the count with n(n-1)/2.",
      approach: [
        "The inner loop starts at `i + 1`, so each pair is visited once.",
        "Count the visits in a variable.",
        "Compare with the formula."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 10;\n    int pairs = 0;\n    for (int i = 0; i < n; i++)\n        for (int j = i + 1; j < n; j++)\n            pairs++;\n\n    int formula = n * (n - 1) / 2;\n    cout << pairs << \" \" << formula << endl;\n    return 0;\n}",
      output: "45 45",
      discussion: "The count is `n(n-1)/2`, which is `O(n^2)`. The factor of one half does not change the class, and Big-O drops it."
    }
  ],
  problems: [
    {
      title: "Count the worst case",
      level: 1,
      prompt: "Write a program with a linear search over `{3, 9, 27, 81, 243}` that counts comparisons. Search for 243 and for 100, and print both counts.",
      hint: "The count for a missing value is the length of the array.",
      solution: "#include <iostream>\nusing namespace std;\n\nint countComparisons(const int data[], int n, int target) {\n    int comparisons = 0;\n    for (int i = 0; i < n; i++) {\n        comparisons++;\n        if (data[i] == target) break;\n    }\n    return comparisons;\n}\n\nint main() {\n    int data[] = {3, 9, 27, 81, 243};\n    cout << countComparisons(data, 5, 243) << endl;\n    cout << countComparisons(data, 5, 100) << endl;\n    return 0;\n}",
      output: "5\n5",
      explain: "The last element and a missing value both cost five comparisons, which is the worst case for this array."
    },
    {
      title: "Rank the growth classes",
      level: 1,
      prompt: "Print a table for n = 10, 100, and 1000 with the values of `n`, `n * n`, and `n * n * n`. Then state which column grows fastest.",
      hint: "Use `long long` for the cubic column.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int sizes[] = {10, 100, 1000};\n    for (int k = 0; k < 3; k++) {\n        long long n = sizes[k];\n        cout << n << \" \" << n * n << \" \" << n * n * n << endl;\n    }\n    return 0;\n}",
      output: "10 100 1000\n100 10000 1000000\n1000 1000000 1000000000",
      explain: "Each step up in `n` multiplies the square by 100 and the cube by 1000. The cubic column grows fastest."
    },
    {
      title: "Binary search step count",
      level: 2,
      prompt: "Search for 1 in the sorted array 1 to 1000 with binary search. Print the index found and the number of comparisons.",
      hint: "Build the array in a loop, then use `low + (high - low) / 2`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int data[1000];\n    for (int i = 0; i < 1000; i++) data[i] = i + 1;\n\n    int target = 1;\n    int low = 0, high = 999, steps = 0, found = -1;\n    while (low <= high) {\n        steps++;\n        int mid = low + (high - low) / 2;\n        if (data[mid] == target) { found = mid; break; }\n        else if (data[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    cout << found << \" \" << steps << endl;\n    return 0;\n}",
      output: "0 9",
      explain: "The value is at index 0, but binary search still needs nine comparisons to narrow the range down to it."
    },
    {
      title: "Count the primes below 100",
      level: 2,
      prompt: "Count the primes below 100 with the square-root rule, and print the count and the total number of divisions performed.",
      hint: "Reuse the `isPrime` function with a reference counter.",
      solution: "#include <iostream>\nusing namespace std;\n\nbool isPrime(int n, long long& divisions) {\n    if (n < 2) return false;\n    for (long long d = 2; d * d <= n; d++) {\n        divisions++;\n        if (n % d == 0) return false;\n    }\n    return true;\n}\n\nint main() {\n    int count = 0;\n    long long divisions = 0;\n    for (int n = 2; n < 100; n++) {\n        if (isPrime(n, divisions)) count++;\n    }\n    cout << count << \" \" << divisions << endl;\n    return 0;\n}",
      output: "25 235",
      explain: "There are 25 primes below 100. The square-root rule keeps the total divisions in the low hundreds instead of the low thousands."
    },
    {
      title: "Find a duplicate two ways",
      level: 3,
      prompt: "Given `{4, 2, 7, 2, 9}`, find the first repeated value by comparing every pair, and print the value and the number of comparisons. Then explain how sorting first would change the cost.",
      hint: "The inner loop starts at `i + 1` and stops at the first match.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {4, 2, 7, 2, 9};\n    int n = 5;\n    int comparisons = 0;\n    int duplicate = -1;\n\n    for (int i = 0; i < n && duplicate == -1; i++) {\n        for (int j = i + 1; j < n; j++) {\n            comparisons++;\n            if (a[i] == a[j]) { duplicate = a[i]; break; }\n        }\n    }\n\n    cout << duplicate << \" after \" << comparisons << \" comparisons\" << endl;\n    return 0;\n}",
      output: "2 after 6 comparisons",
      explain: "The pair scan is `O(n^2)`. Sorting first costs `O(n log n)` and then equal neighbours are adjacent, so the whole job becomes `O(n log n)`."
    },
    {
      title: "Watch the capacity double",
      level: 3,
      prompt: "Push 20 values into a `vector<int>` and print the capacity whenever it changes. Explain why the total copying is still linear.",
      hint: "Compare `size()` with `capacity()` after each push.",
      solution: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    size_t lastCapacity = 0;\n    for (int i = 1; i <= 20; i++) {\n        v.push_back(i);\n        if (v.capacity() != lastCapacity) {\n            lastCapacity = v.capacity();\n            cout << \"size \" << v.size() << \" capacity \" << v.capacity() << endl;\n        }\n    }\n    return 0;\n}",
      output: "size 1 capacity 1\nsize 2 capacity 2\nsize 3 capacity 4\nsize 5 capacity 8\nsize 9 capacity 16\nsize 17 capacity 32",
      explain: "The capacity doubles, so the copies cost 1 + 2 + 4 + ... + n, which is less than 2n. Spread over n pushes, that is a constant per push."
    }
  ],
  quiz: [
    {
      q: "What is the Big-O class of `5n + 40`?",
      options: ["O(1)", "O(n)", "O(n^2)", "O(log n)"],
      answer: 1,
      explain: "Drop the constant factor 5 and the constant 40. The growth is linear."
    },
    {
      q: "An algorithm halves its range each step. What is its class?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      answer: 1,
      explain: "The number of halvings needed to reach one element grows like log n."
    },
    {
      q: "Which search needs sorted data?",
      options: ["Linear search", "Binary search", "Both", "Neither"],
      answer: 1,
      explain: "Binary search throws away half the range, which is only valid when the order is known."
    },
    {
      q: "Why can the primality loop stop at `d * d <= n`?",
      options: ["Large divisors are slow", "Every composite has a factor no larger than sqrt(n)", "Primes are always odd", "It avoids division"],
      answer: 1,
      explain: "If `n = a * b` with `a <= b`, then `a <= sqrt(n)`. Testing past the square root cannot find a new factor."
    },
    {
      q: "Naive recursive Fibonacci is which class?",
      options: ["O(n)", "O(n log n)", "O(n^2)", "O(2^n)"],
      answer: 3,
      explain: "Each call makes two more calls, so the call tree doubles at every level."
    },
    {
      q: "`push_back` on a vector is described as amortised O(1) because",
      options: ["it never copies", "capacity doubles, so expensive copies are rare", "the vector is sorted", "it uses a linked list"],
      answer: 1,
      explain: "The occasional O(n) reallocation is spread over many cheap pushes."
    }
  ]
});

window.CURRICULUM.add({
  id: 19,
  part: 3,
  title: "Sorting",
  subtitle: "Five ways to put data in order, what each one costs, and how to use the sort that ships with C++.",
  objectives: [
    "Explain what a stable sort is and when stability matters.",
    "Implement selection sort, insertion sort, bubble sort, merge sort, and quicksort.",
    "Count the comparisons and swaps of each algorithm and state its Big-O class.",
    "Sort with `std::sort` and `std::stable_sort` using functions and lambdas.",
    "Search sorted data with `lower_bound`, `upper_bound`, and `binary_search`."
  ],
  sections: [
    {
      id: "19.1",
      title: "The Sorting Problem and Stability",
      body: [
        "**Sorting** puts a collection in a stated order. The order is defined by a comparison: `a < b` for numbers, alphabetical order for words, or a rule you write for records.",
        "A sort is **in place** if it rearranges the data without a second array of the same size. It is **stable** if items that compare equal keep their original relative order. Stability matters when you sort by one field and expect the previous order to survive inside each group.",
        "| Term | Meaning |\n| --- | --- |\n| Comparison sort | learns the order only by comparing pairs |\n| In place | uses O(1) extra memory beyond the data |\n| Stable | equal items keep their input order |\n| Key | the field the comparison uses |",
        "No comparison sort can beat `O(n log n)` in the worst case. That is a proven lower bound, not a limit of imagination. The algorithms in this chapter reach it, or miss it, and the difference is the whole subject.",
        "C++ already has the good ones. `std::sort` is an introsort: quicksort, then heapsort if the recursion goes badly, then insertion sort for small pieces. `std::stable_sort` keeps equal items in order and usually costs a little more memory."
      ],
      code: [
        {
          title: "Listing 19.1 — stability, shown with equal scores",
          code: "#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nstruct Player {\n    string name;\n    int score;\n};\n\nint main() {\n    vector<Player> players = {{\"Ada\", 90}, {\"Grace\", 80}, {\"Linus\", 90}, {\"Ken\", 80}};\n\n    stable_sort(players.begin(), players.end(), [](const Player& a, const Player& b) {\n        return a.score > b.score;\n    });\n\n    for (const Player& p : players)\n        cout << p.name << \" \" << p.score << endl;\n    return 0;\n}",
          output: "Ada 90\nLinus 90\nGrace 80\nKen 80"
        }
      ],
      callout: {
        type: "key",
        title: "Stable keeps the earlier order",
        text: "Ada came before Linus in the input, and she still comes first after the stable sort. `sort` may swap them, because their scores are equal."
      },
      keypoints: [
        "A comparison sort learns order only by comparing pairs.",
        "Stable means equal items keep their input order.",
        "`O(n log n)` is the best a comparison sort can guarantee."
      ]
    },
    {
      id: "19.2",
      title: "Selection Sort",
      body: [
        "Selection sort finds the smallest remaining item and swaps it into place, then repeats on the rest. After `i` passes, the first `i` positions are final.",
        "The comparison count does not depend on the input: the inner loop always scans the whole unsorted part. That is `n(n-1)/2` comparisons, which is `O(n^2)` in every case.",
        "The swap count is small, at most `n - 1`. That makes selection sort attractive when moving an item is expensive and comparing is cheap.",
        "It is not stable, because a long-distance swap can jump an equal item over another one."
      ],
      code: [
        {
          title: "Listing 19.2 — selection sort with counters",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {5, 1, 4, 2, 8};\n    int n = 5;\n    int comparisons = 0;\n    int swaps = 0;\n\n    for (int i = 0; i < n - 1; i++) {\n        int minIndex = i;\n        for (int j = i + 1; j < n; j++) {\n            comparisons++;\n            if (a[j] < a[minIndex]) minIndex = j;\n        }\n        if (minIndex != i) {\n            swap(a[i], a[minIndex]);\n            swaps++;\n        }\n    }\n\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl;\n    cout << \"comparisons \" << comparisons << \" swaps \" << swaps << endl;\n    return 0;\n}",
          output: "1 2 4 5 8\ncomparisons 10 swaps 2"
        }
      ],
      walkthrough: {
        title: "One pass of selection sort",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {5, 1, 4, 2, 8};\n    int minIndex = 0;\n    for (int j = 1; j < 5; j++) {\n        if (a[j] < a[minIndex]) minIndex = j;\n    }\n    swap(a[0], a[minIndex]);\n    for (int i = 0; i < 5; i++) cout << a[i] << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { minIndex: "0", a: "5 1 4 2 8" }, note: "The first pass assumes index 0 holds the smallest value." },
          { line: 7, vars: { minIndex: "0", j: "1", a: "5 1 4 2 8" }, note: "Compare 1 with 5. It is smaller, so the minimum moves." },
          { line: 7, vars: { minIndex: "1", j: "2", a: "5 1 4 2 8" }, note: "4 is not smaller than 1." },
          { line: 7, vars: { minIndex: "1", j: "3", a: "5 1 4 2 8" }, note: "2 is not smaller than 1." },
          { line: 7, vars: { minIndex: "1", j: "4", a: "5 1 4 2 8" }, note: "8 is not smaller than 1. The scan ends with minIndex 1." },
          { line: 10, vars: { minIndex: "1", a: "1 5 4 2 8" }, note: "Swap positions 0 and 1. The smallest value is now final." }
        ]
      },
      callout: {
        type: "note",
        title: "Always the same count",
        text: "Selection sort makes 10 comparisons for 5 items whether the data is sorted, reversed, or random. Only the swaps change."
      }
    },
    {
      id: "19.3",
      title: "Insertion Sort",
      body: [
        "Insertion sort keeps a sorted prefix and inserts the next item into it, shifting larger items one place to the right. It is how most people sort a hand of cards.",
        "On random data it costs about `n^2 / 4` comparisons, which is `O(n^2)`. On already sorted data it makes one comparison per item and no shifts, which is `O(n)`. That makes it the best choice for data that is almost in order.",
        "It is stable, in place, and fast for small arrays. That is why `std::sort` uses insertion sort for pieces below about sixteen elements.",
        "The inner loop must test `j >= 0` **before** `a[j] > key`. C++ evaluates `&&` left to right and stops at the first false, so the order of the two tests is what keeps the read inside the array."
      ],
      code: [
        {
          title: "Listing 19.3 — insertion sort with counters",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {5, 1, 4, 2, 8};\n    int n = 5;\n    int comparisons = 0;\n    int shifts = 0;\n\n    for (int i = 1; i < n; i++) {\n        int key = a[i];\n        int j = i - 1;\n        while (j >= 0) {\n            comparisons++;\n            if (a[j] <= key) break;\n            a[j + 1] = a[j];\n            shifts++;\n            j--;\n        }\n        a[j + 1] = key;\n    }\n\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl;\n    cout << \"comparisons \" << comparisons << \" shifts \" << shifts << endl;\n    return 0;\n}",
          output: "1 2 4 5 8\ncomparisons 7 shifts 4"
        }
      ],
      walkthrough: {
        title: "Inserting 4 into the sorted prefix",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {1, 5, 4, 2, 8};\n    int key = a[2];\n    int j = 1;\n    while (j >= 0 && a[j] > key) {\n        a[j + 1] = a[j];\n        j--;\n    }\n    a[j + 1] = key;\n    for (int i = 0; i < 5; i++) cout << a[i] << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { key: "4", j: "1", a: "1 5 4 2 8" }, note: "The prefix 1, 5 is already sorted. The key is 4, at index 2." },
          { line: 7, vars: { key: "4", j: "1", a: "1 5 4 2 8" }, note: "5 > 4, so 5 must move right." },
          { line: 8, vars: { key: "4", j: "1", a: "1 5 5 2 8" }, note: "Copy 5 into the slot at index 2. The key is safe in its own variable." },
          { line: 9, vars: { key: "4", j: "0", a: "1 5 5 2 8" }, note: "Step left and test again." },
          { line: 7, vars: { key: "4", j: "0", a: "1 5 5 2 8" }, note: "1 > 4 is false, so the loop stops. Index 1 is the right slot." },
          { line: 11, vars: { key: "4", j: "0", a: "1 4 5 2 8" }, note: "Store the key at index 1. The prefix is sorted again." }
        ]
      },
      callout: {
        type: "tip",
        title: "Nearly sorted is its home",
        text: "Insertion sort on data that is already in order is `O(n)`. That is why it is the inner sort of the standard library for small pieces."
      }
    },
    {
      id: "19.4",
      title: "Bubble Sort with an Early Exit",
      body: [
        "Bubble sort compares neighbours and swaps them when they are out of order. After one pass, the largest item has bubbled to the end.",
        "The plain version always makes `n - 1` passes, which is `O(n^2)` even on sorted data. The **early exit** version stops as soon as a pass makes no swaps, which makes sorted input `O(n)`.",
        "Bubble sort is worth reading because the idea is simple and the counters are easy to follow. It is not worth using: insertion sort does the same job with fewer moves, and `std::sort` beats both.",
        "| Algorithm | Best | Average | Worst | Swaps | Stable |\n| --- | --- | --- | --- | --- | --- |\n| Selection | O(n^2) | O(n^2) | O(n^2) | O(n) | no |\n| Insertion | O(n) | O(n^2) | O(n^2) | O(n^2) | yes |\n| Bubble | O(n) | O(n^2) | O(n^2) | O(n^2) | yes |"
      ],
      code: [
        {
          title: "Listing 19.4 — bubble sort that stops early",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {5, 1, 4, 2, 8};\n    int n = 5;\n    int passes = 0;\n    int comparisons = 0;\n    bool swapped = true;\n\n    for (int i = 0; i < n - 1 && swapped; i++) {\n        swapped = false;\n        passes++;\n        for (int j = 0; j < n - 1 - i; j++) {\n            comparisons++;\n            if (a[j] > a[j + 1]) {\n                swap(a[j], a[j + 1]);\n                swapped = true;\n            }\n        }\n    }\n\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl;\n    cout << \"passes \" << passes << \" comparisons \" << comparisons << endl;\n    return 0;\n}",
          output: "1 2 4 5 8\npasses 3 comparisons 9"
        }
      ],
      callout: {
        type: "warning",
        title: "The early exit is not a fix",
        text: "It helps sorted data and does nothing for reversed data. The worst case is still `O(n^2)`."
      }
    },
    {
      id: "19.5",
      title: "Merge Sort",
      body: [
        "**Divide and conquer**: split the array in half, sort each half, then merge the two sorted halves. The merge walks both halves once and takes the smaller front item each time.",
        "The splitting costs `O(log n)` levels and each level merges `n` items, so the total is `O(n log n)` in every case. That is the guarantee selection, insertion, and bubble sort cannot give.",
        "The price is memory: the merge needs a temporary array of `n` items, so merge sort is not in place. It is stable if the merge takes from the left half when the two front items are equal.",
        "```cpp\nwhile (i < n1 && j < n2) {\n    if (left[i] <= right[j]) temp[k++] = left[i++];\n    else temp[k++] = right[j++];\n}\n```",
        "The `<=` is the whole stability argument. With `<` the right half would win ties, and equal items would change order."
      ],
      code: [
        {
          title: "Listing 19.5 — merge sort on eight values",
          code: "#include <iostream>\nusing namespace std;\n\nvoid merge(int a[], int left, int mid, int right, int& merges) {\n    int n1 = mid - left + 1;\n    int n2 = right - mid;\n    int L[8], R[8];\n\n    for (int i = 0; i < n1; i++) L[i] = a[left + i];\n    for (int j = 0; j < n2; j++) R[j] = a[mid + 1 + j];\n\n    int i = 0, j = 0, k = left;\n    while (i < n1 && j < n2) {\n        if (L[i] <= R[j]) a[k++] = L[i++];\n        else a[k++] = R[j++];\n    }\n    while (i < n1) a[k++] = L[i++];\n    while (j < n2) a[k++] = R[j++];\n    merges++;\n}\n\nvoid mergeSort(int a[], int left, int right, int& merges) {\n    if (left >= right) return;\n    int mid = left + (right - left) / 2;\n    mergeSort(a, left, mid, merges);\n    mergeSort(a, mid + 1, right, merges);\n    merge(a, left, mid, right, merges);\n}\n\nint main() {\n    int a[] = {38, 27, 43, 3, 9, 82, 10, 1};\n    int merges = 0;\n    mergeSort(a, 0, 7, merges);\n\n    for (int i = 0; i < 8; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl;\n    cout << \"merges \" << merges << endl;\n    return 0;\n}",
          output: "1 3 9 10 27 38 43 82\nmerges 7"
        }
      ],
      walkthrough: {
        title: "One merge step",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int left[] = {1, 4, 9};\n    int right[] = {2, 3, 10};\n    int i = 0, j = 0;\n    int merged[6];\n    int k = 0;\n    while (i < 3 && j < 3) {\n        if (left[i] <= right[j]) merged[k++] = left[i++];\n        else merged[k++] = right[j++];\n    }\n    while (i < 3) merged[k++] = left[i++];\n    while (j < 3) merged[k++] = right[j++];\n    for (int t = 0; t < 6; t++) cout << merged[t] << \" \";\n    cout << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { i: "0", j: "0", k: "0" }, note: "Both halves are sorted. Compare their front items." },
          { line: 11, vars: { i: "1", j: "0", k: "1" }, note: "1 <= 2, so 1 goes first and the left index advances." },
          { line: 12, vars: { i: "1", j: "1", k: "2" }, note: "4 > 2, so 2 goes next and the right index advances." },
          { line: 12, vars: { i: "1", j: "2", k: "3" }, note: "4 > 3, so 3 goes next." },
          { line: 11, vars: { i: "2", j: "2", k: "4" }, note: "4 <= 10, so 4 goes next." },
          { line: 11, vars: { i: "3", j: "2", k: "5" }, note: "9 <= 10, so 9 goes next. The left half is now empty." },
          { line: 14, vars: { i: "3", j: "3", k: "6" }, note: "The loop ends. The leftover 10 is copied, and the merged array is 1 2 3 4 9 10." }
        ]
      }
    },
    {
      id: "19.6",
      title: "Quicksort",
      body: [
        "Quicksort picks a **pivot**, partitions the array so that smaller items are on the left and larger items on the right, then sorts both sides. After the partition the pivot is in its final place.",
        "The partition below is Lomuto's scheme: the pivot is the last item, and `i` marks the end of the \"smaller\" region. Every item smaller than the pivot is swapped to the front.",
        "Average cost is `O(n log n)`. Worst case is `O(n^2)`, which happens when the pivot is always the smallest or largest item, as it is on already sorted data with this pivot choice. Random or median pivots make that unlikely.",
        "Quicksort is in place and usually faster than merge sort because it touches memory in a friendlier order. It is not stable.",
        "```cpp\nint pivot = a[high];\nint i = low - 1;\nfor (int j = low; j < high; j++)\n    if (a[j] <= pivot) swap(a[++i], a[j]);\nswap(a[i + 1], a[high]);\nreturn i + 1;\n```"
      ],
      code: [
        {
          title: "Listing 19.6 — quicksort with Lomuto partition",
          code: "#include <iostream>\nusing namespace std;\n\nint partition(int a[], int low, int high) {\n    int pivot = a[high];\n    int i = low - 1;\n    for (int j = low; j < high; j++) {\n        if (a[j] <= pivot) {\n            i++;\n            swap(a[i], a[j]);\n        }\n    }\n    swap(a[i + 1], a[high]);\n    return i + 1;\n}\n\nvoid quickSort(int a[], int low, int high) {\n    if (low >= high) return;\n    int p = partition(a, low, high);\n    quickSort(a, low, p - 1);\n    quickSort(a, p + 1, high);\n}\n\nint main() {\n    int a[] = {10, 7, 8, 9, 1, 5};\n    int n = 6;\n    quickSort(a, 0, n - 1);\n\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl;\n    return 0;\n}",
          output: "1 5 7 8 9 10"
        }
      ],
      callout: {
        type: "warning",
        title: "Sorted input is the bad case here",
        text: "With the last item as pivot, sorted data splits 0 against n-1 at every step, which is `O(n^2)`. `std::sort` avoids this by choosing a better pivot and by falling back to heapsort."
      }
    },
    {
      id: "19.7",
      title: "The Standard Library Sorts",
      body: [
        "In real code you call `std::sort`. It is `O(n log n)` on average, in place, and heavily tuned. `std::stable_sort` keeps equal items in order and may use extra memory.",
        "Both take a range and an optional comparator. The comparator returns `true` when its first argument must come before its second. A **lambda** is the usual way to write one: `[](const Student& a, const Student& b) { return a.score > b.score; }`.",
        "A comparator must be a strict weak ordering: never return `true` for equal items, and never compare an item with itself as \"less\". Break that rule and `sort` may read outside the array.",
        "For sorted data, `<algorithm>` gives `lower_bound` (first item not less than the value), `upper_bound` (first item greater), `binary_search` (a bool), and `equal_range` (both bounds at once). They all cost `O(log n)` comparisons.",
        "| Task | Call |\n| --- | --- |\n| ascending | `sort(v.begin(), v.end())` |\n| descending | `sort(v.begin(), v.end(), greater<int>())` |\n| by a field | `sort(v.begin(), v.end(), cmp)` |\n| keep ties in order | `stable_sort(...)` |\n| first position of a value | `lower_bound(...)` |"
      ],
      code: [
        {
          title: "Listing 19.7 — sort by two keys, then search",
          code: "#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nstruct Student {\n    string name;\n    int score;\n};\n\nint main() {\n    vector<Student> v = {{\"Ada\", 90}, {\"Grace\", 80}, {\"Linus\", 90}, {\"Ken\", 70}};\n\n    sort(v.begin(), v.end(), [](const Student& a, const Student& b) {\n        if (a.score != b.score) return a.score > b.score;\n        return a.name < b.name;\n    });\n\n    for (const Student& s : v) cout << s.name << \" \" << s.score << endl;\n\n    vector<int> nums = {10, 20, 20, 30, 40};\n    auto lo = lower_bound(nums.begin(), nums.end(), 20);\n    auto hi = upper_bound(nums.begin(), nums.end(), 20);\n    cout << (lo - nums.begin()) << \" \" << (hi - nums.begin()) << endl;\n    cout << binary_search(nums.begin(), nums.end(), 30) << endl;\n    return 0;\n}",
          output: "Ada 90\nLinus 90\nGrace 80\nKen 70\n1 3\n1"
        }
      ],
      callout: {
        type: "tip",
        title: "Sort once, search many times",
        text: "`lower_bound` needs sorted data. Sorting costs `O(n log n)` once; each later search costs `O(log n)` instead of `O(n)`."
      },
      keypoints: [
        "`std::sort` is the default; `std::stable_sort` keeps ties in order.",
        "A comparator returns true when the first argument comes first.",
        "`lower_bound` and `upper_bound` search sorted ranges in `O(log n)`."
      ]
    }
  ],
  examples: [
    {
      title: "Sorting words by length, then alphabetically",
      statement: "Sort the words `pear, fig, apple, kiwi, date` by length, shortest first, and alphabetically inside each length.",
      approach: [
        "Write a comparator that compares lengths first.",
        "When the lengths are equal, compare the words.",
        "Print the result on one line."
      ],
      code: "#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<string> words = {\"pear\", \"fig\", \"apple\", \"kiwi\", \"date\"};\n\n    sort(words.begin(), words.end(), [](const string& a, const string& b) {\n        if (a.size() != b.size()) return a.size() < b.size();\n        return a < b;\n    });\n\n    for (size_t i = 0; i < words.size(); i++)\n        cout << (i ? \" \" : \"\") << words[i];\n    cout << endl;\n    return 0;\n}",
      output: "fig date kiwi pear apple",
      discussion: "Two keys in one comparator is the standard way to break ties. The first test decides most pairs; the second only runs when the lengths match."
    },
    {
      title: "Insertion sort on nearly sorted data",
      statement: "Count the comparisons insertion sort makes on `{1, 2, 3, 4, 5}` and on `{5, 4, 3, 2, 1}`. Explain the difference.",
      approach: [
        "Use one function that returns the comparison count.",
        "Run it on both arrays.",
        "Compare the two counts with the best and worst case."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint insertionComparisons(int a[], int n) {\n    int comparisons = 0;\n    for (int i = 1; i < n; i++) {\n        int key = a[i];\n        int j = i - 1;\n        while (j >= 0) {\n            comparisons++;\n            if (a[j] <= key) break;\n            a[j + 1] = a[j];\n            j--;\n        }\n        a[j + 1] = key;\n    }\n    return comparisons;\n}\n\nint main() {\n    int sorted[] = {1, 2, 3, 4, 5};\n    int reversed[] = {5, 4, 3, 2, 1};\n    cout << insertionComparisons(sorted, 5) << endl;\n    cout << insertionComparisons(reversed, 5) << endl;\n    return 0;\n}",
      output: "4\n10",
      discussion: "Sorted data needs one comparison per item, which is the best case. Reversed data needs every pair, which is the worst case."
    },
    {
      title: "Two pointers on a sorted array",
      statement: "In the sorted array `{1, 2, 3, 4, 5, 6}`, find two values that add to 9. Print the pair and the number of comparisons.",
      approach: [
        "Start one pointer at each end.",
        "If the sum is too small, move the left pointer right. If it is too large, move the right pointer left.",
        "Stop when the pointers meet."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {1, 2, 3, 4, 5, 6};\n    int n = 6;\n    int target = 9;\n    int left = 0, right = n - 1, comparisons = 0;\n\n    while (left < right) {\n        comparisons++;\n        int sum = a[left] + a[right];\n        if (sum == target) break;\n        else if (sum < target) left++;\n        else right--;\n    }\n\n    cout << a[left] << \" + \" << a[right] << \" = \" << target << \" after \" << comparisons << \" comparisons\" << endl;\n    return 0;\n}",
      output: "3 + 6 = 9 after 3 comparisons",
      discussion: "The two-pointer scan is `O(n)` and needs no extra memory. The brute-force version compares every pair, which is `O(n^2)`."
    }
  ],
  problems: [
    {
      title: "Sort three numbers with ifs",
      level: 1,
      prompt: "Read three integers and print them in ascending order using only comparisons and `swap`. Do not use `sort`.",
      hint: "Three comparisons are enough: compare the first two, then the last two, then the first two again.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cout << \"Enter three integers:\" << endl;\n    cin >> a >> b >> c;\n\n    if (a > b) swap(a, b);\n    if (b > c) swap(b, c);\n    if (a > b) swap(a, b);\n\n    cout << a << \" \" << b << \" \" << c << endl;\n    return 0;\n}",
      stdin: "3 1 2",
      output: "Enter three integers:\n1 2 3",
      explain: "The three swaps form a sorting network for three items. Every input order ends sorted."
    },
    {
      title: "Selection sort, descending",
      level: 1,
      prompt: "Sort `{4, 9, 1, 7, 3}` from largest to smallest with selection sort. Print the array and the number of swaps.",
      hint: "Change the comparison to `>` and look for the largest remaining item.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {4, 9, 1, 7, 3};\n    int n = 5, swaps = 0;\n\n    for (int i = 0; i < n - 1; i++) {\n        int maxIndex = i;\n        for (int j = i + 1; j < n; j++)\n            if (a[j] > a[maxIndex]) maxIndex = j;\n        if (maxIndex != i) {\n            swap(a[i], a[maxIndex]);\n            swaps++;\n        }\n    }\n\n    for (int i = 0; i < n; i++) cout << (i ? \" \" : \"\") << a[i];\n    cout << endl << \"swaps \" << swaps << endl;\n    return 0;\n}",
      output: "9 7 4 3 1\nswaps 4",
      explain: "Only the comparison direction changed. The count of comparisons is the same as the ascending version."
    },
    {
      title: "Merge two sorted arrays",
      level: 2,
      prompt: "Merge `{1, 4, 9}` and `{2, 3, 10, 11}` into one ascending array without using `sort`. Print the result.",
      hint: "Keep one index per array, take the smaller front item, and copy the rest at the end.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {1, 4, 9};\n    int b[] = {2, 3, 10, 11};\n    int merged[7];\n    int i = 0, j = 0, k = 0;\n\n    while (i < 3 && j < 4) {\n        if (a[i] <= b[j]) merged[k++] = a[i++];\n        else merged[k++] = b[j++];\n    }\n    while (i < 3) merged[k++] = a[i++];\n    while (j < 4) merged[k++] = b[j++];\n\n    for (int t = 0; t < 7; t++) cout << (t ? \" \" : \"\") << merged[t];\n    cout << endl;\n    return 0;\n}",
      output: "1 2 3 4 9 10 11",
      explain: "This is the merge step of merge sort. It costs one comparison per output item, so it is `O(n)`."
    },
    {
      title: "Rank students by score, then name",
      level: 2,
      prompt: "Sort `{Ada 90, Grace 80, Linus 90, Ken 70}` by score descending, and by name ascending when the scores are equal. Print each name and score.",
      hint: "A lambda with two tests: score first, name second.",
      solution: "#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nstruct Student {\n    string name;\n    int score;\n};\n\nint main() {\n    vector<Student> v = {{\"Ada\", 90}, {\"Grace\", 80}, {\"Linus\", 90}, {\"Ken\", 70}};\n    sort(v.begin(), v.end(), [](const Student& a, const Student& b) {\n        if (a.score != b.score) return a.score > b.score;\n        return a.name < b.name;\n    });\n    for (const Student& s : v) cout << s.name << \" \" << s.score << endl;\n    return 0;\n}",
      output: "Ada 90\nLinus 90\nGrace 80\nKen 70",
      explain: "The first test orders the scores. The second only runs on a tie, which is why Ada comes before Linus."
    },
    {
      title: "Count the passes of bubble sort",
      level: 2,
      prompt: "Run bubble sort with the early exit on `{1, 2, 3, 4, 5}` and print the number of passes and comparisons. Then explain the result.",
      hint: "The first pass makes no swaps, so the loop stops after it.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[] = {1, 2, 3, 4, 5};\n    int n = 5, passes = 0, comparisons = 0;\n    bool swapped = true;\n\n    for (int i = 0; i < n - 1 && swapped; i++) {\n        swapped = false;\n        passes++;\n        for (int j = 0; j < n - 1 - i; j++) {\n            comparisons++;\n            if (a[j] > a[j + 1]) {\n                swap(a[j], a[j + 1]);\n                swapped = true;\n            }\n        }\n    }\n\n    cout << \"passes \" << passes << \" comparisons \" << comparisons << endl;\n    return 0;\n}",
      output: "passes 1 comparisons 4",
      explain: "Sorted input needs one pass to prove that nothing is out of order, which is the `O(n)` best case."
    },
    {
      title: "First and last position of a value",
      level: 3,
      prompt: "In the sorted array `{10, 20, 20, 20, 30, 40}`, print the first and last index of 20 using `lower_bound` and `upper_bound`. Then print the count.",
      hint: "`upper_bound` minus `lower_bound` is the number of equal items.",
      solution: "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {10, 20, 20, 20, 30, 40};\n    auto lo = lower_bound(v.begin(), v.end(), 20);\n    auto hi = upper_bound(v.begin(), v.end(), 20);\n\n    cout << \"first \" << (lo - v.begin()) << endl;\n    cout << \"last \" << (hi - v.begin() - 1) << endl;\n    cout << \"count \" << (hi - lo) << endl;\n    return 0;\n}",
      output: "first 1\nlast 3\ncount 3",
      explain: "`lower_bound` gives the first position that is not less than 20, and `upper_bound` gives the first position greater than 20. Their difference is the count."
    }
  ],
  quiz: [
    {
      q: "Which sort is stable and in place?",
      options: ["Selection sort", "Insertion sort", "Quicksort", "Merge sort"],
      answer: 1,
      explain: "Insertion sort keeps equal items in order and needs only a constant amount of extra memory."
    },
    {
      q: "What is the worst case of quicksort with the last item as pivot?",
      options: ["O(n)", "O(n log n)", "O(n^2)", "O(2^n)"],
      answer: 2,
      explain: "Sorted or reversed input splits off one item at a time, so the recursion has n levels."
    },
    {
      q: "Why does merge sort need extra memory?",
      options: ["It stores the pivot", "The merge writes into a temporary array", "It uses recursion", "It sorts twice"],
      answer: 1,
      explain: "The merge copies the two halves into a temporary array before writing them back."
    },
    {
      q: "A comparator returns `true` for two equal items. What can happen?",
      options: ["Nothing", "The sort may read outside the array", "The sort becomes stable", "The array is reversed"],
      answer: 1,
      explain: "The comparator must be a strict weak ordering. Breaking it makes the algorithm's assumptions false."
    },
    {
      q: "Which call finds the first position of 20 in a sorted vector?",
      options: ["`find(v.begin(), v.end(), 20)`", "`lower_bound(v.begin(), v.end(), 20)`", "`binary_search(v.begin(), v.end(), 20)`", "`upper_bound(v.begin(), v.end(), 20)`"],
      answer: 1,
      explain: "`lower_bound` returns the first item not less than the value. `binary_search` only returns a bool."
    },
    {
      q: "Selection sort on five items always makes how many comparisons?",
      options: ["4", "10", "25", "It depends on the input"],
      answer: 1,
      explain: "The inner loop scans the whole unsorted part every time: 4 + 3 + 2 + 1 = 10."
    }
  ]
});
