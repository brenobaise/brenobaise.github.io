/* All questions, answers, hints and tests. tools/verify.mjs runs every Rust snippet here through rustc. */
const R = String.raw;

const BOOK = 'https://doc.rust-lang.org/book/';

// Topics, in the order the Rust Book and Rustlings teach them.
const TOPICS = [
  { id: 'basics', name: 'Functions and loops', book: BOOK + 'ch03-00-common-programming-concepts.html', ch: 'chapter 3', rustlings: 'variables, functions and if' },
  { id: 'ownership', name: 'Ownership and borrowing', book: BOOK + 'ch04-00-understanding-ownership.html', ch: 'chapter 4', rustlings: 'move_semantics' },
  { id: 'structs', name: 'Structs and methods', book: BOOK + 'ch05-00-structs.html', ch: 'chapter 5', rustlings: 'structs' },
  { id: 'enums', name: 'Enums, match and Option', book: BOOK + 'ch06-00-enums.html', ch: 'chapter 6', rustlings: 'enums and options' },
  { id: 'collections', name: 'Vec and HashMap', book: BOOK + 'ch08-00-common-collections.html', ch: 'chapter 8', rustlings: 'vecs and hashmaps' },
];

const PARTS = [
  { id: 'about', name: 'How you study' },
  { id: 'read', name: 'Read Rust' },
  { id: 'fix', name: 'Fix Rust' },
  { id: 'write', name: 'Write Rust' },
];

