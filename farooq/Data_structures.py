"""Examples of manipulating Python's built-in and standard-library data structures.

Run this file directly to see each example. In everyday Python, prefer these
ready-made structures over implementing your own from scratch.
"""

from array import array
from collections import Counter, defaultdict, deque
import heapq


def list_examples():
	print("\n1. List (resizable array)")
	numbers = [10, 20, 30]
	numbers.append(40)                 # Add one item at the end
	numbers.extend([50, 60])            # Add several items
	numbers.insert(1, 15)               # Insert at an index
	print("after adding:", numbers)
	print("first:", numbers[0], "last:", numbers[-1])
	print("slice [1:4]:", numbers[1:4])
	numbers[0] = 5                     # Change an item by index
	numbers.remove(30)                 # Remove the first matching value
	last_item = numbers.pop()          # Remove and return the last item
	print("after changes:", numbers, "popped:", last_item)
	print("contains 20:", 20 in numbers, "index of 20:", numbers.index(20))
	print("squared values:", [number ** 2 for number in numbers])
	numbers.sort()                     # Sort the existing list
	print("sorted:", numbers, "length:", len(numbers))


def array_examples():
	print("\n2. array.array (typed numeric array)")
	values = array("i", [1, 2, 3])    # 'i' means signed integer
	values.append(4)
	values.extend([5, 6])
	values[0] = 10
	print("values:", values.tolist())
	print("first:", values[0], "slice:", values[1:4].tolist())
	values.remove(3)
	print("after removing 3:", values.tolist(), "popped:", values.pop())


def tuple_examples():
	print("\n3. Tuple (ordered, immutable sequence)")
	point = (4, 7)
	x, y = point                       # Unpack values into variables
	print("point:", point, "x:", x, "y:", y)
	print("first:", point[0], "slice:", point[:1], "length:", len(point))
	coordinates = point + (9, 12)      # Create a new tuple; the original is unchanged
	print("combined:", coordinates, "count of 4:", coordinates.count(4))
	print("index of 7:", coordinates.index(7))


def dictionary_examples():
	print("\n4. Dictionary (key-value mapping)")
	student = {"name": "Amina", "age": 20}
	student["course"] = "Python"     # Add a new key-value pair
	student["age"] = 21               # Update a value
	print("name:", student["name"], "missing key:", student.get("grade", "not set"))
	print("keys:", list(student.keys()))
	print("values:", list(student.values()))
	for key, value in student.items():
		print(key, "->", value)
	student.update({"city": "Lahore", "age": 22})
	removed_course = student.pop("course")
	print("after update:", student, "removed:", removed_course)
	print("comprehension:", {number: number ** 2 for number in range(1, 4)})


def set_examples():
	print("\n5. Set (unique values, no fixed order)")
	first = {1, 2, 2, 3}               # Duplicate 2 is stored only once
	first.add(4)
	first.update([5, 6])
	first.discard(99)                  # Safe if the value is absent
	second = {3, 4, 5, 7}
	print("unique values:", sorted(first))
	print("contains 3:", 3 in first)
	print("union:", sorted(first | second))
	print("intersection:", sorted(first & second))
	print("difference:", sorted(first - second))
	print("symmetric difference:", sorted(first ^ second))
	first.remove(6)                    # remove raises KeyError if absent
	fixed = frozenset([1, 2, 3])       # Immutable set
	print("after remove:", sorted(first), "frozenset:", fixed)


def deque_examples():
	print("\n6. deque (fast additions/removals at both ends)")
	tasks = deque(["write", "test"])
	tasks.append("review")
	tasks.appendleft("plan")
	print("tasks:", list(tasks))
	print("next:", tasks.popleft())
	print("last:", tasks.pop())
	tasks.rotate(1)                    # Move rightmost item to the left
	print("after rotate:", list(tasks))


def counting_examples():
	print("\n7. Counter and defaultdict")
	letters = Counter("mississippi")
	print("letter counts:", letters)
	print("most common:", letters.most_common(2))
	letters.update("!i")
	print("count of i after update:", letters["i"])

	groups = defaultdict(list)        # Missing keys start with an empty list
	groups["fruit"].append("apple")
	groups["fruit"].append("pear")
	groups["vegetable"].append("carrot")
	print("grouped items:", dict(groups))


def heap_examples():
	print("\n8. heapq (min-priority queue using a list)")
	priorities = [7, 2, 5]
	heapq.heapify(priorities)          # Rearrange list into a min-heap
	heapq.heappush(priorities, 1)
	print("smallest:", priorities[0])
	print("removed smallest:", heapq.heappop(priorities))
	print("remaining in heap order:", priorities)
	print("two smallest:", heapq.nsmallest(2, priorities))


def main():
	list_examples()
	array_examples()
	tuple_examples()
	dictionary_examples()
	set_examples()
	deque_examples()
	counting_examples()
	heap_examples()


if __name__ == "__main__":
	main()
