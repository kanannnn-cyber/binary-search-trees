// AI-assisted reference code for the interactive tree lab.

(() => {
  "use strict"

  function node(key, left = null, right = null) {
    return Object.freeze({ key, left, right })
  }

  // Copy the path to the changed node and share the untouched subtrees.
  function replace(root, key, replacement) {
    if (root === null || root.key === key) return replacement

    if (key < root.key) {
      return node(root.key, replace(root.left, key, replacement), root.right)
    }

    return node(root.key, root.left, replace(root.right, key, replacement))
  }

  function trace() {
    const steps = []
    const visited = []

    return {
      steps,
      visit(key) {
        visited.push(key)
      },
      record(root, active, message) {
        steps.push({ root, active, visited: [...visited], message })
      }
    }
  }

  // The same comparison rule finds a key or the empty spot for a new key.
  function locate(root, key, history) {
    let current = root
    let parent = null
    let direction = ""

    while (current !== null) {
      history.visit(current.key)
      if (key === current.key) break

      parent = current
      const goesLeft = key < current.key
      direction = goesLeft ? "left" : "right"
      const comparison = goesLeft ? "less" : "greater"
      history.record(root, [current.key],
        `${key} is ${comparison} than ${current.key}. Follow the ${direction} branch.`)
      current = current[direction]
    }

    return { current, parent, direction }
  }

  function insert(root, key) {
    const history = trace()
    const { current, parent, direction } = locate(root, key, history)

    if (current !== null) {
      history.record(root, [key], `${key} is already in the tree. Each key is stored once.`)
      return history.steps
    }

    const updated = replace(root, key, node(key))
    const message = parent === null
      ? `The tree is empty. Insert ${key} as the root.`
      : `The ${direction} child of ${parent.key} is empty. Insert ${key} there.`
    history.record(updated, [key], message)
    return history.steps
  }

  function search(root, key) {
    const history = trace()
    const { current, parent, direction } = locate(root, key, history)

    if (current !== null) {
      history.record(root, [key], `Found ${key}. The current node has the key we searched for.`)
    } else {
      const message = parent === null
        ? `The tree is empty. ${key} is absent.`
        : `The ${direction} child of ${parent.key} is empty. ${key} is absent.`
      history.record(root, parent === null ? [] : [parent.key], message)
    }

    return history.steps
  }

  function remove(root, key) {
    const history = trace()
    const { current, parent } = locate(root, key, history)

    if (current === null) {
      history.record(root, parent === null ? [] : [parent.key], `Reached an empty spot. ${key} is absent.`)
      return history.steps
    }

    if (current.left === null && current.right === null) {
      history.record(root, [key], `${key} is a leaf. It has no children.`)
      history.record(replace(root, key, null), [], `Delete ${key} and leave its position empty.`)
      return history.steps
    }

    if (current.left === null || current.right === null) {
      const child = current.left ?? current.right
      history.record(root, [key, child.key], `${key} has one child, ${child.key}.`)
      history.record(replace(root, key, child), [child.key],
        `Move ${child.key} and its subtree into the position of ${key}.`)
      return history.steps
    }

    history.record(root, [key], `${key} has two children. Find the smallest key in its right subtree.`)
    let successor = current.right
    while (successor.left !== null) {
      history.visit(successor.key)
      history.record(root, [successor.key], `At ${successor.key}, follow the left branch to find a smaller key.`)
      successor = successor.left
    }

    history.visit(successor.key)
    history.record(root, [key, successor.key],
      `${successor.key} has no left child. It is the successor of ${key}.`)
    const updatedRight = replace(current.right, successor.key, successor.right)
    const replacement = node(successor.key, current.left, updatedRight)
    history.record(replace(root, key, replacement), [successor.key],
      `Replace ${key} with ${successor.key}, then remove ${successor.key} from its old position.`)
    return history.steps
  }

  function build(values) {
    let root = null
    for (const key of values) {
      const steps = insert(root, key)
      root = steps[steps.length - 1].root
    }
    return root
  }

  function stats(root) {
    if (root === null) return { size: 0, height: 0 }

    const left = stats(root.left)
    const right = stats(root.right)
    return {
      size: 1 + left.size + right.size,
      height: 1 + Math.max(left.height, right.height)
    }
  }

  window.BSTEngine = Object.freeze({ insert, search, remove, build, stats })
})()

;

window.BST_PYTHON = 

