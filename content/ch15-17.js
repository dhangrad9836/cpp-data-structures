/* Chapters 15-17 — Inheritance and polymorphism; exception handling; recursion. */

window.CURRICULUM.add({
  id: 15,
  part: 2,
  title: "Inheritance and Polymorphism",
  subtitle: "Build new classes from old ones, then let one loop call many different versions of a method without naming them.",
  objectives: [
    "Derive a class from a base class and say what it inherits.",
    "Explain the order in which constructors and destructors run in a hierarchy.",
    "Use `virtual`, `override`, and pure virtual functions to get polymorphic calls.",
    "Choose composition when inheritance is the wrong tool, and avoid object slicing."
  ],
  sections: [
    {
      id: "15.1",
      title: "Base and Derived Classes",
      body: [
        "**Inheritance** lets a new class reuse the data and behaviour of an existing one. The existing class is the **base class** (or superclass, or parent). The new class is the **derived class** (or subclass, or child). The derived class gets every member of the base class, and adds its own.",
        "The syntax names the base after a colon: `class Dog : public Animal`. The `public` keyword matters. With public inheritance, a `Dog` **is an** `Animal`, so a pointer or reference to `Animal` may refer to a `Dog`.",
        "Members marked `private` in the base are invisible to the derived class. Members marked `protected` are usable inside the derived class and still hidden from the rest of the program. Use `protected` only when a subclass really needs the value; `private` plus a getter is safer.",
        "| Access in base | Usable in derived class | Usable outside the class |\n| --- | --- | --- |\n| `public` | yes | yes |\n| `protected` | yes | no |\n| `private` | no | no |",
        "A derived class constructor must build the base part first, so it calls a base constructor in its initialiser list: `Dog(...) : Animal(n, 4), breed(b) {}`. The base constructor runs before the derived body."
      ],
      code: [
        {
          title: "Listing 15.1",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Animal {\nprotected:\n    string name;\n    int legs;\npublic:\n    Animal(const string& n, int l) : name(n), legs(l) {}\n    void describe() const {\n        cout << name << \" has \" << legs << \" legs\" << endl;\n    }\n};\n\nclass Dog : public Animal {\nprivate:\n    string breed;\npublic:\n    Dog(const string& n, const string& b) : Animal(n, 4), breed(b) {\n        cout << \"A \" << breed << \" is ready\" << endl;\n    }\n    void fetch() const {\n        cout << name << \" fetches the ball\" << endl;\n    }\n};\n\nint main() {\n    Dog d(\"Rex\", \"collie\");\n    d.describe();   // inherited from Animal\n    d.fetch();      // added by Dog\n    return 0;\n}",
          output: "A collie is ready\nRex has 4 legs\nRex fetches the ball"
        }
      ],
      callout: {
        type: "note",
        title: "Is-a, not has-a",
        text: "Inheritance means *is a*: a dog is an animal. If the relation is *has a* — a car has an engine — use a member object instead. Chapter 15.6 covers this choice."
      },
      keypoints: [
        "`class Dog : public Animal` makes Dog a kind of Animal.",
        "`protected` is visible in subclasses; `private` is not.",
        "The base constructor runs first, so it appears in the initialiser list."
      ]
    },
    {
      id: "15.2",
      title: "Constructors and Destructors in a Hierarchy",
      body: [
        "Constructors build from the ground up. When you create a `Derived` object, the base constructor runs first, then the derived constructor body. The object is never half-built when the derived part starts work.",
        "Destructors run in the opposite order: the derived destructor first, then the base destructor. The object is torn down from the most specific part to the most general.",
        "This order is a rule, not a convention. It is why a derived constructor may pass values up to its base, and why a base destructor must not use members that belong to the derived class — they are already gone.",
        "| Step | What runs |\n| --- | --- |\n| 1 | Base constructor |\n| 2 | Member objects of the derived class, in declaration order |\n| 3 | Derived constructor body |\n| 4 | Derived destructor body |\n| 5 | Member objects destroyed in reverse order |\n| 6 | Base destructor |",
        "Members declared in the base are destroyed after the derived destructor body, so any cleanup that needs those values belongs in the base destructor."
      ],
      code: [
        {
          title: "Listing 15.2",
          code: "#include <iostream>\nusing namespace std;\n\nclass Base {\npublic:\n    Base() { cout << \"Base constructed\" << endl; }\n    ~Base() { cout << \"Base destroyed\" << endl; }\n};\n\nclass Derived : public Base {\npublic:\n    Derived() { cout << \"Derived constructed\" << endl; }\n    ~Derived() { cout << \"Derived destroyed\" << endl; }\n};\n\nint main() {\n    {\n        Derived d;\n        cout << \"Inside the block\" << endl;\n    }\n    cout << \"After the block\" << endl;\n    return 0;\n}",
          output: "Base constructed\nDerived constructed\nInside the block\nDerived destroyed\nBase destroyed\nAfter the block"
        }
      ],
      walkthrough: {
        title: "Construction and destruction of one object",
        code: "#include <iostream>\nusing namespace std;\n\nclass Base {\npublic:\n    Base() { cout << \"Base constructed\" << endl; }\n    ~Base() { cout << \"Base destroyed\" << endl; }\n};\n\nclass Derived : public Base {\npublic:\n    Derived() { cout << \"Derived constructed\" << endl; }\n    ~Derived() { cout << \"Derived destroyed\" << endl; }\n};\n\nint main() {\n    Derived d;\n    return 0;\n}",
        steps: [
          { line: 17, vars: { object: "Derived" }, note: "Line 17 creates one `Derived` object. Its storage is reserved, and construction begins." },
          { line: 6, vars: { object: "Derived", step: "base constructor" }, note: "The base constructor runs first and prints `Base constructed`." },
          { line: 12, vars: { object: "Derived", step: "derived constructor" }, note: "Only now does the derived constructor body run: `Derived constructed`." },
          { line: 18, vars: { object: "Derived", step: "end of main" }, note: "At the end of `main`, `d` goes out of scope, so destruction starts." },
          { line: 13, vars: { object: "Derived", step: "derived destructor" }, note: "The derived destructor runs first: `Derived destroyed`." },
          { line: 7, vars: { object: "Derived", step: "base destructor" }, note: "The base destructor runs last: `Base destroyed`. Construction order reversed." }
        ]
      },
      keypoints: [
        "Base constructor, then derived constructor.",
        "Derived destructor, then base destructor.",
        "Pass base-class values up through the initialiser list."
      ]
    },
    {
      id: "15.3",
      title: "Virtual Functions and Polymorphism",
      body: [
        "A call through a base pointer can reach the derived version only if the method is declared `virtual` in the base. Without virtual, C++ chooses the function from the **static type** of the pointer or reference, decided when the program is compiled. With virtual, it chooses from the **dynamic type** — the type of the object that is really there — at run time.",
        "That run-time choice is **polymorphism**. It is the reason one loop can walk a `vector<Shape*>` and print the area of a rectangle, a circle, and a triangle without testing types.",
        "The keyword `override` after the derived function asks the compiler to check that the function really overrides something. Without it, a small signature mistake silently creates a new function instead of overriding, and the base version still runs.",
        "Virtual calls cost one extra lookup through the object's **vtable**. That cost is tiny compared with the flexibility, so do not avoid virtual functions to save it.",
        "A virtual function that a derived class does not override still runs the base version. The keyword does not force every subclass to provide its own."
      ],
      code: [
        {
          title: "Listing 15.3 — virtual functions dispatch at run time",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual double area() const { return 0; }\n    virtual ~Shape() {}\n};\n\nclass Rectangle : public Shape {\n    double w, h;\npublic:\n    Rectangle(double width, double height) : w(width), h(height) {}\n    double area() const override { return w * h; }\n};\n\nclass Circle : public Shape {\n    double r;\npublic:\n    Circle(double radius) : r(radius) {}\n    double area() const override { return 3.14159 * r * r; }\n};\n\nint main() {\n    vector<Shape*> shapes;\n    shapes.push_back(new Rectangle(2, 3));\n    shapes.push_back(new Circle(1));\n    double total = 0;\n    for (Shape* s : shapes) {\n        cout << s->area() << endl;\n        total += s->area();\n    }\n    cout << \"Total: \" << total << endl;\n    for (Shape* s : shapes) delete s;\n    return 0;\n}",
          output: "6\n3.14159\nTotal: 9.14159"
        },
        {
          title: "Listing 15.4 — without virtual, the pointer type decides",
          code: "#include <iostream>\nusing namespace std;\n\nclass A {\npublic:\n    void hello() const { cout << \"A::hello\" << endl; }\n};\n\nclass B : public A {\npublic:\n    void hello() const { cout << \"B::hello\" << endl; }\n};\n\nint main() {\n    B b;\n    A& ref = b;\n    ref.hello();   // not virtual: A::hello runs\n    b.hello();     // the object's own version\n    return 0;\n}",
          output: "A::hello\nB::hello"
        }
      ],
      callout: {
        type: "warning",
        title: "`override` catches the mistake",
        text: "If a derived `area` is accidentally declared `double area()` without `const`, it does not override the base `area() const`. Mark every override with `override` and the compiler will tell you."
      },
      walkthrough: {
        title: "One call through a base pointer",
        code: "#include <iostream>\nusing namespace std;\n\nclass Animal {\npublic:\n    virtual void speak() const { cout << \"...\" << endl; }\n    virtual ~Animal() {}\n};\n\nclass Cat : public Animal {\npublic:\n    void speak() const override { cout << \"meow\" << endl; }\n};\n\nint main() {\n    Animal* p = new Cat();\n    p->speak();\n    delete p;\n    return 0;\n}",
        steps: [
          { line: 16, vars: { p: "Animal* -> Cat object" }, note: "The pointer has static type `Animal*` but points to a `Cat`. The object remembers its own type." },
          { line: 17, vars: { p: "Animal* -> Cat object", call: "Cat::speak" }, note: "`speak` is virtual, so the call is resolved from the object: `Cat::speak` runs and prints `meow`." },
          { line: 18, vars: { p: "Animal* -> Cat object" }, note: "`delete` calls the destructors through the virtual destructor: Cat first, then Animal. The memory is freed." },
          { line: 19, vars: {}, note: "`main` returns 0 and the program ends." }
        ]
      },
      keypoints: [
        "`virtual` makes the object's real type decide which function runs.",
        "`override` makes the compiler check your signature.",
        "Base pointers need a virtual destructor before you delete through them."
      ]
    },
    {
      id: "15.4",
      title: "Abstract Classes and Pure Virtual Functions",
      body: [
        "A **pure virtual function** has no body in the base class: `virtual double area() const = 0;`. Any class with at least one pure virtual function is **abstract**, and the compiler refuses to create an object of that class.",
        "An abstract class is a contract. It says: every concrete subclass must supply these functions, and every part of the program may call them through a base pointer. `Shape` is the classic example: there is no sensible area for a shape in general, but every real shape has one.",
        "A class that leaves even one pure virtual function unimplemented stays abstract, and the compiler reports it at the first attempt to create an object. That is a compile-time check, not a run-time surprise.",
        "An abstract class may still have data members, ordinary functions, and a constructor. The constructor is used by subclasses, even though nobody can create the base object directly."
      ],
      code: [
        {
          title: "Listing 15.5",
          code: "#include <iostream>\n#include <iomanip>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual double area() const = 0;\n    virtual string name() const = 0;\n    virtual ~Shape() {}\n};\n\nclass Square : public Shape {\n    double side;\npublic:\n    Square(double s) : side(s) {}\n    double area() const override { return side * side; }\n    string name() const override { return \"Square\"; }\n};\n\nclass Circle : public Shape {\n    double r;\npublic:\n    Circle(double radius) : r(radius) {}\n    double area() const override { return 3.14159 * r * r; }\n    string name() const override { return \"Circle\"; }\n};\n\nint main() {\n    vector<Shape*> shapes;\n    shapes.push_back(new Square(3));\n    shapes.push_back(new Circle(1.5));\n    cout << fixed << setprecision(2);\n    for (Shape* s : shapes) cout << s->name() << \": \" << s->area() << endl;\n    for (Shape* s : shapes) delete s;\n    return 0;\n}",
          output: "Square: 9.00\nCircle: 7.07"
        }
      ],
      callout: {
        type: "tip",
        title: "Design with the base first",
        text: "Write the abstract base class from the point of view of the caller: what must every shape be able to do? Then each subclass fills in the answers. The loop in `main` never changes when a new shape is added."
      },
      keypoints: [
        "`= 0` makes a function pure virtual.",
        "A class with a pure virtual function cannot be instantiated.",
        "Abstract bases give callers one stable interface."
      ]
    },
    {
      id: "15.5",
      title: "Virtual Destructors, dynamic_cast, and Slicing",
      body: [
        "If you delete a derived object through a base pointer, the base destructor must be `virtual`. Without it, only the base destructor runs: the derived destructor — and any memory it owns — is skipped. The standard calls this undefined behaviour, and it leaks quietly.",
        "`dynamic_cast<Circle*>(s)` asks at run time whether the object really is a `Circle`. It returns a valid pointer if it is, and `nullptr` if it is not. Use it for the rare case where one subclass needs special treatment; a virtual function is usually the better design.",
        "**Object slicing** happens when a derived object is copied into a base object by value. The copy keeps only the base part, so the extra members disappear and virtual calls run the base version. Pass base-class parameters by reference or pointer to avoid it.",
        "| Mistake | What goes wrong | Fix |\n| --- | --- | --- |\n| Base destructor not virtual | Derived cleanup skipped on `delete` | `virtual ~Base() = default;` |\n| Passing by value | Object sliced; base version runs | Pass `const Base&` or `Base*` |\n| `dynamic_cast` on a reference | `bad_cast` thrown when the type is wrong | Cast pointers, or use a virtual function |"
      ],
      code: [
        {
          title: "Listing 15.6 — slicing, and a run-time type check",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual string name() const { return \"Shape\"; }\n    virtual ~Shape() {}\n};\n\nclass Circle : public Shape {\npublic:\n    string name() const override { return \"Circle\"; }\n};\n\nvoid printValue(Shape s) { cout << \"by value: \" << s.name() << endl; }\nvoid printRef(const Shape& s) { cout << \"by reference: \" << s.name() << endl; }\n\nint main() {\n    Circle c;\n    printValue(c);\n    printRef(c);\n\n    vector<Shape*> shapes;\n    shapes.push_back(new Circle());\n    shapes.push_back(new Shape());\n    int circles = 0;\n    for (Shape* s : shapes) {\n        if (dynamic_cast<Circle*>(s) != nullptr) circles++;\n    }\n    cout << \"circles: \" << circles << endl;\n    for (Shape* s : shapes) delete s;\n    return 0;\n}",
          output: "by value: Shape\nby reference: Circle\ncircles: 1"
        }
      ],
      callout: {
        type: "warning",
        title: "A base pointer needs a virtual destructor",
        text: "If a class has any virtual function, give it a virtual destructor. `virtual ~Shape() {}` costs almost nothing and prevents a whole class of leaks."
      },
      keypoints: [
        "Delete through a base pointer only when the base destructor is virtual.",
        "`dynamic_cast` answers \"is this really a Circle?\" at run time.",
        "Pass polymorphic objects by reference or pointer, never by value."
      ]
    },
    {
      id: "15.6",
      title: "Composition and Choosing a Design",
      body: [
        "**Composition** means one class holds another as a member: a `Car` has an `Engine`. The outer class controls the inner object and can replace it. Nothing about the inner class has to be public.",
        "Inheritance is for *is-a* relations that will keep the same interface. Composition is for *has-a* relations and for reuse without a promise about types. When you are unsure, start with composition: it is easier to change later.",
        "| Question | Inheritance | Composition |\n| --- | --- | --- |\n| Relation | is-a | has-a |\n| Interface | subclass must keep the base contract | outer class decides what to expose |\n| Change cost | a base change touches every subclass | inner class changes stay inside |\n| Typical use | shapes, accounts, employees | car and engine, library and books |",
        "The constructor of the outer class builds its member objects first, in declaration order, before its own body runs. That is the same rule as a base class constructor."
      ],
      code: [
        {
          title: "Listing 15.7",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Engine {\n    int cylinders;\npublic:\n    Engine(int c) : cylinders(c) {}\n    int size() const { return cylinders; }\n};\n\nclass Car {\nprivate:\n    Engine engine;\n    string model;\npublic:\n    Car(const string& m, int cylinders) : engine(cylinders), model(m) {}\n    void describe() const {\n        cout << model << \" with a \" << engine.size() << \"-cylinder engine\" << endl;\n    }\n};\n\nint main() {\n    Car car(\"Coupe\", 4);\n    car.describe();\n    return 0;\n}",
          output: "Coupe with a 4-cylinder engine"
        }
      ],
      keypoints: [
        "Composition: a class holds another object as a member.",
        "Prefer composition unless the is-a relation is real.",
        "Member objects are constructed before the outer constructor body."
      ]
    }
  ],
  examples: [
    {
      title: "Payroll with one virtual function",
      statement: "A company pays employees a base salary, and managers a base salary plus a bonus. Write a program that stores both kinds in one vector and prints each person's pay.",
      approach: [
        "Put the shared data in `Employee` and a `virtual double pay()` that returns the base salary.",
        "Let `Manager` override `pay()` to add the bonus.",
        "Keep a `vector<Employee*>` and loop once. No type test is needed.",
        "Give the base a virtual destructor before deleting through the pointers."
      ],
      code: "#include <iostream>\n#include <iomanip>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Employee {\nprotected:\n    string name;\n    double base;\npublic:\n    Employee(const string& n, double b) : name(n), base(b) {}\n    virtual double pay() const { return base; }\n    virtual string title() const { return \"Employee\"; }\n    const string& getName() const { return name; }\n    virtual ~Employee() {}\n};\n\nclass Manager : public Employee {\n    double bonus;\npublic:\n    Manager(const string& n, double b, double bo) : Employee(n, b), bonus(bo) {}\n    double pay() const override { return base + bonus; }\n    string title() const override { return \"Manager\"; }\n};\n\nint main() {\n    vector<Employee*> staff;\n    staff.push_back(new Employee(\"Ada\", 3000));\n    staff.push_back(new Manager(\"Grace\", 4000, 1500));\n    cout << fixed << setprecision(2);\n    for (Employee* e : staff) {\n        cout << e->title() << \" \" << e->getName() << \": \" << e->pay() << endl;\n    }\n    for (Employee* e : staff) delete e;\n    return 0;\n}",
      output: "Employee Ada: 3000.00\nManager Grace: 5500.00",
      discussion: "Adding an `Intern` class does not change the loop in `main` at all. That is the practical value of polymorphism: new code, old loop."
    },
    {
      title: "Why the base destructor must be virtual",
      statement: "Show what runs when a derived object is deleted through a base pointer, and why the `virtual` keyword changes the cleanup.",
      approach: [
        "Give both classes destructors that print a line, so the order is visible.",
        "Create a derived object with `new` and store its address in a base pointer.",
        "Delete through the base pointer and read the order of the messages."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nclass Base {\npublic:\n    Base() { cout << \"Base ready\" << endl; }\n    virtual ~Base() { cout << \"Base cleaned\" << endl; }\n};\n\nclass Derived : public Base {\npublic:\n    Derived() { cout << \"Derived ready\" << endl; }\n    ~Derived() override { cout << \"Derived cleaned\" << endl; }\n};\n\nint main() {\n    Base* p = new Derived();\n    delete p;\n    return 0;\n}",
      output: "Base ready\nDerived ready\nDerived cleaned\nBase cleaned",
      discussion: "Remove `virtual` from `~Base` and the program prints only `Base cleaned`: the derived destructor never runs. If `Derived` owned memory, that memory would leak on every delete."
    },
    {
      title: "A shape report with abstract classes",
      statement: "Write an abstract `Shape` with `area()` and `name()`. Store a square, a rectangle and a circle in one vector, print each area with one decimal, and print the total.",
      approach: [
        "Make both base functions pure virtual so every shape must answer them.",
        "Give each subclass a constructor and two overrides.",
        "Loop once with `fixed` and `setprecision(1)`, adding to a running total."
      ],
      code: "#include <iostream>\n#include <iomanip>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual double area() const = 0;\n    virtual string name() const = 0;\n    virtual ~Shape() {}\n};\n\nclass Square : public Shape {\n    double side;\npublic:\n    Square(double s) : side(s) {}\n    double area() const override { return side * side; }\n    string name() const override { return \"Square\"; }\n};\n\nclass Rectangle : public Shape {\n    double w, h;\npublic:\n    Rectangle(double width, double height) : w(width), h(height) {}\n    double area() const override { return w * h; }\n    string name() const override { return \"Rectangle\"; }\n};\n\nclass Circle : public Shape {\n    double r;\npublic:\n    Circle(double radius) : r(radius) {}\n    double area() const override { return 3.14159 * r * r; }\n    string name() const override { return \"Circle\"; }\n};\n\nint main() {\n    vector<Shape*> shapes;\n    shapes.push_back(new Square(2));\n    shapes.push_back(new Rectangle(2, 3));\n    shapes.push_back(new Circle(1));\n    cout << fixed << setprecision(1);\n    double total = 0;\n    for (Shape* s : shapes) {\n        cout << s->name() << \" area \" << s->area() << endl;\n        total += s->area();\n    }\n    cout << \"Total \" << total << endl;\n    for (Shape* s : shapes) delete s;\n    return 0;\n}",
      output: "Square area 4.0\nRectangle area 6.0\nCircle area 3.1\nTotal 13.1",
      discussion: "The total is 13.14159, printed with one decimal as 13.1. The rounding happens in the output, not in the stored values."
    }
  ],
  problems: [
    {
      title: "A virtual wheels method",
      level: 1,
      prompt: "Create a base class `Vehicle` with a virtual `wheels()` that returns `\"unknown\"`, and a class `Car` that returns `\"4\"`. Store both kinds in a vector of base pointers and print their answers.",
      hint: "Declare `virtual string wheels() const` in the base and mark the derived function `override`.",
      solution: "#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Vehicle {\npublic:\n    virtual string wheels() const { return \"unknown\"; }\n    virtual ~Vehicle() {}\n};\n\nclass Car : public Vehicle {\npublic:\n    string wheels() const override { return \"4\"; }\n};\n\nint main() {\n    vector<Vehicle*> garage;\n    garage.push_back(new Vehicle());\n    garage.push_back(new Car());\n    for (Vehicle* v : garage) cout << \"wheels: \" << v->wheels() << endl;\n    for (Vehicle* v : garage) delete v;\n    return 0;\n}",
      output: "wheels: unknown\nwheels: 4",
      explain: "The loop calls one function name. The object's type decides the answer, so no `if` is needed."
    },
    {
      title: "Area and perimeter from one interface",
      level: 2,
      prompt: "Write an abstract `Shape` with pure virtual `area()` and `perimeter()`. Implement `Square` with side 3 and print both values with two decimals.",
      hint: "The base declares `= 0`; the subclass supplies both functions with `override`.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual double area() const = 0;\n    virtual double perimeter() const = 0;\n    virtual ~Shape() {}\n};\n\nclass Square : public Shape {\n    double side;\npublic:\n    Square(double s) : side(s) {}\n    double area() const override { return side * side; }\n    double perimeter() const override { return 4 * side; }\n};\n\nint main() {\n    Square s(3);\n    cout << fixed << setprecision(2);\n    cout << \"area \" << s.area() << \", perimeter \" << s.perimeter() << endl;\n    return 0;\n}",
      output: "area 9.00, perimeter 12.00",
      explain: "The abstract base fixes the two questions every shape must answer. Any code written against `Shape&` can ask either one."
    },
    {
      title: "Fix the sliced parameter",
      level: 2,
      prompt: "This function prints `Shape` even for a `Circle`. Change only the parameter so it prints `Circle`. Explain what went wrong.\n\n```cpp\nvoid show(Shape s) { cout << s.name() << endl; }\n```",
      hint: "A base object cannot hold the derived part. Pass the object without copying it.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual string name() const { return \"Shape\"; }\n    virtual ~Shape() {}\n};\n\nclass Circle : public Shape {\npublic:\n    string name() const override { return \"Circle\"; }\n};\n\nvoid show(const Shape& s) { cout << s.name() << endl; }\n\nint main() {\n    Circle c;\n    show(c);\n    return 0;\n}",
      output: "Circle",
      explain: "Passing by value copied only the `Shape` part, which is object slicing. A const reference binds to the original object, so the virtual call reaches `Circle::name`."
    },
    {
      title: "Count the rectangles",
      level: 2,
      prompt: "Given a `vector<Shape*>` holding a circle, a rectangle and a square, count how many objects are really rectangles. Use `dynamic_cast` and print the count.",
      hint: "`dynamic_cast<Rectangle*>(s)` returns `nullptr` when the object is not a rectangle.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Shape {\npublic:\n    virtual ~Shape() {}\n};\n\nclass Rectangle : public Shape {};\nclass Square : public Shape {};\nclass Circle : public Shape {};\n\nint main() {\n    Rectangle r1, r2;\n    Square sq;\n    Circle c;\n    Shape* items[] = {&c, &r1, &sq, &r2};\n    int count = 0;\n    for (Shape* s : items) {\n        if (dynamic_cast<Rectangle*>(s) != nullptr) count++;\n    }\n    cout << \"rectangles: \" << count << endl;\n    return 0;\n}",
      output: "rectangles: 2",
      explain: "`dynamic_cast` checks the real type at run time. `Square` derives directly from `Shape`, so it is not a `Rectangle` and is not counted."
    },
    {
      title: "Repair the leak",
      level: 2,
      prompt: "A program creates a `Derived` with `new`, stores it in a `Base*`, and deletes it. Only `Base cleaned` prints. Add the missing keyword and say why the output changes.",
      hint: "Which destructor has to be virtual?",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Base {\npublic:\n    Base() { cout << \"Base ready\" << endl; }\n    virtual ~Base() { cout << \"Base cleaned\" << endl; }\n};\n\nclass Derived : public Base {\npublic:\n    Derived() { cout << \"Derived ready\" << endl; }\n    ~Derived() override { cout << \"Derived cleaned\" << endl; }\n};\n\nint main() {\n    Base* p = new Derived();\n    delete p;\n    return 0;\n}",
      output: "Base ready\nDerived ready\nDerived cleaned\nBase cleaned",
      explain: "Without `virtual`, `delete p` calls only `~Base`. With it, the destructor call is dispatched like any other virtual function, so both run in the correct order."
    },
    {
      title: "A library that owns its books",
      level: 3,
      prompt: "Write `Book` with a title and a `Library` that holds a `vector<Book>`. Add two books and print the count and each title. Use composition, not inheritance.",
      hint: "A library *has* books; it is not a kind of book. Give `Library` an `add` function and a `report` function.",
      solution: "#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nclass Book {\n    string title;\npublic:\n    Book(const string& t) : title(t) {}\n    const string& getTitle() const { return title; }\n};\n\nclass Library {\n    vector<Book> books;\npublic:\n    void add(const string& title) { books.push_back(Book(title)); }\n    void report() const {\n        cout << \"Library holds \" << books.size() << \" books:\" << endl;\n        for (const Book& b : books) cout << b.getTitle() << endl;\n    }\n};\n\nint main() {\n    Library lib;\n    lib.add(\"C++ Primer\");\n    lib.add(\"Effective C++\");\n    lib.report();\n    return 0;\n}",
      output: "Library holds 2 books:\nC++ Primer\nEffective C++",
      explain: "Composition keeps `Book` simple and gives `Library` full control of its storage. Inheritance would promise that a library is a book, which is false."
    }
  ],
  quiz: [
    {
      q: "Which members can a derived class use directly?",
      options: ["Only public members", "Public and protected members", "Public, protected and private members", "Only private members"],
      answer: 1,
      explain: "Private members of the base stay private to the base. Protected members are available to subclasses."
    },
    {
      q: "In what order do constructors run for `Derived d;`?",
      options: ["Derived, then Base", "Base, then Derived", "Only Derived", "It depends on the compiler"],
      answer: 1,
      explain: "The base part must exist before the derived part is built, so the base constructor runs first."
    },
    {
      q: "A base pointer calls a method that is **not** virtual. Which version runs?",
      options: ["The derived version", "The base version", "Both", "The program will not compile"],
      answer: 1,
      explain: "Without `virtual`, the static type of the pointer decides, and that type is the base class."
    },
    {
      q: "What does `virtual double area() const = 0;` mean?",
      options: ["Area returns 0", "Area is optional", "Area is pure virtual, so the class is abstract", "Area is a template"],
      answer: 2,
      explain: "`= 0` makes the function pure virtual and the class abstract: subclasses must implement it."
    },
    {
      q: "Why does a base class need a virtual destructor?",
      options: ["To make the object smaller", "So deleting through a base pointer runs the derived destructor", "So the object can be copied", "It is only a style rule"],
      answer: 1,
      explain: "Without it, `delete basePtr` calls only the base destructor and skips the derived cleanup."
    },
    {
      q: "What is object slicing?",
      options: ["Deleting half an object", "Copying a derived object into a base object, losing the derived part", "Calling two virtual functions at once", "Splitting a class into two files"],
      answer: 1,
      explain: "A base object has room only for the base members. The derived part is cut off in the copy."
    }
  ]
});

window.CURRICULUM.add({
  id: 16,
  part: 2,
  title: "Exception Handling",
  subtitle: "Report a failure at the point where it is found, and recover at the point where recovery is possible.",
  objectives: [
    "Use `try`, `catch` and `throw` to handle failure without stopping the program.",
    "Catch exceptions by `const` reference and order handlers from specific to general.",
    "Write a custom exception class derived from a standard exception.",
    "Explain stack unwinding, and use destructors to release resources safely."
  ],
  sections: [
    {
      id: "16.1",
      title: "What an Exception Is",
      body: [
        "A function that cannot do its job has two choices. It can return a special value such as `-1`, which the caller may forget to check. Or it can **throw** an exception, which the caller cannot ignore silently.",
        "When a function throws, normal execution stops at the `throw` statement. C++ looks for a `catch` block that matches the exception's type. If it finds one, execution continues after that handler. If it does not, the program terminates.",
        "Throwing is not for ordinary disagreement, such as a loop ending. It is for something that makes the current operation impossible: a missing file, an index outside the array, a negative price, a division by zero.",
        "| Situation | Return value | Exception |\n| --- | --- | --- |\n| Maybe-answer (search) | `-1` or `nullptr` | usually not |\n| Cannot continue the operation | easy to forget | hard to ignore |\n| Programmer error | `assert` | not a user error |"
      ],
      code: [
        {
          title: "Listing 16.1",
          code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nint main() {\n    try {\n        throw runtime_error(\"the disk is full\");\n        cout << \"this line is skipped\" << endl;\n    } catch (const exception& e) {\n        cout << \"Caught: \" << e.what() << endl;\n    }\n    cout << \"Still running\" << endl;\n    return 0;\n}",
          output: "Caught: the disk is full\nStill running"
        }
      ],
      callout: {
        type: "key",
        title: "An exception carries a type",
        text: "The type is how the handler decides what to do. `out_of_range` and `invalid_argument` are both errors, but they call for different messages and different recovery."
      },
      keypoints: [
        "`throw` stops the current path and transfers control to a handler.",
        "`what()` gives the message carried by a standard exception.",
        "Throwing is for failures that block the current operation."
      ]
    },
    {
      id: "16.2",
      title: "try, catch, and throw",
      body: [
        "A `try` block marks the statements that might fail. Each `catch` block names one type it can handle. The first matching handler wins, and the others are skipped.",
        "Throw by value, catch by `const` reference. Throwing by value lets the runtime copy the exception object, so it survives after the local variable is gone. Catching by reference avoids a second copy, and `const` says you will not modify it.",
        "A function can throw from deep inside; only the code that knows how to recover needs a handler. Everything in between just stays out of the way. This is why exceptions are useful for layered programs.",
        "`throw;` with no value inside a handler re-throws the current exception, which is how a handler can add a note and pass the problem upward."
      ],
      code: [
        {
          title: "Listing 16.2",
          code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\ndouble divide(double a, double b) {\n    if (b == 0) throw invalid_argument(\"division by zero\");\n    return a / b;\n}\n\nint main() {\n    cout << divide(10, 4) << endl;\n    try {\n        cout << divide(1, 0) << endl;\n    } catch (const invalid_argument& e) {\n        cout << \"Error: \" << e.what() << endl;\n    }\n    cout << \"Done\" << endl;\n    return 0;\n}",
          output: "2.5\nError: division by zero\nDone"
        }
      ],
      walkthrough: {
        title: "Where control goes when a throw fires",
        code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nint main() {\n    try {\n        cout << \"try starts\" << endl;\n        throw runtime_error(\"disk full\");\n        cout << \"never printed\" << endl;\n    } catch (const runtime_error& e) {\n        cout << \"caught: \" << e.what() << endl;\n    }\n    cout << \"after\" << endl;\n    return 0;\n}",
        steps: [
          { line: 7, vars: { state: "inside try" }, note: "The try block starts and prints `try starts`." },
          { line: 8, vars: { state: "throwing" }, note: "A `runtime_error` object is created with the message `disk full`, then thrown." },
          { line: 11, vars: { state: "handler", e: "runtime_error(\"disk full\")" }, note: "The throw skips line 9 completely. C++ matches the catch and binds `e` to the exception." },
          { line: 13, vars: { state: "after handler" }, note: "After the handler ends, execution continues below the try statement: `after`." }
        ]
      },
      keypoints: [
        "The first matching `catch` runs; the rest are skipped.",
        "Throw by value, catch by `const` reference.",
        "Statements after a `throw` in the same block never run."
      ]
    },
    {
      id: "16.3",
      title: "Catch Order and const References",
      body: [
        "Handlers are tested from top to bottom, so write the most specific type first and the most general type last. A `catch (const exception&)` placed first would swallow `out_of_range` too, and the specific handler below it would never run.",
        "| Order | Handler | Effect |\n| --- | --- | --- |\n| 1 | `catch (const out_of_range& e)` | handles missing-index errors |\n| 2 | `catch (const invalid_argument& e)` | handles bad values |\n| 3 | `catch (const exception& e)` | catches anything else from the library |\n| 4 | `catch (...)` | catches everything, including non-standard types |",
        "Catching by value slices the exception object, exactly as it slices any other object. `catch (exception e)` loses the derived type and can even cut off the message. Always write `catch (const exception& e)`.",
        "`catch (...)` has no `e` and cannot read the message. Use it only at the outer edge of a program, to log the unexpected and stop cleanly."
      ],
      code: [
        {
          title: "Listing 16.3 — specific handler first",
          code: "#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nint valueAt(const int a[], int size, int index) {\n    if (index < 0 || index >= size) {\n        throw out_of_range(\"index \" + to_string(index) + \" is out of range\");\n    }\n    return a[index];\n}\n\nint main() {\n    int data[] = {10, 20, 30};\n    cout << valueAt(data, 3, 1) << endl;\n    try {\n        cout << valueAt(data, 3, 5) << endl;\n    } catch (const out_of_range& e) {\n        cout << \"Range error: \" << e.what() << endl;\n    } catch (const exception& e) {\n        cout << \"Other error: \" << e.what() << endl;\n    }\n    cout << \"Done\" << endl;\n    return 0;\n}",
          output: "20\nRange error: index 5 is out of range\nDone"
        }
      ],
      callout: {
        type: "warning",
        title: "Order matters",
        text: "If a `catch (const exception&)` comes before `catch (const out_of_range&)`, the compiler may warn, and the specific handler is dead code. Put narrow types first."
      },
      keypoints: [
        "Specific handlers go above general ones.",
        "Catch by `const` reference to keep the real type and avoid a copy.",
        "`catch (...)` is a last resort at the program edge."
      ]
    },
    {
      id: "16.4",
      title: "Custom Exception Classes",
      body: [
        "The standard library has useful exception types, but a program's own failures deserve their own names. A custom exception is a small class derived from `runtime_error` or `logic_error`.",
        "Derive from `runtime_error` for problems that depend on data the program does not control. Derive from `logic_error` for mistakes that a correct program would never make, such as calling a function out of order.",
        "| Base | Meaning | Example |\n| --- | --- | --- |\n| `logic_error` | a bug in the program | `out_of_range` |\n| `runtime_error` | a condition outside the program | bad file, failed network call |\n| `exception` | catch-all base | rarely thrown directly |",
        "A custom class can carry extra data — the missing amount, the bad value — and the handler can read it directly instead of parsing the message. Store what the caller needs, and still pass a readable message to the base constructor."
      ],
      code: [
        {
          title: "Listing 16.4",
          code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nclass TemperatureError : public runtime_error {\npublic:\n    TemperatureError() : runtime_error(\"below absolute zero\") {}\n};\n\ndouble toCelsius(double fahrenheit) {\n    if (fahrenheit < -459.67) throw TemperatureError();\n    return (fahrenheit - 32) * 5 / 9;\n}\n\nint main() {\n    double readings[] = {212, -500};\n    for (double f : readings) {\n        try {\n            double celsius = toCelsius(f);\n            cout << f << \" F = \" << celsius << \" C\" << endl;\n        } catch (const TemperatureError& e) {\n            cout << \"Rejected \" << f << \": \" << e.what() << endl;\n        }\n    }\n    return 0;\n}",
          output: "212 F = 100 C\nRejected -500: below absolute zero"
        }
      ],
      callout: {
        type: "tip",
        title: "Name the failure, not the fix",
        text: "`TemperatureError` says what is wrong. A name such as `PrintMessageError` says what some caller might do about it, which is not the exception's business."
      },
      keypoints: [
        "Derive custom exceptions from `runtime_error` or `logic_error`.",
        "Pass the message to the base constructor.",
        "Add members for the values the handler needs."
      ]
    },
    {
      id: "16.5",
      title: "Stack Unwinding and Destructors",
      body: [
        "When an exception is thrown, every function between the throw and the handler is left. Before each frame disappears, C++ destroys its local objects. This walk up the call stack is **stack unwinding**.",
        "This is why C++ programmers say **RAII**: resource acquisition is initialisation. Put the resource inside an object, release it in the destructor, and unwinding releases it even when an error skips the normal exit. There is no `finally` block in C++, and none is needed.",
        "Destructors that print a line make unwinding visible. A local object created before the throw is destroyed before the handler runs; one created after it never exists at all.",
        "Unwinding does not run destructors for objects created with `new` and not wrapped. Raw pointers leak unless something owns them. Modern C++ uses `vector`, `string`, `unique_ptr` and file streams, which all clean up in their destructors."
      ],
      code: [
        {
          title: "Listing 16.5",
          code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nclass Guard {\npublic:\n    Guard() { cout << \"resource opened\" << endl; }\n    ~Guard() { cout << \"resource closed\" << endl; }\n};\n\nvoid work(int n) {\n    Guard g;\n    if (n < 0) throw runtime_error(\"bad input\");\n    cout << \"work done: \" << n << endl;\n}\n\nint main() {\n    try {\n        work(3);\n    } catch (const exception& e) {\n        cout << \"caught \" << e.what() << endl;\n    }\n    try {\n        work(-1);\n    } catch (const exception& e) {\n        cout << \"caught \" << e.what() << endl;\n    }\n    return 0;\n}",
          output: "resource opened\nwork done: 3\nresource closed\nresource opened\nresource closed\ncaught bad input"
        }
      ],
      walkthrough: {
        title: "Unwinding a frame",
        code: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nclass Guard {\npublic:\n    Guard() { cout << \"open\" << endl; }\n    ~Guard() { cout << \"close\" << endl; }\n};\n\nvoid work(int n) {\n    Guard g;\n    if (n < 0) throw runtime_error(\"bad\");\n    cout << \"work \" << n << endl;\n}\n\nint main() {\n    try {\n        work(-1);\n    } catch (const exception& e) {\n        cout << \"caught \" << e.what() << endl;\n    }\n    return 0;\n}",
        steps: [
          { line: 19, vars: { n: "-1" }, note: "`main` calls `work(-1)` inside a try block." },
          { line: 12, vars: { n: "-1", g: "Guard object" }, note: "The local `Guard` is constructed, which prints `open`." },
          { line: 13, vars: { n: "-1", g: "Guard object", state: "throwing" }, note: "The test is true, so a `runtime_error` is thrown. Line 16 is skipped." },
          { line: 8, vars: { g: "being destroyed" }, note: "The frame of `work` is left. Its local `g` is destroyed, which prints `close`. This is unwinding." },
          { line: 21, vars: { e: "runtime_error(\"bad\")" }, note: "The handler in `main` receives the exception and prints `caught bad`." }
        ]
      },
      keypoints: [
        "Unwinding destroys local objects in each frame it leaves.",
        "Put resources in objects so the destructor releases them.",
        "Raw `new` without an owner leaks on the error path."
      ]
    },
    {
      id: "16.6",
      title: "Recovering from Bad Input",
      body: [
        "`cin >>` fails when the text does not match the type, for example letters where an integer is expected. The stream keeps a **fail state**, and every later read fails too until you clear it.",
        "The repair has three steps: `cin.clear()` removes the fail state, `cin.ignore(...)` throws away the bad text up to the newline, then the loop tries again. Without the ignore, the same bad characters are read forever.",
        "```cpp\ncin.clear();\ncin.ignore(numeric_limits<streamsize>::max(), '\\n');\n```",
        "A validation loop is the standard shape for interactive programs. Read, test, and repeat with a clear message. Never let bad data reach the calculation."
      ],
      code: [
        {
          title: "Listing 16.6",
          code: "#include <iostream>\n#include <limits>\nusing namespace std;\n\nint main() {\n    int value = 0;\n    cout << \"Enter an integer:\" << endl;\n    while (!(cin >> value)) {\n        cin.clear();\n        cin.ignore(numeric_limits<streamsize>::max(), '\\n');\n        cout << \"That was not an integer. Try again:\" << endl;\n    }\n    cout << \"You entered \" << value << endl;\n    return 0;\n}",
          stdin: "abc\n12",
          output: "Enter an integer:\nThat was not an integer. Try again:\nYou entered 12"
        }
      ],
      walkthrough: {
        title: "One failed read, then success",
        code: "#include <iostream>\n#include <sstream>\n#include <limits>\nusing namespace std;\n\nint main() {\n    istringstream input(\"abc 12\");\n    int value = 0;\n    while (!(input >> value)) {\n        input.clear();\n        input.ignore(numeric_limits<streamsize>::max(), ' ');\n        cout << \"try again\" << endl;\n    }\n    cout << \"value \" << value << endl;\n    return 0;\n}",
        steps: [
          { line: 9, vars: { value: "0", stream: "abc 12" }, note: "The stream stands in for the keyboard. The first read stops on the letters `abc`, so the fail state is set and no value is stored." },
          { line: 10, vars: { value: "0", fail: "cleared" }, note: "`clear()` removes the fail state so the stream can be used again." },
          { line: 11, vars: { value: "0", stream: "12" }, note: "`ignore` throws away characters up to the space. The rest of the input, `12`, is still waiting." },
          { line: 12, vars: { value: "0" }, note: "The message `try again` is printed, and the loop tests the condition once more." },
          { line: 9, vars: { value: "12" }, note: "This time the read succeeds with 12. The condition is false, so the loop ends." },
          { line: 14, vars: { value: "12" }, note: "Execution continues after the loop and prints `value 12`." }
        ]
      },
      keypoints: [
        "A failed `cin >>` sets a fail state that blocks later reads.",
        "`clear()` then `ignore(...)` is the standard repair.",
        "Validate input before the calculation, not after."
      ]
    },
    {
      id: "16.7",
      title: "noexcept, assert, and When Not to Catch",
      body: [
        "Mark a function `noexcept` when it promises never to throw. The compiler can then skip some exception machinery, and a throw inside it terminates the program instead of unwinding. Use it for small, simple functions where failure is impossible.",
        "`assert(condition)` checks a condition that must be true if the program is correct. When it fails, the program stops with a message naming the file and line. Assertions are for programmer errors, not for user input. They disappear when you compile with `-DNDEBUG`.",
        "Do not catch an exception that you cannot handle. `catch (...) { }` with an empty body hides the error, and the program continues with broken state. Catch what you can repair; let the rest travel to a handler that can.",
        "| Tool | Use for | On failure |\n| --- | --- | --- |\n| `noexcept` | functions that never throw | terminates |\n| `assert` | internal invariants | stops with file and line |\n| exception | conditions outside the program | unwinds to a handler |"
      ],
      code: [
        {
          title: "Listing 16.7",
          code: "#include <iostream>\n#include <stdexcept>\n#include <vector>\nusing namespace std;\n\ndouble average(const vector<int>& values) {\n    if (values.empty()) throw length_error(\"average of an empty list\");\n    int sum = 0;\n    for (int v : values) sum += v;\n    return static_cast<double>(sum) / values.size();\n}\n\nint main() {\n    vector<int> data{4, 8, 6};\n    cout << average(data) << endl;\n    try {\n        cout << average({}) << endl;\n    } catch (const length_error& e) {\n        cout << \"Error: \" << e.what() << endl;\n    }\n    return 0;\n}",
          output: "6\nError: average of an empty list"
        }
      ],
      callout: {
        type: "warning",
        title: "Do not catch what you cannot fix",
        text: "An empty `catch` block turns a crash into silent corruption. Catch the error where the program knows what to do next, and let everything else unwind."
      },
      keypoints: [
        "`noexcept` promises no throws; a throw there ends the program.",
        "`assert` is for bugs, not for user mistakes.",
        "Never swallow an exception you cannot handle."
      ]
    }
  ],
  examples: [
    {
      title: "A withdrawal that can fail",
      statement: "An account holds 100 dollars. A withdrawal of 150 must fail with a clear message that includes the missing amount, and the account must keep its balance.",
      approach: [
        "Define `InsufficientFunds`, derived from `runtime_error`, and store the missing amount.",
        "Throw it from `withdraw` before any change to the balance.",
        "Catch by `const` reference and print both the message and the amount."
      ],
      code: "#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nclass InsufficientFunds : public runtime_error {\npublic:\n    double missing;\n    InsufficientFunds(double amount) : runtime_error(\"not enough money\"), missing(amount) {}\n};\n\nclass Account {\n    double balance;\npublic:\n    Account(double b) : balance(b) {}\n    void withdraw(double amount) {\n        if (amount > balance) throw InsufficientFunds(amount - balance);\n        balance -= amount;\n    }\n    double getBalance() const { return balance; }\n};\n\nint main() {\n    Account account(100);\n    try {\n        account.withdraw(150);\n    } catch (const InsufficientFunds& e) {\n        cout << e.what() << \"; short by \" << e.missing << endl;\n    }\n    account.withdraw(60);\n    cout << \"Balance: \" << account.getBalance() << endl;\n    return 0;\n}",
      output: "not enough money; short by 50\nBalance: 40",
      discussion: "The throw happens before `balance -= amount`, so a failed withdrawal changes nothing. A handler that reads `e.missing` needs no text parsing."
    },
    {
      title: "Opening a file that is not there",
      statement: "Try to open `missing.txt` for reading. If it cannot be opened, say so and stop cleanly. If it opens, add all the integers in it.",
      approach: [
        "Construct the `ifstream` and test it with `if (!in)`.",
        "Report the problem and return 0 so the program ends normally.",
        "Only enter the read loop when the stream is good."
      ],
      code: "#include <fstream>\n#include <iostream>\nusing namespace std;\n\nint main() {\n    ifstream in(\"missing.txt\");\n    if (!in) {\n        cout << \"Cannot open missing.txt\" << endl;\n        return 0;\n    }\n    int total = 0, value = 0;\n    while (in >> value) total += value;\n    cout << \"Total: \" << total << endl;\n    return 0;\n}",
      output: "Cannot open missing.txt",
      discussion: "A stream converts to `false` when it failed to open. Testing the stream right after opening is clearer than waiting for the first read to fail."
    },
    {
      title: "A resource that cleans up even on error",
      statement: "Allocate a buffer in a constructor, free it in the destructor, and throw when the requested size is too large. Show that no memory is lost on either path.",
      approach: [
        "Wrap the array in a class so the destructor owns it.",
        "Throw after the object exists, so unwinding destroys it.",
        "Catch outside the function and print the message."
      ],
      code: "#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nclass Buffer {\n    int* data;\npublic:\n    Buffer(int size) : data(new int[size]) {\n        cout << \"buffer of \" << size << \" allocated\" << endl;\n    }\n    ~Buffer() {\n        delete[] data;\n        cout << \"buffer freed\" << endl;\n    }\n};\n\nvoid fill(int size) {\n    Buffer buf(size);\n    if (size > 100) throw length_error(\"size too large\");\n    cout << \"filled \" << size << \" slots\" << endl;\n}\n\nint main() {\n    fill(8);\n    try {\n        fill(200);\n    } catch (const length_error& e) {\n        cout << \"caught: \" << e.what() << endl;\n    }\n    return 0;\n}",
      output: "buffer of 8 allocated\nfilled 8 slots\nbuffer freed\nbuffer of 200 allocated\nbuffer freed\ncaught: size too large",
      discussion: "The second `buffer freed` appears before `caught`: the destructor runs while the stack unwinds, before the handler starts."
    }
  ],
  problems: [
    {
      title: "Safe division",
      level: 1,
      prompt: "Write `divide(a, b)` that throws `invalid_argument(\"division by zero\")` when `b` is zero. Call it with 10/4 and 1/0, catch the error, and print the results.",
      hint: "One try block with one catch is enough for both calls.",
      solution: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\ndouble divide(double a, double b) {\n    if (b == 0) throw invalid_argument(\"division by zero\");\n    return a / b;\n}\n\nint main() {\n    try {\n        double first = divide(10, 4);\n        cout << \"Result: \" << first << endl;\n        double second = divide(1, 0);\n        cout << \"Result: \" << second << endl;\n    } catch (const invalid_argument& e) {\n        cout << \"Error: \" << e.what() << endl;\n    }\n    return 0;\n}",
      output: "Result: 2.5\nError: division by zero",
      explain: "The second call throws, so its output line never prints. The handler prints the message and the program continues normally."
    },
    {
      title: "Throw a range error",
      level: 2,
      prompt: "Write `valueAt(a, size, index)` that throws `out_of_range` with the message `index 9 is out of range` for a bad index. Test with a valid index and with 9.",
      hint: "Build the message with `to_string`, then throw.",
      solution: "#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nint valueAt(const int a[], int size, int index) {\n    if (index < 0 || index >= size) {\n        throw out_of_range(\"index \" + to_string(index) + \" is out of range\");\n    }\n    return a[index];\n}\n\nint main() {\n    int data[] = {4, 8, 15};\n    cout << valueAt(data, 3, 1) << endl;\n    try {\n        cout << valueAt(data, 3, 9) << endl;\n    } catch (const out_of_range& e) {\n        cout << e.what() << endl;\n    }\n    return 0;\n}",
      output: "8\nindex 9 is out of range",
      explain: "The function checks the bounds itself, so the message is under your control and does not depend on the library's wording."
    },
    {
      title: "A password rule as an exception",
      level: 2,
      prompt: "Write `checkPassword` that throws a custom `TooShort` exception when the password has fewer than 8 characters. Catch it and print `Rejected: password must have at least 8 characters`.",
      hint: "`TooShort` derives from `runtime_error` and passes the message to the base constructor.",
      solution: "#include <iostream>\n#include <stdexcept>\n#include <string>\nusing namespace std;\n\nclass TooShort : public runtime_error {\npublic:\n    TooShort() : runtime_error(\"password must have at least 8 characters\") {}\n};\n\nvoid checkPassword(const string& password) {\n    if (password.size() < 8) throw TooShort();\n    cout << \"accepted\" << endl;\n}\n\nint main() {\n    try {\n        checkPassword(\"abc123\");\n    } catch (const TooShort& e) {\n        cout << \"Rejected: \" << e.what() << endl;\n    }\n    return 0;\n}",
      output: "Rejected: password must have at least 8 characters",
      explain: "The rule lives in one place. Every caller gets the same message, and the successful path stays short."
    },
    {
      title: "Which handler wins",
      level: 2,
      prompt: "A try block throws `out_of_range(\"index 5\")`. Two handlers follow: one for `exception`, one for `out_of_range`. Put them in the right order and print which message appears.",
      hint: "Handlers are tested top to bottom.",
      solution: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nint main() {\n    try {\n        throw out_of_range(\"index 5\");\n    } catch (const out_of_range& e) {\n        cout << \"Range error: \" << e.what() << endl;\n    } catch (const exception& e) {\n        cout << \"General error: \" << e.what() << endl;\n    }\n    return 0;\n}",
      output: "Range error: index 5",
      explain: "The specific handler comes first, so it wins. If the order were reversed, the general handler would catch everything and the specific one would never run."
    },
    {
      title: "Cleanup before the handler",
      level: 3,
      prompt: "Write a function that opens a resource, prints `work`, then throws. Its caller catches the exception. Predict the order of `open`, `work`, `clean up`, `caught`.",
      hint: "The local object is destroyed while the stack unwinds, before the catch body runs.",
      solution: "#include <iostream>\n#include <stdexcept>\nusing namespace std;\n\nclass Resource {\npublic:\n    Resource() { cout << \"open\" << endl; }\n    ~Resource() { cout << \"clean up\" << endl; }\n};\n\nvoid run() {\n    Resource r;\n    cout << \"work\" << endl;\n    throw runtime_error(\"stop\");\n}\n\nint main() {\n    try {\n        run();\n    } catch (const exception& e) {\n        cout << \"caught \" << e.what() << endl;\n    }\n    return 0;\n}",
      output: "open\nwork\nclean up\ncaught stop",
      explain: "`clean up` comes before `caught`, because unwinding destroys the frame of `run` before the handler in `main` runs."
    },
    {
      title: "Read until the number is positive",
      level: 2,
      prompt: "Ask for a positive number until the reader gives one. If the value is not positive, print `That is not positive. Try again:`. With the input `-5` then `4`, print `You entered 4`.",
      hint: "A while loop with the test inside, and a clear message for a failed test.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int value = 0;\n    cout << \"Enter a positive number:\" << endl;\n    cin >> value;\n    while (value <= 0) {\n        cout << \"That is not positive. Try again:\" << endl;\n        cin >> value;\n    }\n    cout << \"You entered \" << value << endl;\n    return 0;\n}",
      stdin: "-5\n4",
      output: "Enter a positive number:\nThat is not positive. Try again:\nYou entered 4",
      explain: "The loop repeats until the value passes the test. When the input is text instead of a number, add `cin.clear()` and `cin.ignore` as in section 16.6."
    }
  ],
  quiz: [
    {
      q: "What happens to the statements after a `throw` inside the same block?",
      options: ["They run once", "They are skipped", "They run twice", "The program cannot compile"],
      answer: 1,
      explain: "The throw transfers control to a handler, so the rest of the block is skipped."
    },
    {
      q: "Which catch parameter type is best?",
      options: ["`catch (exception e)`", "`catch (const exception& e)`", "`catch (exception* e)`", "`catch (int e)`"],
      answer: 1,
      explain: "A const reference avoids a copy and keeps the real derived type."
    },
    {
      q: "Two handlers are `catch (const exception&)` and `catch (const out_of_range&)`. Which should come first?",
      options: ["`exception`", "`out_of_range`", "Either one", "They cannot be combined"],
      answer: 1,
      explain: "The specific type goes first, or the general handler would catch everything."
    },
    {
      q: "What does stack unwinding destroy?",
      options: ["Only heap objects", "Local objects in each frame it leaves", "Nothing", "Only the thrown exception"],
      answer: 1,
      explain: "Each frame's local objects are destroyed as the exception travels to its handler."
    },
    {
      q: "Why is `catch (...) { }` with an empty body dangerous?",
      options: ["It is slow", "It hides the error and the program continues with broken state", "It cannot compile", "It catches only integers"],
      answer: 1,
      explain: "Swallowing an exception you cannot handle turns a visible failure into silent corruption."
    },
    {
      q: "A custom exception class should usually derive from which class?",
      options: ["`int`", "`runtime_error` or another standard exception", "`vector`", "`string`"],
      answer: 1,
      explain: "Deriving from a standard exception lets `catch (const exception&)` handle it and gives it a message."
    }
  ]
});

window.CURRICULUM.add({
  id: 17,
  part: 3,
  title: "Recursion",
  subtitle: "Solve a problem by solving a smaller copy of itself, and know exactly when the smaller copy stops.",
  objectives: [
    "Write a recursive function with a correct base case and recursive case.",
    "Trace a recursive call on the call stack, frame by frame.",
    "Recognise when recursion is exponential and fix it with memoisation.",
    "Use recursion for search, traversal, and divide-and-conquer problems."
  ],
  sections: [
    {
      id: "17.1",
      title: "The Recursive Idea",
      body: [
        "A **recursive** function calls itself on a smaller input. Two parts make it work: a **base case** that returns without calling again, and a **recursive case** that makes progress toward the base case.",
        "`4! = 4 * 3!`, and `3! = 3 * 2!`, and in the end `1! = 1`. The base case is the smallest input whose answer is known directly. Everything else is expressed in terms of a smaller version of the same problem.",
        "If the base case is missing, or the recursive call does not get smaller, the calls pile up until the stack runs out. That is a **stack overflow**, and the program stops with a crash.",
        "Recursion is not faster than a loop. It is shorter and clearer when the problem has a natural smaller copy: trees, nested structures, divide-and-conquer, and backtracking."
      ],
      code: [
        {
          title: "Listing 17.1",
          code: "#include <iostream>\nusing namespace std;\n\nlong long factorial(int n) {\n    if (n <= 1) return 1;          // base case\n    return n * factorial(n - 1);   // recursive case\n}\n\nint main() {\n    for (int n = 1; n <= 6; n++) {\n        cout << n << \"! = \" << factorial(n) << endl;\n    }\n    return 0;\n}",
          output: "1! = 1\n2! = 2\n3! = 6\n4! = 24\n5! = 120\n6! = 720"
        }
      ],
      callout: {
        type: "key",
        title: "Two questions, every time",
        text: "What is the smallest case, and what answer do I already know for it? Then: how does the answer for `n` depend on the answer for something smaller than `n`?"
      },
      keypoints: [
        "Every recursion needs a base case and a step that shrinks the input.",
        "A missing or unreachable base case overflows the stack.",
        "Recursion is a clarity tool, not a speed tool."
      ]
    },
    {
      id: "17.2",
      title: "The Call Stack and Stack Frames",
      body: [
        "Each call creates a **stack frame**: a block of memory holding the parameters, the local variables, and the return address. The frame lives until the call returns.",
        "Calls stack up in order. `factorial(4)` asks for `factorial(3)`, which asks for `factorial(2)`, then `1`. Only when `factorial(1)` returns can the others finish, and they finish in reverse order.",
        "| Call | Waits for | Value returned |\n| --- | --- | --- |\n| `factorial(1)` | nothing | 1 |\n| `factorial(2)` | `factorial(1)` | 2 * 1 = 2 |\n| `factorial(3)` | `factorial(2)` | 3 * 2 = 6 |\n| `factorial(4)` | `factorial(3)` | 4 * 6 = 24 |",
        "The stack is small compared with the heap: a few megabytes. Each frame takes space, so a recursion that is 1,000,000 calls deep will crash even if the logic is right. The depth is the limit, not the number of calls.",
        "Printing before the recursive call shows the way down; printing after it shows the way back up. The difference is the clearest demonstration of how the stack works."
      ],
      code: [
        {
          title: "Listing 17.2 — down, then up",
          code: "#include <iostream>\nusing namespace std;\n\nvoid down(int n) {\n    if (n == 0) return;\n    cout << \"down \" << n << endl;\n    down(n - 1);\n}\n\nvoid up(int n) {\n    if (n == 0) return;\n    up(n - 1);\n    cout << \"up \" << n << endl;\n}\n\nint main() {\n    down(3);\n    up(3);\n    return 0;\n}",
          output: "down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3"
        }
      ],
      walkthrough: {
        title: "Tracing factorial(4) frame by frame",
        code: "#include <iostream>\nusing namespace std;\n\nlong long factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    cout << factorial(4) << endl;\n    return 0;\n}",
        steps: [
          { line: 10, vars: { call: "factorial(4)", stack: "main" }, note: "`main` calls `factorial(4)`. A frame for `n = 4` is pushed." },
          { line: 5, vars: { n: "4" }, note: "4 <= 1 is false, so the base case does not apply." },
          { line: 6, vars: { n: "4", needs: "factorial(3)" }, note: "The frame for 4 pauses and calls `factorial(3)`. The frames for 4, then 3, then 2 pile up." },
          { line: 5, vars: { n: "1" }, note: "At depth four, `factorial(1)` sees 1 <= 1 and returns 1 immediately. No new call is made." },
          { line: 6, vars: { n: "2", returns: "2 * 1 = 2" }, note: "The frame for 2 resumes: 2 * 1 = 2, and returns 2." },
          { line: 6, vars: { n: "3", returns: "3 * 2 = 6" }, note: "The frame for 3 resumes with 3 * 2 = 6. Then the frame for 4 resumes." },
          { line: 10, vars: { result: "24", stack: "main" }, note: "4 * 6 = 24 is returned to `main`, all frames are gone, and 24 is printed." }
        ]
      },
      keypoints: [
        "Each call has its own frame with its own copy of the parameters.",
        "Frames finish in reverse order of the calls.",
        "Depth, not the total number of calls, causes stack overflow."
      ]
    },
    {
      id: "17.3",
      title: "Thinking in Smaller Problems",
      body: [
        "The design question for recursion is: *what is the last piece, and what is left?* For a number in base 10, the last digit is `n % 10` and the rest is `n / 10`. Add the last digit to the sum of the rest, and stop when there is one digit left.",
        "This pattern — peel one item, recurse on the remainder, combine — solves counting digits, summing digits, reversing a number, and checking a palindrome.",
        "The combination step is where recursion earns its keep. `n % 10 + digitSum(n / 10)` reads exactly like the definition. A loop version needs an extra variable and a careful update order.",
        "Do not forget to use the returned value of the recursive call. `digitSum(n / 10);` on its own does the work and throws the answer away, a common and silent mistake."
      ],
      code: [
        {
          title: "Listing 17.3",
          code: "#include <iostream>\nusing namespace std;\n\nint digitSum(int n) {\n    if (n < 10) return n;                  // one digit: the answer is the digit\n    return n % 10 + digitSum(n / 10);      // last digit + sum of the rest\n}\n\nint digitCount(int n) {\n    if (n < 10) return 1;\n    return 1 + digitCount(n / 10);\n}\n\nint main() {\n    cout << \"sum of digits: \" << digitSum(4729) << endl;\n    cout << \"number of digits: \" << digitCount(4729) << endl;\n    return 0;\n}",
          output: "sum of digits: 22\nnumber of digits: 4"
        }
      ],
      callout: {
        type: "warning",
        title: "Use the returned value",
        text: "A recursive call whose result is ignored is a call that does nothing for you. Every recursive case should combine the returned value somehow."
      },
      keypoints: [
        "Peel one piece, recurse on the rest, combine.",
        "The base case handles the smallest input that has a known answer.",
        "Write the recursive case as a formula, not as a loop in disguise."
      ]
    },
    {
      id: "17.4",
      title: "Fibonacci and Exponential Blow-up",
      body: [
        "The Fibonacci numbers are defined recursively: `fib(n) = fib(n - 1) + fib(n - 2)`, with `fib(0) = 0` and `fib(1) = 1`. The code is three lines and matches the definition exactly.",
        "The cost does not match the beauty. `fib(n)` calls `fib(n - 1)` and `fib(n - 2)`, and both of those recompute the same smaller values again and again. The number of calls is about `2 * fib(n + 1) - 1`, so it doubles as `n` grows by two.",
        "| n | Calls for naive fib(n) | Time |\n| --- | --- | --- |\n| 10 | 177 | immediate |\n| 20 | 21,891 | a blink |\n| 30 | 2,692,537 | about a second |\n| 40 | 331,160,281 | minutes |",
        "Counting the calls is the honest way to see the problem. A counter in the function, printed after the call, turns a vague warning into a number."
      ],
      code: [
        {
          title: "Listing 17.4",
          code: "#include <iostream>\nusing namespace std;\n\nlong long calls = 0;\n\nlong long fib(int n) {\n    calls++;\n    if (n < 2) return n;\n    return fib(n - 1) + fib(n - 2);\n}\n\nint main() {\n    cout << \"fib(10) = \" << fib(10) << endl;\n    cout << \"calls for fib(10): \" << calls << endl;\n    calls = 0;\n    cout << \"fib(20) = \" << fib(20) << endl;\n    cout << \"calls for fib(20): \" << calls << endl;\n    return 0;\n}",
          output: "fib(10) = 55\ncalls for fib(10): 177\nfib(20) = 6765\ncalls for fib(20): 21891"
        }
      ],
      callout: {
        type: "note",
        title: "Two recursive calls, double trouble",
        text: "A function that makes two recursive calls on sizes `n - 1` and `n - 2` costs exponential time. The same function with a cache costs linear time."
      },
      keypoints: [
        "Naive Fibonacci recomputes the same values many times.",
        "The number of calls grows exponentially with `n`.",
        "Count operations to see a performance problem, do not guess."
      ]
    },
    {
      id: "17.5",
      title: "Recursion on Arrays and Binary Search",
      body: [
        "An array is recursive in a simple way: the sum of the first `n` items is the last item plus the sum of the first `n - 1` items. The base case is an empty range, whose sum is 0.",
        "**Binary search** is the better example. It halves the range on every call, so an array of one million items needs about 20 calls. Compare that with 500,000 calls for linear search.",
        "The invariant is what keeps binary search correct: the target, if it exists, is always inside `[low, high]`. The base case `low > high` means the range is empty, so the target is not there, and `-1` reports it.",
        "Binary search needs a sorted array. On unsorted data it can return `-1` even when the value exists, because the decision to go left or right is based on order."
      ],
      code: [
        {
          title: "Listing 17.5",
          code: "#include <iostream>\nusing namespace std;\n\nint sumArray(const int a[], int n) {\n    if (n == 0) return 0;\n    return a[n - 1] + sumArray(a, n - 1);\n}\n\nint search(const int a[], int low, int high, int target) {\n    if (low > high) return -1;              // empty range: not found\n    int mid = (low + high) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) return search(a, mid + 1, high, target);\n    return search(a, low, mid - 1, target);\n}\n\nint main() {\n    int data[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};\n    int n = 10;\n    cout << \"sum: \" << sumArray(data, n) << endl;\n    cout << \"index of 23: \" << search(data, 0, n - 1, 23) << endl;\n    cout << \"index of 40: \" << search(data, 0, n - 1, 40) << endl;\n    return 0;\n}",
          output: "sum: 323\nindex of 23: 5\nindex of 40: -1"
        }
      ],
      walkthrough: {
        title: "Binary search halving the range",
        code: "#include <iostream>\nusing namespace std;\n\nint search(const int a[], int low, int high, int target) {\n    if (low > high) return -1;\n    int mid = (low + high) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) return search(a, mid + 1, high, target);\n    return search(a, low, mid - 1, target);\n}\n\nint main() {\n    int data[] = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};\n    cout << search(data, 0, 9, 23) << endl;\n    return 0;\n}",
        steps: [
          { line: 14, vars: { low: "0", high: "9", target: "23" }, note: "The whole array is the range: indexes 0 to 9." },
          { line: 6, vars: { low: "0", high: "9", mid: "4", value: "16" }, note: "mid = (0 + 9) / 2 = 4. `data[4]` is 16, which is not the target." },
          { line: 8, vars: { low: "5", high: "9" }, note: "16 < 23, so the target can only be to the right. The left half is discarded and the call repeats with low = 5." },
          { line: 6, vars: { low: "5", high: "9", mid: "7", value: "56" }, note: "mid = 7 and `data[7]` is 56. 56 > 23, so the right half goes away." },
          { line: 9, vars: { low: "5", high: "6" }, note: "The search continues with low = 5, high = 6." },
          { line: 6, vars: { low: "5", high: "6", mid: "5", value: "23" }, note: "mid = 5 and `data[5]` is 23, so line 7 returns 5. Three calls were enough for ten items." }
        ]
      },
      keypoints: [
        "Halving the range gives O(log n) calls.",
        "The base case `low > high` means not found.",
        "Binary search needs sorted data."
      ]
    },
    {
      id: "17.6",
      title: "Towers of Hanoi",
      body: [
        "Three pegs, `n` disks of different sizes, all on peg A. Move the whole stack to peg C, one disk at a time, never placing a larger disk on a smaller one.",
        "The recursive insight is short. To move `n` disks from A to C: move the top `n - 1` disks to B, move the largest disk from A to C, then move `n - 1` disks from B to C. Each smaller move is the same problem with fewer disks.",
        "The base case is `n == 0`: nothing to move. The number of moves is exactly `2^n - 1`, so 3 disks need 7 moves and 20 disks need more than a million. This is the standard example of a problem whose recursive solution is far clearer than its iterative one.",
        "The move order matters. If you pass the pegs in the wrong positions, the largest disk moves at the wrong time and the rules break. Name the parameters `from`, `to`, and `via`, and read the call as an English sentence: *move `n` disks from `from` to `to` using `via`*."
      ],
      code: [
        {
          title: "Listing 17.6",
          code: "#include <iostream>\nusing namespace std;\n\nint moves = 0;\n\nvoid hanoi(int n, char from, char to, char via) {\n    if (n == 0) return;\n    hanoi(n - 1, from, via, to);\n    moves++;\n    cout << \"move disk \" << n << \" from \" << from << \" to \" << to << endl;\n    hanoi(n - 1, via, to, from);\n}\n\nint main() {\n    hanoi(3, 'A', 'C', 'B');\n    cout << \"moves: \" << moves << endl;\n    return 0;\n}",
          output: "move disk 1 from A to C\nmove disk 2 from A to B\nmove disk 1 from C to B\nmove disk 3 from A to C\nmove disk 1 from B to A\nmove disk 2 from B to C\nmove disk 1 from A to C\nmoves: 7"
        }
      ],
      walkthrough: {
        title: "Two disks, three moves",
        code: "#include <iostream>\nusing namespace std;\n\nvoid hanoi(int n, char from, char to, char via) {\n    if (n == 0) return;\n    hanoi(n - 1, from, via, to);\n    cout << \"move disk \" << n << \" from \" << from << \" to \" << to << endl;\n    hanoi(n - 1, via, to, from);\n}\n\nint main() {\n    hanoi(2, 'A', 'C', 'B');\n    return 0;\n}",
        steps: [
          { line: 12, vars: { n: "2", from: "A", to: "C", via: "B" }, note: "Move 2 disks from A to C, using B." },
          { line: 6, vars: { n: "2", call: "hanoi(1, A, B, C)" }, note: "First the smaller stack goes to the spare peg B. This call moves disk 1 from A to B." },
          { line: 7, vars: { n: "1", from: "A", to: "B", via: "C" }, note: "Disk 1 moves from A to B. The first subproblem is finished." },
          { line: 7, vars: { n: "2", from: "A", to: "C", via: "B" }, note: "Now the largest disk can move: disk 2 goes from A to C." },
          { line: 8, vars: { n: "2", call: "hanoi(1, B, C, A)" }, note: "Finally, the smaller stack moves from B to C on top of disk 2." },
          { line: 7, vars: { n: "1", from: "B", to: "C", via: "A" }, note: "Disk 1 moves from B to C. Two disks, three moves, as the formula 2^2 - 1 predicts." }
        ]
      },
      keypoints: [
        "Move `n - 1` aside, move the largest, move `n - 1` back.",
        "`n == 0` is the base case.",
        "The minimum number of moves is `2^n - 1`."
      ]
    },
    {
      id: "17.7",
      title: "Memoisation, Limits, and Recursion vs Iteration",
      body: [
        "**Memoisation** stores each answer the first time it is computed and looks it up afterwards. Fibonacci has only `n + 1` different inputs, so a cache turns an exponential number of calls into a linear number.",
        "The cache is a `vector<long long>` sized `n + 1`, filled with a value that cannot be an answer, such as `-1`. Before computing, check the cache; after computing, store the result. The recursive structure stays exactly the same.",
        "| Version | Work for fib(50) | Depth |\n| --- | --- | --- |\n| Naive recursion | about 40 billion calls | 50 |\n| Memoised recursion | 51 computed values | 50 |\n| Loop | 50 additions | 1 |",
        "Recursion has a depth limit. Each frame takes stack memory, so a recursion 1,000,000 calls deep crashes even with memoisation. When the depth can be large, use a loop. When the data is nested — a tree, a directory, a maze — recursion is usually the clearer tool.",
        "The rule for choosing: use recursion when the problem is defined in terms of a smaller copy of itself and the depth stays modest. Use a loop when the problem is a simple pass over a sequence, or when the depth is unknown and could be huge."
      ],
      code: [
        {
          title: "Listing 17.7",
          code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nlong long fibMemo(int n, vector<long long>& cache) {\n    if (n < 2) return n;\n    if (cache[n] != -1) return cache[n];\n    cache[n] = fibMemo(n - 1, cache) + fibMemo(n - 2, cache);\n    return cache[n];\n}\n\nint main() {\n    vector<long long> cache(51, -1);\n    cout << \"fib(10) = \" << fibMemo(10, cache) << endl;\n    cout << \"fib(50) = \" << fibMemo(50, cache) << endl;\n    return 0;\n}",
          output: "fib(10) = 55\nfib(50) = 12586269025"
        }
      ],
      callout: {
        type: "tip",
        title: "Same shape, new cost",
        text: "Memoisation changes one thing: a cache check before the recursive calls. The function still reads like the definition, but the running time drops from exponential to linear."
      },
      keypoints: [
        "Cache answers before recomputing them.",
        "Memoised Fibonacci is linear; naive Fibonacci is exponential.",
        "Deep recursion overflows the stack; prefer a loop for large depths."
      ]
    }
  ],
  examples: [
    {
      title: "Greatest common divisor by Euclid",
      statement: "Write a recursive `gcd(a, b)` using the rule that `gcd(a, b) = gcd(b, a % b)`, with `gcd(a, 0) = a`. Test with 48 and 18.",
      approach: [
        "The base case is `b == 0`, where the answer is `a`.",
        "The recursive case replaces `(a, b)` with `(b, a % b)`.",
        "The pair always gets smaller, so the recursion must stop."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint gcd(int a, int b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\n\nint main() {\n    cout << \"gcd(48, 18) = \" << gcd(48, 18) << endl;\n    cout << \"gcd(17, 5) = \" << gcd(17, 5) << endl;\n    return 0;\n}",
      output: "gcd(48, 18) = 6\ngcd(17, 5) = 1",
      discussion: "The remainder is always smaller than the divisor, so the pair shrinks quickly. This is one of the oldest algorithms still in use."
    },
    {
      title: "Palindrome check with two indexes",
      statement: "Decide whether a word reads the same forwards and backwards, comparing the outer characters and moving inward.",
      approach: [
        "The base case is `low >= high`: the middle was reached, so the word is a palindrome.",
        "If the two characters differ, return `false` immediately.",
        "Otherwise recurse on the inner pair."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool isPalindrome(const string& s, int low, int high) {\n    if (low >= high) return true;\n    if (s[low] != s[high]) return false;\n    return isPalindrome(s, low + 1, high - 1);\n}\n\nint main() {\n    string words[] = {\"racecar\", \"level\", \"world\"};\n    for (const string& w : words) {\n        cout << w << \": \" << isPalindrome(w, 0, w.size() - 1) << endl;\n    }\n    return 0;\n}",
      output: "racecar: 1\nlevel: 1\nworld: 0",
      discussion: "A `bool` prints as 1 or 0. Add `boolalpha` if you prefer the words `true` and `false`."
    },
    {
      title: "Climbing stairs with memoisation",
      statement: "You can climb 1 or 2 steps at a time. How many different ways are there to climb `n` stairs? Report the answer for 10 stairs.",
      approach: [
        "The last move was either 1 step or 2 steps, so `ways(n) = ways(n - 1) + ways(n - 2)`.",
        "The base cases are `ways(0) = 1` (one way to do nothing) and `ways(1) = 1`.",
        "Cache each answer, because the same subproblem is asked many times."
      ],
      code: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nlong long ways(int n, vector<long long>& cache) {\n    if (n <= 1) return 1;\n    if (cache[n] != -1) return cache[n];\n    cache[n] = ways(n - 1, cache) + ways(n - 2, cache);\n    return cache[n];\n}\n\nint main() {\n    vector<long long> cache(11, -1);\n    cout << \"ways(10) = \" << ways(10, cache) << endl;\n    return 0;\n}",
      output: "ways(10) = 89",
      discussion: "This is Fibonacci with different base cases. The cache is what makes it practical; without it, 10 stairs would already need 177 calls."
    }
  ],
  problems: [
    {
      title: "Recursive power",
      level: 1,
      prompt: "Write `power(base, exp)` recursively for a non-negative exponent. `power(2, 10)` must print 1024.",
      hint: "`power(b, 0)` is 1. Otherwise the answer is `b * power(b, exp - 1)`.",
      solution: "#include <iostream>\nusing namespace std;\n\nlong long power(int base, int exp) {\n    if (exp == 0) return 1;\n    return base * power(base, exp - 1);\n}\n\nint main() {\n    cout << \"2^10 = \" << power(2, 10) << endl;\n    return 0;\n}",
      output: "2^10 = 1024",
      explain: "The exponent counts down to zero, so the recursion stops after `exp + 1` calls."
    },
    {
      title: "Count the digits",
      level: 1,
      prompt: "Write a recursive function that returns the number of digits in a positive integer. Test with 4729 and print the count.",
      hint: "One digit is the base case. Otherwise it is one more than the count of `n / 10`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint countDigits(int n) {\n    if (n < 10) return 1;\n    return 1 + countDigits(n / 10);\n}\n\nint main() {\n    cout << \"digits: \" << countDigits(4729) << endl;\n    return 0;\n}",
      output: "digits: 4",
      explain: "`n / 10` removes the last digit, so the input shrinks on every call."
    },
    {
      title: "Reverse a string",
      level: 2,
      prompt: "Reverse a string recursively without a loop: `reverse(\"hello\")` must produce `olleh`.",
      hint: "The last character, then the reverse of everything before it.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nstring reverseText(const string& s) {\n    if (s.empty()) return \"\";\n    return s.back() + reverseText(s.substr(0, s.size() - 1));\n}\n\nint main() {\n    cout << reverseText(\"hello\") << endl;\n    return 0;\n}",
      output: "olleh",
      explain: "Each call appends the last character in front of the reversed prefix. The base case is the empty string."
    },
    {
      title: "Palindrome words",
      level: 2,
      prompt: "Use a recursive function to test `level` and `world`. Print each word with 1 or 0.",
      hint: "Compare the first and last characters, then recurse on the middle.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool isPalindrome(const string& s, int low, int high) {\n    if (low >= high) return true;\n    if (s[low] != s[high]) return false;\n    return isPalindrome(s, low + 1, high - 1);\n}\n\nint main() {\n    cout << \"level: \" << isPalindrome(\"level\", 0, 4) << endl;\n    cout << \"world: \" << isPalindrome(\"world\", 0, 4) << endl;\n    return 0;\n}",
      output: "level: 1\nworld: 0",
      explain: "The indexes move toward each other, so each call works on a shorter string."
    },
    {
      title: "Largest value in an array",
      level: 2,
      prompt: "Find the largest value of `{3, 9, 4, 7}` with a recursive function that compares the first item with the largest of the rest.",
      hint: "The base case is an array of one item: it is the largest.",
      solution: "#include <iostream>\nusing namespace std;\n\nint largest(const int a[], int n) {\n    if (n == 1) return a[0];\n    int rest = largest(a, n - 1);\n    return a[n - 1] > rest ? a[n - 1] : rest;\n}\n\nint main() {\n    int data[] = {3, 9, 4, 7};\n    cout << \"largest: \" << largest(data, 4) << endl;\n    return 0;\n}",
      output: "largest: 9",
      explain: "Each call shrinks the array by one item and combines the new item with the best of the rest."
    },
    {
      title: "Stair climbing without a cache",
      level: 3,
      prompt: "Write `ways(n)` for 1-or-2-step climbs and print `ways(5)`. Then explain how many calls a naive version makes for 30 stairs.",
      hint: "The answer is Fibonacci-like: `ways(5) = 8`.",
      solution: "#include <iostream>\nusing namespace std;\n\nlong long ways(int n) {\n    if (n <= 1) return 1;\n    return ways(n - 1) + ways(n - 2);\n}\n\nint main() {\n    cout << \"ways(5) = \" << ways(5) << endl;\n    cout << \"ways(10) = \" << ways(10) << endl;\n    return 0;\n}",
      output: "ways(5) = 8\nways(10) = 89",
      explain: "Without a cache the call count for 30 stairs is about 2.7 million. Add a `vector<long long>` cache, as in section 17.7, and it drops to 31 computed values."
    }
  ],
  quiz: [
    {
      q: "What happens if a recursive function has no base case?",
      options: ["It returns 0", "It calls itself until the stack overflows", "The compiler rejects it", "It runs once"],
      answer: 1,
      explain: "Nothing stops the calls, so the stack runs out and the program crashes."
    },
    {
      q: "In `return n * factorial(n - 1);`, what does the frame for `factorial(n)` wait for?",
      options: ["Nothing", "The return value of `factorial(n - 1)`", "The previous line", "The operating system"],
      answer: 1,
      explain: "The multiplication cannot finish until the smaller call returns its value."
    },
    {
      q: "Why is naive Fibonacci slow?",
      options: ["Loops are slow", "It recomputes the same subproblems many times", "It uses too little memory", "It prints too much"],
      answer: 1,
      explain: "Each call repeats the work of two earlier calls, so the number of calls grows exponentially."
    },
    {
      q: "What does memoisation add to a recursive function?",
      options: ["A loop", "A cache of answers already computed", "More recursion", "A second base case only"],
      answer: 1,
      explain: "The cache is checked first, and each answer is stored after it is computed once."
    },
    {
      q: "Binary search on 1,000 sorted items takes about how many comparisons?",
      options: ["1,000", "500", "10", "2"],
      answer: 2,
      explain: "Halving 1,000 reaches 1 in about 10 steps, because 2^10 is 1024."
    },
    {
      q: "How many moves does Towers of Hanoi need for 4 disks?",
      options: ["8", "15", "16", "4"],
      answer: 1,
      explain: "The formula is 2^n - 1, so 2^4 - 1 = 15."
    }
  ]
});
