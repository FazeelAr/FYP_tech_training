from collections import deque


def split_email(email: str) -> tuple[str, str]:
    at_index = email.index("@")
    username = email[:at_index]
    domain = email[at_index + 1:]
    return username, domain


def reverse_words(sentence: str) -> str:
    words = sentence.split()
    reversed_words = words[::-1]
    return " ".join(reversed_words).title()


def flatten_matrix(matrix: list[list[int]]) -> list[int]:
    flat: list[int] = []
    for row in matrix:
        flat.extend(row)
    return flat


def classify_grade(score: int) -> str:
    if score < 0 or score > 100:
        return "Invalid score"
    elif score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    return "F"


def find_primes(limit: int) -> list[int]:
    primes: list[int] = []
    for num in range(2, limit + 1):
        for divisor in range(2, int(num ** 0.5) + 1):
            if num % divisor == 0:
                break
        else:
            primes.append(num)
    return primes


def calculate(op: str, a: float, b: float) -> float | str:
    match op:
        case "+" | "add":
            return a + b
        case "-" | "sub":
            return a - b
        case "*" | "mul":
            return a * b
        case "/" | "div":
            return a / b if b != 0 else "Error: division by zero"
        case _:
            return f"Unknown operation: {op}"


def add_item(item: str, cart: list[str] | None = None) -> list[str]:
    """Append an item without sharing a mutable default list across calls."""
    if cart is None:
        cart = []
    cart.append(item)
    return cart


def format_report(student_name: str, *scores: int, **details: str) -> str:
    avg = sum(scores) / len(scores) if scores else 0.0
    info = ", ".join(f"{k}={v}" for k, v in details.items())
    return f"{student_name} | Avg: {avg:.2f} | Info: {info}"


def sort_students_by_score(records: list[tuple[str, int]]) -> list[tuple[str, int]]:
    return sorted(records, key=lambda record: (-record[1], record[0]))


def even_squares(n: int) -> list[int]:
    return [x ** 2 for x in range(1, n + 1) if x % 2 == 0]


def pythagorean_triples(limit: int) -> list[tuple[int, int, int]]:
    return [
        (a, b, c)
        for a in range(1, limit + 1)
        for b in range(a, limit + 1)
        for c in range(b, limit + 1)
        if a ** 2 + b ** 2 == c ** 2
    ]


def process_task_queue(tasks: list[str]) -> list[str]:
    queue = deque(tasks)
    completed: list[str] = []
    while queue:
        current = queue.popleft()
        completed.append(f"Done: {current}")
    return completed


def compare_skills(alice: set[str], bob: set[str]) -> dict[str, set[str]]:
    return {
        "common": alice & bob,
        "only_alice": alice - bob,
        "either": alice | bob,
        "exclusive": alice ^ bob,
    }


def word_frequency(text: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for raw_word in text.lower().split():
        word = raw_word.strip(".,!?;:")
        counts[word] = counts.get(word, 0) + 1
    return counts


def pair_names_and_scores(names: list[str], scores: list[int]) -> dict[str, int]:
    return {name: score for name, score in zip(names, scores)}


def format_leaderboard(scores: dict[str, int]) -> list[str]:
    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    return [f"{rank}. {name}: {score}" for rank, (name, score) in enumerate(ranked, start=1)]


def main() -> None:
    print("=== Chapter 3: Strings & Lists ===")
    print("Split email:", split_email("fazeel@example.com"))
    print("Reverse words:", reverse_words("python tutorial chapters three to five"))
    print("Flattened matrix:", flatten_matrix([[1, 2, 3], [4, 5], [6, 7, 8]]))

    print("\n=== Chapter 4: Control Flow ===")
    print("Grade for 87:", classify_grade(87))
    print("Primes <= 30:", find_primes(30))
    print("Match calc (10 * 5):", calculate("*", 10, 5))
    print("Match calc (10 / 0):", calculate("/", 10, 0))

    print("\n=== Chapter 4: Functions ===")
    cart_a = add_item("Python Book")
    cart_b = add_item("Notebook")
    print("Cart A:", cart_a, "| Cart B:", cart_b)
    print(format_report("Fazeel", 88, 92, 95, track="AI", semester="Spring"))
    students = [("Ali", 85), ("Sara", 95), ("Zain", 85), ("Hina", 91)]
    print("Sorted students:", sort_students_by_score(students))

    print("\n=== Chapter 5: Data Structures ===")
    print("Even squares (1..10):", even_squares(10))
    print("Pythagorean triples <= 15:", pythagorean_triples(15))
    print("Task queue:", process_task_queue(["Setup", "Code", "Test"]))
    skills = compare_skills({"Python", "Git", "SQL"}, {"Python", "Docker", "SQL"})
    print("Skill comparison:", skills)
    print("Word frequency:", word_frequency("Code, test, code! Repeat and test."))
    board = pair_names_and_scores(["Fazeel", "Musab", "Adan"], [94, 89, 97])
    print("Leaderboard:", format_leaderboard(board))


if __name__ == "__main__":
    main()
