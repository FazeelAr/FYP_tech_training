"""Basic Python concepts: data types, data structures, control flow, and functions."""


# 1. Basic Python Concepts (Variables, Types, and String Formatting)
def basic_concepts_demo() -> None:
    print("=== 1. Basic Python Concepts ===")
    name: str = "Musab"
    age: int = 22
    gpa: float = 3.75
    is_student: bool = True

    # Type conversion
    age_as_str = str(age)
    num_from_str = int("42")

    print(f"Name: {name}, Age: {age_as_str}, GPA: {gpa:.2f}, Student: {is_student}")
    print(f"Converted string '42' to int: {num_from_str} (type: {type(num_from_str).__name__})")


# 2. Data Structures (List, Tuple, Set, Dictionary)
def data_structures_demo() -> None:
    print("\n=== 2. Data Structures ===")

    # List: ordered, mutable collection
    fruits = ["apple", "banana", "cherry"]
    fruits.append("mango")
    fruits.remove("banana")
    squares = [n ** 2 for n in range(1, 6)]
    print(f"List: {fruits}, First two: {fruits[:2]}")
    print(f"List comprehension (squares): {squares}")

    # Tuple: ordered, immutable collection
    coordinates = (33.6844, 73.0479)
    lat, lon = coordinates  # unpacking
    print(f"Tuple unpacked -> lat: {lat}, lon: {lon}")

    # Set: unordered collection of unique elements
    a = {1, 2, 3, 4}
    b = {3, 4, 5, 6}
    print(f"Set union: {a | b}, intersection: {a & b}")

    # Dictionary: key-value pairs
    student = {"name": "Musab", "track": "FastAPI", "semester": 7}
    student["active"] = True
    print(f"Dict name: {student.get('name')}, missing key default: {student.get('grade', 'N/A')}")
    squared_map = {n: n ** 2 for n in range(1, 4)}
    print(f"Dict comprehension: {squared_map}")


# 3. Control Flow (Conditionals, Loops, Exception Handling)
def control_flow_demo(score: int) -> None:
    print("\n=== 3. Control Flow ===")

    # if / elif / else
    if score >= 85:
        grade = "A"
    elif score >= 70:
        grade = "B"
    elif score >= 50:
        grade = "C"
    else:
        grade = "F"
    print(f"Score {score} -> Grade {grade}")

    # for loop with enumerate, continue, and break
    languages = ["Python", "SQL", "JavaScript", "Go"]
    for idx, lang in enumerate(languages, start=1):
        if lang == "SQL":
            continue
        if lang == "Go":
            break
        print(f"  {idx}. {lang}")

    # while loop
    countdown = 3
    while countdown > 0:
        print(f"  Countdown: {countdown}")
        countdown -= 1

    # try / except / finally
    try:
        result = 10 / 0
        print(result)
    except ZeroDivisionError as exc:
        print(f"Caught expected error: {exc}")
    finally:
        print("Finished exception handling block.")


# 4. Functions (Defaults, *args, **kwargs, Lambda)
def greet(name: str, greeting: str = "Hello") -> str:
    """Return a formatted greeting string."""
    return f"{greeting}, {name}!"


def summarize_scores(*scores: int, **metadata: str) -> dict:
    """Accept variable positional and keyword arguments."""
    avg = sum(scores) / len(scores) if scores else 0.0
    return {"count": len(scores), "average": round(avg, 2), "metadata": metadata}


def functions_demo() -> None:
    print("\n=== 4. Functions ===")
    print(greet("Musab"))
    print(greet("Musab", greeting="Welcome"))

    summary = summarize_scores(80, 90, 95, course="Python", term="Fall")
    print(f"Summary: {summary}")

    # Lambda function used as a sort key
    items = [("keyboard", 3500), ("mouse", 1500), ("laptop", 50000)]
    sorted_by_price = sorted(items, key=lambda item: item[1])
    print(f"Sorted by price: {sorted_by_price}")


if __name__ == "__main__":
    basic_concepts_demo()
    data_structures_demo()
    control_flow_demo(score=88)
    functions_demo()