const QUESTIONS = [
  /* ---------- about ---------- */
  { id: 'langs', part: 'about', type: 'multi', title: 'Which languages have you written your own code in?',
    note: 'Count code you came up with, not code you followed along with.',
    options: ['Java', 'JavaScript or TypeScript', 'Python', 'C or C++', 'Another one', 'None yet'], none: 5 },
  { id: 'blank', part: 'about', type: 'single', title: 'In your best language, could you write a small to-do list program from an empty file?',
    note: 'No AI, no tutorial. Looking things up in the documentation is fine.',
    options: ['Yes, without much trouble', 'Yes, but slowly', 'Only with AI or a tutorial beside me', 'No'] },
  { id: 'bookuse', part: 'about', type: 'single', title: 'What do you usually do with the Rust book?',
    options: ['Read it like a normal book', 'Read it and type the examples in', 'Read a bit, close it, then try it myself', 'Jump to the part I need', 'I have hardly opened it'] },
  { id: 'recall', part: 'about', type: 'single', title: 'The day after reading a chapter, how much of its code could you write without looking?',
    options: ['Most of it', 'Some of it', 'Almost none', 'I have never tried'] },
  { id: 'days', part: 'about', type: 'single', title: 'In the last two weeks, on how many days did you write any Rust?',
    options: ['None', '1 to 3 days', '4 to 7 days', '8 or more'] },
  { id: 'stops', part: 'about', type: 'multi', title: 'What usually makes you stop?',
    note: 'Pick all that fit.',
    options: ['I get stuck and don’t know the next step', 'I don’t feel I’m learning', 'I have no fixed time for it', 'Reading bores me', 'Work and life get in the way', 'I start something new instead'] },
  { id: 'minutes', part: 'about', type: 'single', title: 'On a bad day, how long could you still give to Rust?',
    note: 'Pick the number you could keep on a tired day, not on a good one.',
    options: ['5 minutes', '10 minutes', '20 minutes', '30 minutes or more'], values: [5, 10, 20, 30] },
  { id: 'cue', part: 'about', type: 'single', title: 'Which moment happens every day, and could have Rust right after it?',
    options: ['My first coffee or breakfast', 'Lunch', 'The end of my work', 'Dinner', 'None of these is regular'],
    values: ['your first coffee or breakfast', 'lunch', 'you finish work', 'dinner', ''] },
  { id: 'confidence', part: 'about', type: 'rate', title: 'Without any help, could you write these in Rust today?',
    note: 'Go with your first feeling. You will really write them later, and the result compares the two.',
    rows: [
      ['w_even', 'A function that says if a number is even'],
      ['w_total', 'A loop that adds up some numbers in a list'],
      ['w_account', 'A struct with two methods'],
      ['w_pages', 'A search that may find nothing, using Option'],
      ['w_count', 'A word counter with a HashMap'],
    ], options: ['No', 'Maybe', 'Yes'] },

  /* ---------- read: what does it print ---------- */
  { id: 'r_range', part: 'read', type: 'typed', topic: 'basics', title: 'What does this print?', answer: '10',
    code: R`fn main() {
    let mut total = 0;
    for n in 1..5 {
        total += n;
    }
    println!("{total}");
}`,
    why: '1..5 stops before 5, so the loop adds 1 + 2 + 3 + 4. To include 5 you would write 1..=5.' },
  { id: 'r_step', part: 'read', type: 'typed', topic: 'basics', title: 'What does this print?', answer: '4',
    code: R`fn step(x: i32) -> i32 {
    if x > 10 { x - 10 } else { x * 2 }
}

fn main() {
    let x = 7;
    let x = step(x);
    println!("{}", step(x));
}`,
    why: 'step(7) gives 14. The second let makes a new x with that value. Then step(14) gives 4.' },
  { id: 'y_semicolon', part: 'read', type: 'single', topic: 'basics', title: 'Why doesn’t this compile?', error: 'E0308',
    code: R`fn add(a: i32, b: i32) -> i32 {
    a + b;
}

fn main() {
    println!("{}", add(2, 3));
}`,
    options: ['The semicolon throws the sum away, so the function returns nothing',
      'Every function with a result must use the word return',
      'a and b need to be mut before you can add them',
      'Adding two i32 values can overflow, so you must handle that first'], correct: 0,
    why: 'The last line without a semicolon is the value the function returns. With a semicolon it returns (), which means nothing. Writing return also works, but you don’t need it.' },
  { id: 'y_moved', part: 'read', type: 'single', topic: 'ownership', title: 'Why doesn’t this compile?', error: 'E0382',
    code: R`fn print_len(s: String) {
    println!("{}", s.len());
}

fn main() {
    let name = String::from("Ferris");
    print_len(name);
    println!("{name}");
}`,
    options: ['name became null when print_len finished',
      'name has to be declared with mut',
      'print_len took ownership of name, so main can’t use it afterwards',
      'println! can’t print a String without {:?}'], correct: 2,
    why: 'Passing name by value moves it into print_len. Rust has no null here: the compiler refuses to let main use name again. Passing &name lends it instead.' },
  { id: 'y_borrow', part: 'read', type: 'single', topic: 'ownership', title: 'Why doesn’t this compile?', error: 'E0502',
    code: R`fn main() {
    let mut scores = vec![10, 20, 30];
    let first = &scores[0];
    scores.push(40);
    println!("{first}");
}`,
    options: ['The number was moved out of the list into first',
      'first still points into the list, and push could move the list in memory',
      'A list made with vec! has a fixed size',
      'first needs to be declared with mut'], correct: 1,
    why: 'push needs to change the list while first is still reading from it. If the list had to grow, first would point at old memory, so Rust doesn’t allow both at once.' },
  { id: 'r_jar', part: 'read', type: 'typed', topic: 'structs', title: 'What does this print?', answer: '7 1', placeholder: 'two numbers, like 3 0',
    code: R`struct Jar {
    coins: i32,
    full: i32,
}

fn drop_in(jar: &mut Jar, n: i32) {
    jar.coins += n;
    if jar.coins >= 10 {
        jar.full += 1;
        jar.coins -= 10;
    }
}

fn main() {
    let mut jar = Jar { coins: 0, full: 0 };
    drop_in(&mut jar, 6);
    drop_in(&mut jar, 7);
    drop_in(&mut jar, 4);
    println!("{} {}", jar.coins, jar.full);
}`,
    why: '&mut lets drop_in change the original jar. The coins go 6, then 13 (so one full jar and 3 left), then 7.' },
  { id: 'r_steps', part: 'read', type: 'typed', topic: 'enums', title: 'What does this print?', answer: '3',
    code: R`enum Step {
    Add(i32),
    Subtract(i32),
    Stop,
}

fn main() {
    let steps = vec![Step::Add(5), Step::Subtract(2), Step::Stop, Step::Add(10)];
    let mut x = 0;
    for s in &steps {
        match s {
            Step::Add(n) => x += n,
            Step::Subtract(n) => x -= n,
            Step::Stop => break,
        }
    }
    println!("{x}");
}`,
    why: '0 + 5 is 5, then 5 − 2 is 3. Stop breaks out of the loop, so the last Add never runs.' },
  { id: 'y_match', part: 'read', type: 'single', topic: 'enums', title: 'Why doesn’t this compile?', error: 'E0004',
    code: R`enum Light {
    Red,
    Amber,
    Green,
}

fn can_go(light: Light) -> bool {
    match light {
        Light::Red => false,
        Light::Green => true,
    }
}

fn main() {
    println!("{}", can_go(Light::Green));
}`,
    options: ['The enum needs #[derive(PartialEq)] before you can match on it',
      'light must be passed as a reference',
      'Each arm must end with return',
      'match has to cover every case, and Amber is missing'], correct: 3,
    why: 'match must say what happens for every variant. Add an arm for Light::Amber, or _ => for everything else.' },
  { id: 'r_bag', part: 'read', type: 'single', topic: 'collections', title: 'What does this print?',
    code: R`fn main() {
    let mut bag = vec!["milk", "eggs"];
    bag.push("bread");
    let last = bag.pop();
    println!("{:?} {}", last, bag.len());
}`,
    options: ['bread 2', 'Some("bread") 3', 'Some("bread") 2', 'Some("milk") 2'], correct: 2, mono: true, prints: true,
    why: 'pop removes the last item and gives it back inside an Option, because the list could have been empty. Two items are left.' },

  /* ---------- read: explain ---------- */
  { id: 'e_best', part: 'read', type: 'explain', topic: 'enums', title: 'In your own words, what is this function for?',
    note: 'One or two sentences. Explain its purpose, not each line.',
    code: R`fn mystery(v: &[i32]) -> Option<i32> {
    if v.is_empty() {
        return None;
    }
    let mut best = v[0];
    for &n in v {
        if n > best {
            best = n;
        }
    }
    Some(best)
}`,
    model: 'It finds the largest number in a list. If the list is empty there is no largest number, so it returns None.',
    points: ['I said it finds the largest number', 'I said it gives None when the list is empty'] },
  { id: 'e_borrow', part: 'read', type: 'explain', topic: 'ownership', title: 'What does this do, and why does it take &[String] and not Vec<String>?',
    note: 'One or two sentences.',
    code: R`fn check(items: &[String], name: &str) -> bool {
    for item in items {
        if item == name {
            return true;
        }
    }
    false
}`,
    model: 'It says whether a name is in the list. It only borrows the list, so whoever called it can keep using the list afterwards.',
    points: ['I said it checks if the name is in the list', 'I said it borrows the list, so the caller keeps it'] },
  { id: 'o_longest', part: 'read', type: 'order', topic: 'collections', title: 'Put these lines in order',
    note: 'The function should return the length of the longest word. Tap the lines from first to last.',
    head: 'fn longest(words: &[String]) -> usize {', foot: '}',
    pieces: [
      { t: 'for word in words {', d: 1 },
      { t: 'max', d: 1 },
      { t: 'max = word.len();', d: 3 },
      { t: 'let mut max = 0;', d: 1 },
      { t: '} }', d: 2, label: '} }   (ends the if and the loop)' },
      { t: 'if word.len() > max {', d: 2 },
    ],
    correct: [3, 0, 5, 2, 4, 1],
    why: 'Start with 0, look at each word, keep its length when it beats the best so far, and return the best at the end.' },

  /* ---------- fix ---------- */
  { id: 'f_mut', part: 'fix', type: 'code', topic: 'basics', title: 'Make this compile',
    task: 'It should count how many steps it takes to go from a number down to 0. Change as little as you can.',
    error: 'E0384', name: 'countdown',
    starter: R`fn countdown(from: i32) -> i32 {
    let steps = 0;
    let mut n = from;
    while n > 0 {
        n -= 1;
        steps += 1;
    }
    steps
}`,
    hints: ['Run it and read the first error. It names a variable that changes, and says what is missing where it is created.'],
    solution: R`fn countdown(from: i32) -> i32 {
    let mut steps = 0;
    let mut n = from;
    while n > 0 {
        n -= 1;
        steps += 1;
    }
    steps
}`,
    tests: [['countdown(3)', '3', 'countdown(3)'], ['countdown(0)', '0', 'countdown(0)']] },
  { id: 'f_moved', part: 'fix', type: 'code', topic: 'ownership', title: 'Make this compile',
    task: 'both should return the name, a space, then the name in capitals. Keep the line that starts with fn both as it is.',
    error: 'E0382', name: 'both',
    starter: R`fn shout(text: String) -> String {
    text.to_uppercase()
}

fn both(name: String) -> String {
    let loud = shout(name);
    format!("{name} {loud}")
}`,
    hints: ['shout takes the String away from both. Does shout need to own the text, or could it only borrow it? Look for the & sign.'],
    solution: R`fn shout(text: &str) -> String {
    text.to_uppercase()
}

fn both(name: String) -> String {
    let loud = shout(&name);
    format!("{name} {loud}")
}`,
    tests: [['both("ana")', '"ana ANA"', 'both(String::from("ana"))']] },
  { id: 'f_option', part: 'fix', type: 'code', topic: 'enums', title: 'Make this compile',
    task: 'It should return the first number times two, or 0 when the list is empty.',
    error: 'E0369', name: 'double_first',
    starter: R`fn double_first(numbers: &[i32]) -> i32 {
    let first = numbers.first();
    first * 2
}`,
    hints: ['numbers.first() gives an Option, because the list may be empty. Use match (or if let) with one case for Some(n) and one for None.'],
    solution: R`fn double_first(numbers: &[i32]) -> i32 {
    match numbers.first() {
        Some(n) => n * 2,
        None => 0,
    }
}`,
    tests: [['double_first(&[4, 9])', '8', 'double_first(&[4, 9])'], ['double_first(&[])', '0', 'double_first(&[])']] },

  /* ---------- write ---------- */
  { id: 'w_even', part: 'write', type: 'code', topic: 'basics', title: 'Write is_even', name: 'is_even', warm: true,
    task: 'Write a function called is_even. It takes one i32 and returns true if the number is even, or false if it isn’t.',
    hints: ['Steps:\n1. Name the function, its input and what it returns.\n2. Work out the remainder after dividing by 2.\n3. Return whether that remainder is 0.',
      R`fn name(input: Type) -> Type {
    // a % b gives the remainder
    // a == b gives true or false
}`],
    solution: R`fn is_even(n: i32) -> bool {
    n % 2 == 0
}`,
    tests: [['is_even(4)', 'true', 'is_even(4)'], ['is_even(7)', 'false', 'is_even(7)'], ['is_even(0)', 'true', 'is_even(0)'], ['is_even(-3)', 'false', 'is_even(-3)']] },
  { id: 'w_total', part: 'write', type: 'code', topic: 'basics', title: 'Write total_over_ten', name: 'total_over_ten',
    task: 'Add up only the numbers that are greater than 10. Your function should start like this:',
    sig: 'fn total_over_ten(numbers: &[i32]) -> i32',
    hints: ['Steps:\n1. Make a total that starts at 0 and can change.\n2. Go through the numbers one by one.\n3. If a number is over 10, add it to the total.\n4. Return the total.',
      R`let mut name = 0;
for item in list {
    if *item > 10 {   // the * reads the number behind the reference
        name += item;
    }
}
name`],
    solution: R`fn total_over_ten(numbers: &[i32]) -> i32 {
    let mut total = 0;
    for n in numbers {
        if *n > 10 {
            total += n;
        }
    }
    total
}`,
    tests: [['total_over_ten(&[5, 11, 20])', '31', 'total_over_ten(&[5, 11, 20])'], ['total_over_ten(&[10])', '0', 'total_over_ten(&[10])'], ['total_over_ten(&[])', '0', 'total_over_ten(&[])']] },
  { id: 'w_account', part: 'write', type: 'code', topic: 'structs', title: 'Write an Account', name: 'Account',
    task: 'Write a struct called Account with two fields: owner (a String) and balance (an i32). Give it two methods:\n• deposit(amount) adds the amount to the balance.\n• withdraw(amount) takes the amount out only if there is enough money. It returns true if it worked and false if not.',
    hints: ['Steps:\n1. Describe the struct and its two fields.\n2. Open an impl block for it.\n3. Both methods change the account, so they need to borrow it as changeable.\n4. withdraw checks the balance first, then returns true or false.',
      R`struct Name {
    field: Type,
}

impl Name {
    fn method(&mut self, input: i32) -> bool {
        // self.field is this one's own field
    }
}`],
    solution: R`struct Account {
    owner: String,
    balance: i32,
}

impl Account {
    fn deposit(&mut self, amount: i32) {
        self.balance += amount;
    }

    fn withdraw(&mut self, amount: i32) -> bool {
        if amount > self.balance {
            return false;
        }
        self.balance -= amount;
        true
    }
}`,
    setup: 'let mut a = Account { owner: String::from("Ana"), balance: 50 };',
    tests: [['deposit(20) makes 50 into', '70', '{ a.deposit(20); a.balance }'], ['withdraw(100) returns', 'false', 'a.withdraw(100)'], ['the balance stays at', '70', 'a.balance'], ['withdraw(70) returns', 'true', 'a.withdraw(70)'], ['the balance is now', '0', 'a.balance']] },
  { id: 'w_pages', part: 'write', type: 'code', topic: 'enums', title: 'Write pages_of', name: 'pages_of',
    task: 'Find the book with this title and return its number of pages. If no book has that title, return None. The Book struct already exists, so you don’t need to write it.',
    given: R`struct Book {
    title: String,
    pages: u32,
}`, givenName: 'Book',
    sig: 'fn pages_of(books: &[Book], title: &str) -> Option<u32>',
    hints: ['Steps:\n1. Go through the books one by one.\n2. If this book’s title is the one you want, return its pages straight away, wrapped in Some.\n3. If the loop ends, nothing matched, so return None.',
      R`for item in list {
    if item.field == wanted {
        return Some(item.other_field);
    }
}
None`],
    solution: R`fn pages_of(books: &[Book], title: &str) -> Option<u32> {
    for book in books {
        if book.title == title {
            return Some(book.pages);
        }
    }
    None
}`,
    setup: 'let books = [Book { title: String::from("Dune"), pages: 412 }, Book { title: String::from("Emma"), pages: 474 }];',
    tests: [['pages_of(&books, "Emma")', 'Some(474)', 'pages_of(&books, "Emma")'], ['pages_of(&books, "Dune")', 'Some(412)', 'pages_of(&books, "Dune")'], ['pages_of(&books, "Ulysses")', 'None', 'pages_of(&books, "Ulysses")']] },
  { id: 'w_count', part: 'write', type: 'code', topic: 'collections', title: 'Write count_words', name: 'count_words',
    task: 'Count how many times each word appears. For ["a", "b", "a"], the result has 2 for "a" and 1 for "b". Put use std::collections::HashMap; on the first line. The function starts like this:',
    sig: 'fn count_words(words: &[String]) -> HashMap<String, u32>',
    hints: ['Steps:\n1. Make an empty HashMap that can change.\n2. Go through the words.\n3. If a word isn’t in the map yet, put it in with 0.\n4. Add 1 to that word’s number.\n5. Return the map.',
      R`let mut map = HashMap::new();
let number = map.entry(key.clone()).or_insert(0);
*number += 1;`],
    solution: R`use std::collections::HashMap;

fn count_words(words: &[String]) -> HashMap<String, u32> {
    let mut counts = HashMap::new();
    for word in words {
        let n = counts.entry(word.clone()).or_insert(0);
        *n += 1;
    }
    counts
}`,
    setup: 'let list: Vec<String> = ["a", "b", "a"].iter().map(|s| s.to_string()).collect(); let counted = count_words(&list);',
    tests: [['the count for "a"', 'Some(2)', 'counted.get("a").copied()'], ['the count for "b"', 'Some(1)', 'counted.get("b").copied()'], ['how many different words', '2', 'counted.len()'], ['an empty list gives', '0', 'count_words(&[]).len()']] },
];