"# AI-assisted study reference for binary search trees.\n# Use this example to understand the algorithm and write your own submission.\n\n\nclass Node:\n    def __init__(self, key):\n        self.key = key\n        self.left = None\n        self.right = None\n\n\ndef insert(root, key):\n    \"\"\"Insert a key and return the root of the updated subtree.\"\"\"\n    if root is None:\n        return Node(key)\n\n    if key < root.key:\n        root.left = insert(root.left, key)\n    elif key > root.key:\n        root.right = insert(root.right, key)\n    # An equal key is already in the tree. Leave it in place.\n    return root\n\n\ndef search(root, key):\n    \"\"\"Return True if the key is in the tree.\"\"\"\n    if root is None:\n        return False\n    if key == root.key:\n        return True\n    if key < root.key:\n        return search(root.left, key)\n    return search(root.right, key)\n\n\ndef delete(root, key):\n    \"\"\"Delete a key if present and return the root of the updated subtree.\"\"\"\n    if root is None:\n        return None\n\n    if key < root.key:\n        root.left = delete(root.left, key)\n    elif key > root.key:\n        root.right = delete(root.right, key)\n    else:\n        # Case 1. A leaf has no children, so its link becomes None.\n        if root.left is None and root.right is None:\n            return None\n\n        # Case 2. The single child takes the deleted node's place.\n        if root.left is None:\n            return root.right\n        if root.right is None:\n            return root.left\n\n        # Case 3. Find the successor, the smallest key in the right subtree.\n        successor = root.right\n        while successor.left is not None:\n            successor = successor.left\n\n        # Copy that key here and remove its original occurrence.\n        root.key = successor.key\n        root.right = delete(root.right, successor.key)\n\n    return root\n\n\ndef inorder(root):\n    \"\"\"Collect the keys in ascending order.\"\"\"\n    keys = []\n\n    def visit(node):\n        if node is not None:\n            visit(node.left)\n            keys.append(node.key)\n            visit(node.right)\n\n    visit(root)\n    return keys\n\n\nif __name__ == \"__main__\":\n    root = None\n    values = [8, 3, 10, 1, 6, 14, 4]\n    for value in values:\n        root = insert(root, value)\n\n    print(\"Inserted\", values)\n    print(\"In order\", inorder(root))\n    print(\"Search 6\", search(root, 6))\n    print(\"Search 7\", search(root, 7))\n\n    for key in [1, 10, 8]:\n        root = delete(root, key)\n        print(\"After deleting\", key, inorder(root))\n"

;

