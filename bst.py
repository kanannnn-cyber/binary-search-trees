class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def insert(root, key):
    if root is None:
        return Node(key)

    if key < root.key:
        root.left = insert(root.left, key)
    elif key > root.key:
        root.right = insert(root.right, key)
    return root


def search(root, key):
    if root is None:
        return False
    if key == root.key:
        return True
    if key < root.key:
        return search(root.left, key)
    return search(root.right, key)


def delete(root, key):
    if root is None:
        return None

    if key < root.key:
        root.left = delete(root.left, key)
        return root
    if key > root.key:
        root.right = delete(root.right, key)
        return root

    if root.left is None:
        return root.right
    if root.right is None:
        return root.left

    successor = root.right
    while successor.left is not None:
        successor = successor.left
    root.key = successor.key
    root.right = delete(root.right, successor.key)
    return root


def inorder(root):
    keys = []

    def visit(node):
        if node is not None:
            visit(node.left)
            keys.append(node.key)
            visit(node.right)

    visit(root)
    return keys


if __name__ == "__main__":
    root = None
    values = [8, 3, 10, 1, 6, 14, 4]
    for value in values:
        root = insert(root, value)

    print("Inserted", values)
    print("In order", inorder(root))
    print("Search 6", search(root, 6))
    print("Search 7", search(root, 7))

    for key in [1, 10, 8]:
        root = delete(root, key)
        print("After deleting", key, inorder(root))