// Five small things to write per topic, one a day. Each solution is compiled and its check run in tools/verify.mjs.
const DRILLS = {
  basics: [
    ['Write bigger(a, b), which returns the larger of two i32 numbers.', R`fn bigger(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}`, 'bigger(2, 9) == 9 && bigger(5, 1) == 5'],
    ['Write sum_to(n), which adds every number from 1 to n with a loop.', R`fn sum_to(n: i32) -> i32 {
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    total
}`, 'sum_to(4) == 10'],
    ['Write grade(score), which returns "pass" from 50 up and "fail" below it.', R`fn grade(score: i32) -> &'static str {
    if score >= 50 { "pass" } else { "fail" }
}`, 'grade(50) == "pass" && grade(49) == "fail"'],
    ['Write halvings(n), which counts how often you can halve n before it reaches 1.', R`fn halvings(mut n: u32) -> u32 {
    let mut count = 0;
    while n > 1 {
        n /= 2;
        count += 1;
    }
    count
}`, 'halvings(8) == 3'],
    ['Write fizz(n), which returns "fizz" if 3 divides n, and the number as text if not.', R`fn fizz(n: u32) -> String {
    if n % 3 == 0 {
        String::from("fizz")
    } else {
        n.to_string()
    }
}`, 'fizz(9) == "fizz" && fizz(4) == "4"'],
  ],
  ownership: [
    ['Write size(text), which returns the length of a String without taking it from the caller.', R`fn size(text: &String) -> usize {
    text.len()
}`, 'size(&String::from("abc")) == 3'],
    ['Write add_bang(text), which adds "!" to the caller’s own String.', R`fn add_bang(text: &mut String) {
    text.push('!');
}`, '{ let mut s = String::from("hi"); add_bang(&mut s); s == "hi!" }'],
    ['Write join(a, b), which borrows two texts and returns a new String with both.', R`fn join(a: &str, b: &str) -> String {
    format!("{a}{b}")
}`, 'join("ab", "c") == "abc"'],
    ['Write add_one(numbers), which adds 1 to every number in the caller’s list.', R`fn add_one(numbers: &mut Vec<i32>) {
    for n in numbers.iter_mut() {
        *n += 1;
    }
}`, '{ let mut v = vec![1, 5]; add_one(&mut v); v == vec![2, 6] }'],
    ['Write first_word(text), which borrows a text and returns the part before the first space.', R`fn first_word(text: &str) -> &str {
    match text.find(' ') {
        Some(i) => &text[..i],
        None => text,
    }
}`, 'first_word("hello big world") == "hello" && first_word("one") == "one"'],
  ],
  structs: [
    ['Write a Rectangle with a width and a height, and a method area.', R`struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        self.width * self.height
    }
}`, 'Rectangle { width: 3, height: 4 }.area() == 12'],
    ['Write a Counter with a new function that starts it at 0, and a method add that adds 1.', R`struct Counter {
    value: u32,
}

impl Counter {
    fn new() -> Counter {
        Counter { value: 0 }
    }

    fn add(&mut self) {
        self.value += 1;
    }
}`, '{ let mut c = Counter::new(); c.add(); c.add(); c.value == 2 }'],
    ['Write a Task with a title and done, and a method finish that marks it done.', R`struct Task {
    title: String,
    done: bool,
}

impl Task {
    fn finish(&mut self) {
        self.done = true;
    }
}`, '{ let mut t = Task { title: String::from("x"), done: false }; t.finish(); t.done && t.title == "x" }'],
    ['Write a Temperature with celsius, and a method fahrenheit that returns the other unit.', R`struct Temperature {
    celsius: f64,
}

impl Temperature {
    fn fahrenheit(&self) -> f64 {
        self.celsius * 1.8 + 32.0
    }
}`, 'Temperature { celsius: 100.0 }.fahrenheit() == 212.0'],
    ['Write a Basket that holds a list of prices, with the methods add and total.', R`struct Basket {
    prices: Vec<u32>,
}

impl Basket {
    fn add(&mut self, price: u32) {
        self.prices.push(price);
    }

    fn total(&self) -> u32 {
        let mut sum = 0;
        for p in &self.prices {
            sum += p;
        }
        sum
    }
}`, '{ let mut b = Basket { prices: Vec::new() }; b.add(3); b.add(4); b.total() == 7 }'],
  ],
  enums: [
    ['Write an enum Light with Red, Amber and Green, and a function seconds that gives each a time.', R`enum Light {
    Red,
    Amber,
    Green,
}

fn seconds(light: &Light) -> u32 {
    match light {
        Light::Red => 60,
        Light::Amber => 5,
        Light::Green => 45,
    }
}`, 'seconds(&Light::Red) + seconds(&Light::Amber) + seconds(&Light::Green) == 110'],
    ['Write an enum Shape with Square(side) and Rectangle(width, height), and a function area.', R`enum Shape {
    Square(u32),
    Rectangle(u32, u32),
}

fn area(shape: &Shape) -> u32 {
    match shape {
        Shape::Square(side) => side * side,
        Shape::Rectangle(w, h) => w * h,
    }
}`, 'area(&Shape::Square(3)) == 9 && area(&Shape::Rectangle(2, 5)) == 10'],
    ['Write divide(a, b), which returns None when b is 0 and Some(result) otherwise.', R`fn divide(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        Some(a / b)
    }
}`, 'divide(8, 2) == Some(4) && divide(1, 0) == None'],
    ['Write first_even(numbers), which returns the first even number, or None.', R`fn first_even(numbers: &[i32]) -> Option<i32> {
    for n in numbers {
        if n % 2 == 0 {
            return Some(*n);
        }
    }
    None
}`, 'first_even(&[3, 8, 2]) == Some(8) && first_even(&[1]) == None'],
    ['Write greet(name), where name is an Option<&str>. Say "Hello, Ana" or "Hello, stranger".', R`fn greet(name: Option<&str>) -> String {
    match name {
        Some(n) => format!("Hello, {n}"),
        None => String::from("Hello, stranger"),
    }
}`, 'greet(Some("Ana")) == "Hello, Ana" && greet(None) == "Hello, stranger"'],
  ],
  collections: [
    ['Write sum(numbers), which adds up a list with a loop.', R`fn sum(numbers: &[i32]) -> i32 {
    let mut total = 0;
    for n in numbers {
        total += n;
    }
    total
}`, 'sum(&[1, 2, 3]) == 6'],
    ['Write only_even(numbers), which returns a new list with just the even numbers.', R`fn only_even(numbers: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for n in numbers {
        if n % 2 == 0 {
            result.push(*n);
        }
    }
    result
}`, 'only_even(&[1, 2, 4]) == vec![2, 4]'],
    ['Write longest(words), which returns the length of the longest word.', R`fn longest(words: &[String]) -> usize {
    let mut max = 0;
    for word in words {
        if word.len() > max {
            max = word.len();
        }
    }
    max
}`, 'longest(&[String::from("a"), String::from("abc")]) == 3'],
    ['Write prices(), which returns a HashMap with three foods and their prices.', R`use std::collections::HashMap;

fn prices() -> HashMap<String, u32> {
    let mut map = HashMap::new();
    map.insert(String::from("milk"), 6);
    map.insert(String::from("eggs"), 12);
    map.insert(String::from("bread"), 8);
    map
}`, 'prices().get("eggs") == Some(&12)'],
    ['Write count_letter(text, letter), then try the word counter again from an empty file.', R`fn count_letter(text: &str, letter: char) -> u32 {
    let mut count = 0;
    for c in text.chars() {
        if c == letter {
            count += 1;
        }
    }
    count
}`, 'count_letter("banana", \'a\') == 3'],
  ],
};