{
  "use strict"

  const { insert, search, remove, build, stats } = window.BSTEngine
  const $ = (id) => document.getElementById(id)
  const exampleKeys = [8, 3, 10, 1, 6, 14, 4]
  const sortedKeys = [...exampleKeys].sort((a, b) => a - b)
  const operations = { insert, search, remove }
  const labels = { insert: "Insert", search: "Search for", remove: "Delete" }
  const treeViewport = $("lab-tree").parentElement
  const labCanvas = $("lab-tree")
  const input = $("key-input")
  const maxKeys = 32

  function step(root, message) {
    return { root, active: [], visited: [], message }
  }

  const workedSteps = [{ ...step(null, "Start with an empty tree. Select Next step to insert 8 at the root."), item: -1, inserted: 0 }]
  let exampleRoot = null
  exampleKeys.forEach((key, item) => {
    const trace = insert(exampleRoot, key)
    trace.forEach((frame, index) => {
      const done = index === trace.length - 1
      workedSteps.push({ ...frame, item, inserted: done ? item + 1 : item })
    })
    exampleRoot = trace[trace.length - 1].root
  })
  const sortedRoot = build(sortedKeys)
  let shuffledKeys = [...exampleKeys]
  let shuffledRoot = exampleRoot
  let timeline = workedSteps
  let title = "Worked example"
  let position = 0

  const chips = exampleKeys.map((key) => {
    const chip = document.createElement("span")
    chip.textContent = key
    $("sequence").append(chip)
    return chip
  })

  const palettes = {
    dark: { edge: "#648576", path: "#a0df80", fill: "#254339", outline: "#83a18d", visited: "#365c3c", current: "#b8f679", text: "#f0f7eb", currentText: "#11271c", empty: "#b7d0bd" },
    light: { edge: "#83a693", path: "#4e874b", fill: "#e5f1df", outline: "#658c71", visited: "#d7eccd", current: "#396b46", text: "#193c27", currentText: "#fff", empty: "#405e48" }
  }

  function drawTree(canvas, frame, width, height, { theme = "dark", radius = 19, depthGap = 53 } = {}) {
    const context = canvas.getContext("2d")
    if (!context || width < 1 || height < 1) return
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    context.scale(pixelRatio, pixelRatio)
    const color = palettes[theme]
    const { root, active, visited } = frame
    if (!root) {
      const x = width / 2
      const y = height / 2 - 16
      context.strokeStyle = color.outline
      context.lineWidth = 1.5
      context.setLineDash([4, 4])
      context.beginPath()
      context.arc(x, y, 20, 0, Math.PI * 2)
      context.stroke()
      context.setLineDash([])
      context.fillStyle = color.empty
      context.textAlign = "center"
      context.font = "22px system-ui, sans-serif"
      context.fillText("+", x, y + 7)
      context.font = "600 14px system-ui, sans-serif"
      context.fillText("Empty tree", x, y + 49)
      return
    }

    const ordered = []
    let depthCount = 0
    function layout(node, depth) {
      if (!node) return
      layout(node.left, depth + 1)
      ordered.push({ node, depth })
      depthCount = Math.max(depthCount, depth + 1)
      layout(node.right, depth + 1)
    }
    layout(root, 0)
    const count = ordered.length
    const padding = radius + 11
    const verticalGap = depthCount === 1 ? 0 : Math.min(depthGap, (height - 2 * padding) / (depthCount - 1))
    const top = (height - verticalGap * (depthCount - 1)) / 2
    const span = Math.min(width - 2 * padding, (count - 1) * 68)
    const left = (width - span) / 2
    const points = new Map()
    ordered.forEach(({ node, depth }, index) => {
      points.set(node, { x: count === 1 ? width / 2 : left + span * index / (count - 1), y: top + depth * verticalGap })
    })

    const current = new Set(active)
    const onPath = new Set([...active, ...visited])
    for (const { node } of ordered) {
      const origin = points.get(node)
      for (const child of [node.left, node.right]) {
        if (!child) continue
        const destination = points.get(child)
        const highlighted = onPath.has(node.key) && onPath.has(child.key)
        context.strokeStyle = highlighted ? color.path : color.edge
        context.lineWidth = highlighted ? 2.5 : 1.3
        context.beginPath()
        context.moveTo(origin.x, origin.y)
        context.lineTo(destination.x, destination.y)
        context.stroke()
      }
    }

    context.textAlign = "center"
    context.textBaseline = "middle"
    context.font = `700 ${radius <= 15 ? 12 : 14}px system-ui, sans-serif`
    for (const { node } of ordered) {
      const { x, y } = points.get(node)
      const selected = current.has(node.key)
      const travelled = onPath.has(node.key)
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fillStyle = selected ? color.current : travelled ? color.visited : color.fill
      context.fill()
      context.lineWidth = travelled ? 2 : 1.2
      context.strokeStyle = travelled ? color.path : color.outline
      context.stroke()
      context.fillStyle = selected ? color.currentText : color.text
      context.fillText(node.key, x, y + 1)
    }
  }

  function accessibleTree(root) {
    if (!root) return "The tree is empty."
    const descriptions = [`Root ${root.key}.`]
    const pending = [root]
    while (pending.length) {
      const node = pending.shift()
      const children = []
      if (node.left) {
        children.push(`left child ${node.left.key}`)
        pending.push(node.left)
      }
      if (node.right) {
        children.push(`right child ${node.right.key}`)
        pending.push(node.right)
      }
      if (children.length) descriptions.push(`Node ${node.key} has ${children.join(" and ")}.`)
    }
    return descriptions.join(" ")
  }

  function drawLab() {
    const frame = timeline[position]
    const { size, height } = stats(frame.root)
    const width = Math.max(treeViewport.clientWidth, size * 39 + 28)
    const canvasHeight = Math.max(treeViewport.clientHeight, height * 46 + 20)
    labCanvas.style.width = `${width}px`
    labCanvas.style.height = `${canvasHeight}px`
    drawTree(labCanvas, frame, width, canvasHeight)
  }

  function renderLab() {
    const frame = timeline[position]
    $("trace-state").textContent = timeline === workedSteps
      ? `${title} · Step ${position} of ${timeline.length - 1}`
      : timeline.length > 1 ? `${title} · Step ${position + 1} of ${timeline.length}` : title
    $("trace-message").textContent = frame.message
    $("previous-step").disabled = position === 0
    $("next-step").disabled = position === timeline.length - 1
    const data = stats(frame.root)
    $("tree-size").textContent = data.size
    $("tree-height").textContent = data.height
    labCanvas.setAttribute("aria-label", accessibleTree(frame.root))
    chips.forEach((chip, item) => {
      chip.classList.toggle("inserted", Number.isInteger(frame.inserted) && item < frame.inserted)
      chip.classList.toggle("in-progress", item === frame.item)
      if (item === frame.item) chip.setAttribute("aria-current", "step")
      else chip.removeAttribute("aria-current")
    })
    drawLab()
  }

  function setTimeline(frames, name) {
    timeline = frames
    title = name
    position = 0
    treeViewport.scrollTo(0, 0)
    renderLab()
  }

  function hideError() {
    $("key-error").hidden = true
    input.removeAttribute("aria-invalid")
  }

  function keyError(message) {
    $("key-error").textContent = message
    $("key-error").hidden = false
    input.setAttribute("aria-invalid", "true")
    input.focus()
  }

  function perform(operation) {
    const key = input.valueAsNumber
    if (!Number.isInteger(key) || key < -999 || key > 999) {
      keyError("Enter a whole number from −999 to 999.")
      return
    }
    const root = timeline[position].root
    const frames = operations[operation](root, key)
    if (operation === "insert" && stats(frames[frames.length - 1].root).size > maxKeys) {
      keyError(`The lab displays up to ${maxKeys} keys. Delete one before adding another.`)
      return
    }
    hideError()
    setTimeline(frames, `${labels[operation]} ${key}`)
  }

  $("previous-step").addEventListener("click", () => {
    position -= 1
    renderLab()
    if (position === 0) $("next-step").focus()
  })
  $("next-step").addEventListener("click", () => {
    position += 1
    renderLab()
    if (position === timeline.length - 1) $("previous-step").focus()
  })
  $("restart-example").addEventListener("click", () => {
    hideError()
    setTimeline(workedSteps, "Worked example")
  })
  $("load-example").addEventListener("click", () => {
    hideError()
    const loaded = { ...step(exampleRoot, "The seven-key example is ready. Try an operation below."), inserted: exampleKeys.length }
    setTimeline([loaded], "Finished example")
  })
  $("clear-tree").addEventListener("click", () => {
    hideError()
    setTimeline([step(null, "The tree is empty. Insert a key to create the root.")], "Custom tree")
  })
  input.addEventListener("input", hideError)
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") perform("insert")
  })
  document.querySelectorAll("[data-operation]").forEach((button) => {
    button.addEventListener("click", () => perform(button.dataset.operation))
  })
  document.querySelectorAll("[data-delete-example]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = Number(button.dataset.deleteExample)
      input.value = key
      hideError()
      setTimeline(remove(exampleRoot, key), `Delete ${key} · Example`)
      $("next-step").focus({ preventScroll: true })
      $("lab").scrollIntoView()
    })
  })

  function drawHero() {
    const canvas = $("hero-tree")
    drawTree(canvas, { root: exampleRoot, active: [6], visited: [8, 3] }, canvas.clientWidth, canvas.clientHeight, { radius: 18, depthGap: 55 })
  }

  function drawBalance() {
    for (const [id, root] of [["sorted-tree", sortedRoot], ["shuffled-tree", shuffledRoot]]) {
      const canvas = $(id)
      drawTree(canvas, { root, active: [], visited: [] }, canvas.clientWidth, canvas.clientHeight, { theme: "light", radius: 12, depthGap: 42 })
    }
  }

  function renderBalance() {
    const sortedHeight = stats(sortedRoot).height
    const shuffledHeight = stats(shuffledRoot).height
    $("shuffled-sequence").textContent = shuffledKeys.join(", ")
    $("shuffled-height").textContent = `${shuffledHeight} levels`
    $("shuffled-tree").setAttribute("aria-label", accessibleTree(shuffledRoot))
    $("sorted-tree").setAttribute("aria-label", accessibleTree(sortedRoot))
    $("balance-summary").textContent = `The deepest search takes ${sortedHeight} comparisons in the sorted tree and ${shuffledHeight} in this shuffled tree.`
    drawBalance()
  }

  $("shuffle").addEventListener("click", () => {
    const previous = shuffledKeys.join()
    do {
      shuffledKeys = [...exampleKeys]
      for (let index = shuffledKeys.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1))
        const key = shuffledKeys[index]
        shuffledKeys[index] = shuffledKeys[swap]
        shuffledKeys[swap] = key
      }
    } while (shuffledKeys.join() === previous)
    shuffledRoot = build(shuffledKeys)
    renderBalance()
  })

  const questions = [
    { question: "At node 8, where do you look for 6?", options: ["In the left subtree", "In the right subtree", "In both subtrees"], right: 0, why: "6 is smaller than 8, so the ordering rule puts it on the left." },
    { question: "How do you delete a node with one child?", options: ["Remove the node and its child", "Move its child into the node’s place", "Replace it with the tree’s largest key"], right: 1, why: "The child takes the node’s place and keeps its own descendants." },
    { question: "What is the in-order successor of 8 in the original seven-key example?", options: ["6", "14", "10"], right: 2, why: "10 is the smallest key in 8’s right subtree." },
    { question: "What happens when an empty BST receives distinct keys in ascending order?", options: ["It becomes a chain going right", "It becomes a chain going left", "It automatically balances itself"], right: 0, why: "Each next key is larger than every key so far, so it becomes the right child of the last node." }
  ]

  const answers = new Array(questions.length).fill(null)
  const quizCards = []

  function renderScore() {
    const correct = answers.filter((value, index) => value === questions[index].right).length
    $("quiz-score").textContent = `${correct} of ${questions.length} correct`
  }

  questions.forEach(({ question, options, right, why }, index) => {
    const card = document.createElement("article")
    card.className = "quiz-card"
    const heading = document.createElement("h3")
    heading.textContent = question
    heading.id = `question-${index + 1}`
    card.setAttribute("aria-labelledby", heading.id)
    const choices = document.createElement("div")
    choices.className = "quiz-options"
    const feedback = document.createElement("p")
    feedback.className = "quiz-feedback"
    feedback.setAttribute("aria-live", "polite")
    options.forEach((answer, choice) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "quiz-option"
      button.textContent = answer
      button.setAttribute("aria-pressed", "false")
      button.addEventListener("click", () => {
        for (const other of choices.children) {
          delete other.dataset.state
          other.setAttribute("aria-pressed", "false")
        }
        const correct = choice === right
        answers[index] = choice
        button.dataset.state = correct ? "correct" : "incorrect"
        button.setAttribute("aria-pressed", "true")
        feedback.dataset.state = button.dataset.state
        feedback.textContent = `${correct ? "Correct." : "Try again."} ${why}`
        renderScore()
      })
      choices.append(button)
    })
    card.append(heading, choices, feedback)
    quizCards.push({ choices, feedback })
    $("quiz-list").append(card)
  })

  $("reset-quiz").addEventListener("click", () => {
    answers.fill(null)
    quizCards.forEach(({ choices, feedback }) => {
      for (const button of choices.children) {
        delete button.dataset.state
        button.setAttribute("aria-pressed", "false")
      }
      delete feedback.dataset.state
      feedback.textContent = ""
    })
    renderScore()
  })

  const python = window.BST_PYTHON.trimEnd()
  const pythonView = $("python-code")
  pythonView.textContent = ""
  const tokenPattern = /(#.*)|("[^"]*"|'[^']*')|\b(class|def|if|elif|else|for|in|is|not|and|while|return|None|True|False)\b|\b(\d+)\b/g
  const tokenTypes = ["comment", "string", "keyword", "number"]
  python.split("\n").forEach((line, index) => {
    const row = document.createElement("span")
    row.className = "code-line"
    row.dataset.line = index + 1
    let start = 0
    for (const match of line.matchAll(tokenPattern)) {
      row.append(line.slice(start, match.index))
      const token = document.createElement("span")
      token.className = `syntax-${tokenTypes[match.slice(1).findIndex(Boolean)]}`
      token.textContent = match[0]
      row.append(token)
      start = match.index + match[0].length
    }
    row.append(line.slice(start), "\n")
    pythonView.append(row)
  })
  const copyButton = $("copy-code")
  copyButton.hidden = !navigator.clipboard
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(`${python}\n`)
      copyButton.textContent = "Copied"
    } catch {
      const range = document.createRange()
      range.selectNodeContents(pythonView)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      copyButton.textContent = "Code selected"
    }
  })

  renderLab()
  drawHero()
  renderBalance()
  if (typeof ResizeObserver === "function") {
    const resize = new ResizeObserver(() => {
      drawHero()
      drawLab()
      drawBalance()
    })
    for (const container of [treeViewport, $("hero-tree").parentElement, $("sorted-tree").parentElement, $("shuffled-tree").parentElement]) {
      resize.observe(container)
    }
  } else {
    window.addEventListener("resize", () => {
      drawHero()
      drawLab()
      drawBalance()
    })
  }
}