/* Build the full program: the user's code first, so error line numbers match what they typed. */
function cleanCode(s) {
  return s.replace(/[\u201C\u201D\u201E\u00AB\u00BB]/g, '"').replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2014/g, '--').replace(/\u2013/g, '-').replace(/\u2026/g, '...').replace(/[\u00A0\u202F]/g, ' ');
}
function buildProgram(q, userCode) {
  const code = cleanCode(userCode).replace(/\bfn\s+main\s*\(/g, 'fn my_own_main(').replace(/\s+$/, '');
  const lines = code.split('\n').length;
  let p = code + '\n\n// ---- checks added by the page ----\n';
  if (q.given && !new RegExp('\\bstruct\\s+' + q.givenName + '\\b').test(code)) p += q.given + '\n';
  p += 'fn page_check<T: std::fmt::Debug + PartialEq>(i: usize, got: T, want: T) {\n' +
       '    println!("@@{}|{}|{:?}", i, got == want, got);\n}\n';
  p += 'fn main() {\n';
  if (q.setup) p += '    ' + q.setup + '\n';
  q.tests.forEach(([, want, expr], i) => {
    const w = want.startsWith('"') ? `String::from(${want})` : want;
    p += `    page_check(${i}, ${expr}, ${w});\n`;
  });
  p += '}\n';
  return { program: p, userLines: lines };
}

const QUIZ = { TOPICS, PARTS, QUESTIONS, DRILLS, cleanCode, buildProgram, BOOK };
if (typeof module !== 'undefined') module.exports = QUIZ;
