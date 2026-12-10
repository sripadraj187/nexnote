// ============================================================
// NoteAI — Comprehensive Demo Answers & Follow-up Simulator
// ============================================================

import { GenerateRequest, AIResponse } from "@/types/ai";
import { NotebookBlock, AnswerMode } from "@/types/notebook";
import { generateAutonomousAnswer } from "./autonomousEngine";

export function getDemoResponse(request: GenerateRequest): AIResponse {
  const q = request.question.toLowerCase();
  const normalizedQuestion = q.replace(/−/g, "-").replace(/²/g, "^2").replace(/\s/g, "");
  const mode = request.answerMode || "detailed";

  // 1. Follow-up: Check My Answer
  if (q.includes("check my answer") || q.includes("student answer:")) {
    return handleCheckAnswerDemo(request);
  }

  // 2. Follow-up: Practice Questions
  if (q.includes("practice question") || q.includes("practice me") || q.includes("create_practice")) {
    return handlePracticeQuestionsDemo(request);
  }

  // 3. Follow-up: Flashcards
  if (q.includes("flashcard") || q.includes("create_flashcards")) {
    return handleFlashcardsDemo(request);
  }

  // 4. Follow-up: Add Diagram
  if (q.includes("add a diagram") || q.includes("add_diagram") || q.includes("diagram block")) {
    return handleAddDiagramDemo(request);
  }

  // 5. Follow-up: Add Graph
  if (q.includes("add a graph") || q.includes("add_graph") || q.includes("graph block")) {
    return handleAddGraphDemo(request);
  }

  // 6. Follow-up: Add Table / Comparison
  if (q.includes("add a table") || q.includes("add_table") || q.includes("comparison table")) {
    return handleAddTableDemo(request);
  }

  // 7. Follow-up: Alternative Method
  if (q.includes("alternative method") || q.includes("another method") || q.includes("another_method")) {
    return handleAnotherMethodDemo(request);
  }

  // 8. Follow-up: Simplify
  if (q.includes("more simply") || q.includes("simpler") || q.includes("simplify")) {
    return handleSimplifyDemo(request);
  }

  // ── Subject Demos ──────────────────────────────────────────

  // Mathematics: Quadratic Equation or Linear Equation
  if (
    normalizedQuestion.includes("x^2-5x+6=0") ||
    normalizedQuestion.includes("x^2-5x+6") ||
    normalizedQuestion.includes("quadratic") ||
    request.subject === "mathematics"
  ) {
    return mathDemo(mode);
  }

  // Physics: Kirchhoff's Laws or Newton's 2nd Law
  if (
    q.includes("kirchhoff") ||
    q.includes("kcl") ||
    q.includes("kvl") ||
    q.includes("circuit") ||
    q.includes("force") ||
    request.subject === "physics"
  ) {
    return physicsDemo(mode);
  }

  // Biology: Photosynthesis or Cell
  if (
    q.includes("photosynthesis") ||
    q.includes("chloroplast") ||
    q.includes("calvin") ||
    q.includes("cell") ||
    request.subject === "biology"
  ) {
    return biologyDemo(mode);
  }

  // Computer Science: Binary Search or Trees
  if (
    q.includes("binary search") ||
    q.includes("binarysearch") ||
    q.includes("algorithm") ||
    q.includes("tree") ||
    request.subject === "computer_science"
  ) {
    return csDemo(mode);
  }

  // Chemistry: Haber Process, Water, Benzene
  if (
    q.includes("haber") ||
    q.includes("reaction") ||
    q.includes("benzene") ||
    q.includes("chemical") ||
    request.subject === "chemistry"
  ) {
    return chemistryDemo(mode);
  }

  // Economics: Supply and Demand
  if (
    q.includes("demand") ||
    q.includes("supply") ||
    q.includes("equilibrium") ||
    request.subject === "economics"
  ) {
    return economicsDemo(mode);
  }

  // History: Industrial Revolution
  if (
    q.includes("revolution") ||
    q.includes("war") ||
    q.includes("history") ||
    request.subject === "history"
  ) {
    return historyDemo(mode);
  }

  return generateAutonomousAnswer(request);
}

// ────────────────────────────────────────────────────────────
// MATHEMATICS DEMO (Mode-Aware)
// ───────────────────────────────────────────────────────────
function mathDemo(mode: AnswerMode): AIResponse {
  if (mode === "5_mark") {
    return {
      subject: "mathematics",
      title: "Solving Quadratic Equation x² − 5x + 6 = 0 (5-Mark Exam Model)",
      answerMode: "5_mark",
      isDemo: true,
      blocks: [
        {
          type: "callout",
          variant: "important",
          title: "Exam Objective",
          text: "Find the roots of the second-degree polynomial equation x² − 5x + 6 = 0.",
        },
        {
          type: "subheading",
          text: "1. Identification of Standard Coefficients",
        },
        {
          type: "paragraph",
          text: "Compare with standard quadratic form ax² + bx + c = 0:",
        },
        {
          type: "given",
          variables: [
            { symbol: "a", value: "1" },
            { symbol: "b", value: "−5" },
            { symbol: "c", value: "6" },
          ],
        },
        {
          type: "subheading",
          text: "2. Discriminant Calculation",
        },
        {
          type: "math",
          latex: "\\Delta = b^2 - 4ac = (-5)^2 - 4(1)(6) = 25 - 24 = 1",
          display: true,
        },
        {
          type: "paragraph",
          text: "Since Δ = 1 > 0, the equation has two distinct real roots.",
        },
        {
          type: "subheading",
          text: "3. Applying the Quadratic Formula",
        },
        {
          type: "formula",
          name: "Quadratic Formula",
          latex: "x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}",
        },
        {
          type: "math",
          latex: "x = \\frac{-(-5) \\pm \\sqrt{1}}{2(1)} = \\frac{5 \\pm 1}{2}",
          display: true,
        },
        {
          type: "subheading",
          text: "4. Calculating the Distinct Roots",
        },
        {
          type: "math",
          latex: "x_1 = \\frac{5 + 1}{2} = 3, \\quad x_2 = \\frac{5 - 1}{2} = 2",
          display: true,
        },
        {
          type: "subheading",
          text: "5. Verification",
        },
        {
          type: "paragraph",
          text: "Substitute x = 3: (3)² − 5(3) + 6 = 9 − 15 + 6 = 0 ✓. Substitute x = 2: (2)² − 5(2) + 6 = 4 − 10 + 6 = 0 ✓.",
        },
        {
          type: "final_answer",
          latex: "x = 2, \\, 3",
          text: "The real roots of the quadratic equation are x = 2 and x = 3.",
          estimatedMarks: 5,
        },
      ],
    };
  }

  if (mode === "1_mark" || mode === "short") {
    return {
      subject: "mathematics",
      title: "Quadratic Equation Roots",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "paragraph",
          text: "For the quadratic equation x² − 5x + 6 = 0, factoring yields (x − 2)(x − 3) = 0.",
        },
        {
          type: "math",
          latex: "x^2 - 5x + 6 = (x - 2)(x - 3) = 0 \\implies x = 2, \\, 3",
          display: true,
        },
        {
          type: "final_answer",
          latex: "x = 2, \\, 3",
          estimatedMarks: 1,
        },
      ],
    };
  }

  // Detailed / Concept / Step-by-Step
  const blocks: NotebookBlock[] = [
    {
      type: "callout",
      variant: "info",
      title: "Analytical Approach",
      text: "We demonstrate both the Quadratic Formula and the Factorisation method.",
    },
    {
      type: "paragraph",
      text: "Given the equation:",
    },
    {
      type: "math",
      latex: "x^2 - 5x + 6 = 0",
      display: true,
    },
    {
      type: "subheading",
      text: "Comparing with standard quadratic form",
    },
    {
      type: "math",
      latex: "ax^2 + bx + c = 0",
      display: true,
    },
    {
      type: "given",
      variables: [
        { symbol: "a", value: "1" },
        { symbol: "b", value: "−5" },
        { symbol: "c", value: "6" },
      ],
    },
    {
      type: "step",
      number: 1,
      title: "Apply the Quadratic Formula",
      content: [
        {
          type: "formula",
          name: "Quadratic Formula",
          latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
        },
        {
          type: "paragraph",
          text: "Substituting coefficients a = 1, b = −5, c = 6:",
        },
        {
          type: "math",
          latex: "x = \\frac{-(-5) \\pm \\sqrt{(-5)^2 - 4(1)(6)}}{2(1)}",
          display: true,
        },
        {
          type: "math",
          latex: "x = \\frac{5 \\pm \\sqrt{25 - 24}}{2} = \\frac{5 \\pm \\sqrt{1}}{2} = \\frac{5 \\pm 1}{2}",
          display: true,
        },
      ],
    },
    {
      type: "step",
      number: 2,
      title: "Calculate the Two Roots",
      content: [
        {
          type: "paragraph",
          text: "Case 1: Addition (+ sign)",
        },
        {
          type: "math",
          latex: "x_1 = \\frac{5 + 1}{2} = \\frac{6}{2} = 3",
          display: true,
        },
        {
          type: "paragraph",
          text: "Case 2: Subtraction (− sign)",
        },
        {
          type: "math",
          latex: "x_2 = \\frac{5 - 1}{2} = \\frac{4}{2} = 2",
          display: true,
        },
      ],
    },
    {
      type: "step",
      number: 3,
      title: "Alternative Factorisation Method",
      content: [
        {
          type: "paragraph",
          text: "Find two numbers whose product is 6 and sum is −5: (−2) and (−3).",
        },
        {
          type: "math",
          latex: "x^2 - 5x + 6 = (x - 2)(x - 3) = 0",
          display: true,
        },
        {
          type: "paragraph",
          text: "Setting each factor to zero: x − 2 = 0 ⟹ x = 2; and x − 3 = 0 ⟹ x = 3.",
        },
      ],
    },
    {
      type: "key_takeaway",
      points: [
        "Discriminant Δ = b² − 4ac = 1 > 0 confirms two distinct real roots.",
        "Factorisation (x − 2)(x − 3) = 0 is faster when integer factors exist.",
        "Both roots satisfy the original equation: (2)² − 5(2) + 6 = 0 and (3)² − 5(3) + 6 = 0.",
      ],
    },
    {
      type: "final_answer",
      latex: "x = 2, \\quad x = 3",
      text: "The solutions are x = 2 and x = 3.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "mathematics",
    title: "Solving Quadratic Equation: x² − 5x + 6 = 0",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// PHYSICS DEMO (Mode-Aware)
// ────────────────────────────────────────────────────────────
function physicsDemo(mode: AnswerMode): AIResponse {
  if (mode === "1_mark" || mode === "short") {
    return {
      subject: "physics",
      title: "Kirchhoff's Laws",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Kirchhoff's Current Law (KCL)",
          definition: "The algebraic sum of currents entering a node equals the sum of currents leaving (conservation of charge, ∑I = 0).",
        },
        {
          type: "definition",
          term: "Kirchhoff's Voltage Law (KVL)",
          definition: "The algebraic sum of all potential differences around any closed circuit loop is zero (conservation of energy, ∑V = 0).",
        },
        {
          type: "final_answer",
          text: "KCL represents conservation of charge; KVL represents conservation of energy.",
          estimatedMarks: 1,
        },
      ],
    };
  }

  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "Kirchhoff's Laws",
      definition: "Two fundamental circuit laws formulated by Gustav Kirchhoff governing conservation of charge and energy in electrical networks.",
    },
    {
      type: "subheading",
      text: "1. Kirchhoff's Current Law (KCL) — First Law",
    },
    {
      type: "formula",
      name: "Kirchhoff's Current Law",
      latex: "\\sum_{k=1}^{n} I_k = 0",
      description: "Conservation of electric charge at any junction node.",
    },
    {
      type: "paragraph",
      text: "At any electrical junction (node), the total current entering the junction must equal the total current leaving it.",
    },
    {
      type: "diagram",
      diagramType: "circuit_junction",
      title: "KCL / KVL Circuit Analysis",
      description: "Closed loop circuit verifying ∑V = 0 and ∑I = 0.",
    },
    {
      type: "subheading",
      text: "2. Kirchhoff's Voltage Law (KVL) — Second Law",
    },
    {
      type: "formula",
      name: "Kirchhoff's Voltage Law",
      latex: "\\sum_{k=1}^{n} V_k = 0",
      description: "Conservation of energy around any closed loop.",
    },
    {
      type: "given",
      variables: [
        { symbol: "V_battery", value: "12", unit: "V" },
        { symbol: "R_1", value: "4", unit: "Ω" },
        { symbol: "R_2", value: "2", unit: "Ω" },
      ],
    },
    {
      type: "to_find",
      variables: ["Current I", "Voltage drops V_1 and V_2"],
    },
    {
      type: "step",
      number: 1,
      title: "Loop Current Calculation",
      content: [
        {
          type: "math",
          latex: "V - I R_1 - I R_2 = 0 \\implies I = \\frac{V}{R_1 + R_2} = \\frac{12}{4 + 2} = 2 \\text{ A}",
          display: true,
        },
      ],
    },
    {
      type: "step",
      number: 2,
      title: "Verification of KVL",
      content: [
        {
          type: "math",
          latex: "12\\text{ V} - (2\\text{ A} \\times 4\\,\\Omega) - (2\\text{ A} \\times 2\\,\\Omega) = 12 - 8 - 4 = 0\\text{ V} \\quad \\checkmark",
          display: true,
        },
      ],
    },
    {
      type: "comparison",
      leftLabel: "KCL (Current Law)",
      rightLabel: "KVL (Voltage Law)",
      points: [
        { aspect: "Conservation Principle", left: "Conservation of Charge", right: "Conservation of Energy" },
        { aspect: "Applies To", left: "Junction / Node", right: "Closed Loop / Mesh" },
        { aspect: "Equation Form", left: "∑I_in = ∑I_out", right: "∑V_drops = ∑V_sources" },
      ],
    },
    {
      type: "key_takeaway",
      points: [
        "KCL governs junctions and arises from conservation of electric charge.",
        "KVL governs closed loops and arises from electrostatic conservation of energy.",
        "Together with Ohm's law, they form the complete foundation of network circuit analysis.",
      ],
    },
    {
      type: "final_answer",
      latex: "I = 2\\text{ A}, \\quad V_1 = 8\\text{ V}, \\quad V_2 = 4\\text{ V}",
      text: "Current in loop is 2 A; potential drops satisfy ∑V = 0.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "physics",
    title: "Kirchhoff's Laws (KCL & KVL) — Theory, Derivation & Circuit",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// BIOLOGY DEMO (Mode-Aware)
// ────────────────────────────────────────────────────────────
function biologyDemo(mode: AnswerMode): AIResponse {
  if (mode === "1_mark" || mode === "short") {
    return {
      subject: "biology",
      title: "Photosynthesis Overview",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Photosynthesis",
          definition: "The endothermic biological process by which green plants and certain organisms convert sunlight, water, and CO₂ into glucose and oxygen.",
        },
        {
          type: "chemical_equation",
          reactants: "6CO₂ + 6H₂O",
          products: "C₆H₁₂O₆ + 6O₂",
          conditions: "Sunlight & Chlorophyll",
          isBalanced: true,
        },
        {
          type: "final_answer",
          text: "Overall balanced equation: 6CO₂ + 6H₂O + light ⟶ C₆H₁₂O₆ + 6O₂.",
          estimatedMarks: 1,
        },
      ],
    };
  }

  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "Photosynthesis",
      definition: "An anabolic, endothermic biological process occurring in chloroplasts that converts solar energy into stable chemical energy stored in glucose molecules.",
    },
    {
      type: "subheading",
      text: "Overall Balanced Equation",
    },
    {
      type: "chemical_equation",
      reactants: "6CO₂ + 6H₂O",
      products: "C₆H₁₂O₆ + 6O₂",
      conditions: "Light Energy + Chlorophyll",
      isBalanced: true,
    },
    {
      type: "subheading",
      text: "Organelle of Photosynthesis: The Chloroplast",
    },
    {
      type: "diagram",
      diagramType: "chloroplast",
      title: "Structure of a Chloroplast",
      description: "Accurate biological diagram showing outer membrane, inner membrane, thylakoids, granum, and stroma.",
    },
    {
      type: "subheading",
      text: "Two Key Stages of Photosynthesis",
    },
    {
      type: "step",
      number: 1,
      title: "Light-Dependent Reactions (Thylakoid Membrane)",
      content: [
        {
          type: "bullet_list",
          items: [
            "Chlorophyll absorbs photons, exciting electrons in Photosystem II (P680) and Photosystem I (P700).",
            "Photolysis of water splits H₂O: 2H₂O ⟶ 4H⁺ + 4e⁻ + O₂ (releasing oxygen byproduct).",
            "Chemiosmosis drives ATP synthase to synthesize ATP from ADP + Pi.",
            "NADP⁺ reductase generates NADPH as an electron carrier.",
          ],
        },
      ],
    },
    {
      type: "step",
      number: 2,
      title: "Light-Independent Reactions / Calvin Cycle (Stroma)",
      content: [
        {
          type: "bullet_list",
          items: [
            "Carbon Fixation: Rubisco enzyme catalyzes fixation of CO₂ to 5-carbon RuBP, producing 3-PGA.",
            "Reduction: ATP and NADPH reduce 3-PGA into G3P (triose phosphate).",
            "Regeneration: RuBP is regenerated using ATP to sustain continuous CO₂ fixation.",
            "Net yield: 2 G3P molecules exit cycle to synthesize 1 glucose molecule (C₆H₁₂O₆).",
          ],
        },
      ],
    },
    {
      type: "table",
      headers: ["Stage", "Site", "Input", "Output"],
      rows: [
        ["Light Reactions", "Thylakoid Membrane", "H₂O, Light, NADP⁺, ADP", "O₂, NADPH, ATP"],
        ["Calvin Cycle", "Stroma", "CO₂, NADPH, ATP", "G3P (Glucose), NADP⁺, ADP"],
      ],
      caption: "Summary comparison of Light Reactions vs Calvin Cycle",
    },
    {
      type: "key_takeaway",
      points: [
        "Light reactions occur across thylakoid membranes; dark reactions (Calvin cycle) occur in the stroma.",
        "Water is the electron donor and oxygen source; CO₂ is the carbon source for glucose.",
        "Rubisco is the primary enzyme responsible for carbon fixation on Earth.",
      ],
    },
    {
      type: "final_answer",
      text: "Photosynthesis converts 6CO₂ and 6H₂O into 1 glucose molecule (C₆H₁₂O₆) and 6O₂ via light-dependent reactions in thylakoids and the Calvin cycle in stroma.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "biology",
    title: "Photosynthesis — Mechanism, Chloroplast Structure & Calvin Cycle",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// COMPUTER SCIENCE DEMO (Mode-Aware)
// ────────────────────────────────────────────────────────────
function csDemo(mode: AnswerMode): AIResponse {
  if (mode === "1_mark" || mode === "short") {
    return {
      subject: "computer_science",
      title: "Binary Search Summary",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Binary Search",
          definition: "A divide-and-conquer search algorithm that finds a target in an already-sorted array by repeatedly comparing with the middle element and halving the search space.",
        },
        {
          type: "final_answer",
          text: "Binary search runs in O(log n) time and O(1) auxiliary space on sorted arrays.",
          estimatedMarks: 1,
        },
      ],
    };
  }

  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "Binary Search",
      definition: "An efficient logarithmic search algorithm that operates on sorted arrays by repeatedly halving the search interval.",
    },
    {
      type: "callout",
      variant: "important",
      title: "Prerequisite Requirement",
      text: "The input array must be monotonic (sorted in ascending or descending order).",
    },
    {
      type: "diagram",
      diagramType: "binary_tree",
      title: "Binary Search Tree Traversal",
      description: "Visual trace of searching for key 7 in a sorted BST structure.",
    },
    {
      type: "code",
      language: "python",
      title: "Binary Search — Iterative Python Implementation",
      code: `def binary_search(arr: list[int], target: int) -> int:
    """
    Search for target in sorted array 'arr'.
    Returns index of target, or -1 if target is not present.
    Time Complexity: O(log n) | Space Complexity: O(1)
    """
    low = 0
    high = len(arr) - 1

    while low <= high:
        # Avoid potential integer overflow: low + (high - low) // 2
        mid = (low + high) // 2

        if arr[mid] == target:
            return mid         # Target located
        elif arr[mid] < target:
            low = mid + 1      # Target in right partition
        else:
            high = mid - 1     # Target in left partition

    return -1                  # Target absent

# Example execution
numbers = [1, 3, 5, 7, 9, 11, 13, 15]
print("Index of 7:", binary_search(numbers, 7))  # Output: 3`,
    },
    {
      type: "subheading",
      text: "Dry Run Trace (Target = 7)",
    },
    {
      type: "table",
      headers: ["Step", "low", "high", "mid", "arr[mid]", "Decision"],
      rows: [
        ["1", "0", "7", "3", "7", "7 == 7 ⟹ Target found at index 3!"],
      ],
      caption: "Single iteration lookup on [1, 3, 5, 7, 9, 11, 13, 15]",
    },
    {
      type: "subheading",
      text: "Complexity Analysis",
    },
    {
      type: "table",
      headers: ["Metric", "Complexity", "Derivation / Note"],
      rows: [
        ["Best Case Time", "O(1)", "Target located on first mid probe"],
        ["Average Case Time", "O(log n)", "Halves n elements each step: n/2^k = 1 ⟹ k = log₂ n"],
        ["Worst Case Time", "O(log n)", "Target at array boundary or not present"],
        ["Space Complexity", "O(1)", "Iterative implementation uses 3 integer pointers"],
      ],
    },
    {
      type: "key_takeaway",
      points: [
        "Binary search achieves O(log n) efficiency, dramatically outperforming linear search O(n).",
        "For 1,000,000 items, linear search takes up to 1,000,000 checks; binary search takes at most 20 checks.",
        "Must always verify that the array is sorted before invoking binary search.",
      ],
    },
    {
      type: "final_answer",
      text: "Binary search achieves O(log n) time complexity by eliminating half the remaining candidate keys in every comparison.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "computer_science",
    title: "Binary Search — Algorithm, Python Implementation & Complexity",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// CHEMISTRY DEMO
// ────────────────────────────────────────────────────────────
function chemistryDemo(mode: AnswerMode): AIResponse {
  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "The Haber-Bosch Process",
      definition: "An industrial exothermic catalytic reaction synthesizing ammonia gas (NH₃) directly from atmospheric nitrogen (N₂) and hydrogen (H₂).",
    },
    {
      type: "chemical_equation",
      reactants: "N₂ (g) + 3H₂ (g)",
      products: "2NH₃ (g)",
      conditions: "Fe catalyst, 450°C, 200 atm",
      isBalanced: true,
    },
    {
      type: "subheading",
      text: "Equilibrium Thermodynamics (Le Chatelier's Principle)",
    },
    {
      type: "paragraph",
      text: "The forward reaction is exothermic: ΔH = −92.4 kJ/mol. According to Le Chatelier's Principle:",
    },
    {
      type: "bullet_list",
      items: [
        "Pressure: 4 moles of gaseous reactants yield 2 moles of product. High pressure (200 atm) shifts equilibrium to the right.",
        "Temperature: Exothermic forward direction favored at low temperatures, but reaction rate is too slow. 450°C provides optimal kinetic-thermodynamic compromise.",
        "Catalyst: Porous iron (Fe) promoted with K₂O and Al₂O₃ accelerates rate without altering equilibrium position.",
      ],
    },
    {
      type: "diagram",
      diagramType: "benzene",
      title: "Molecular Geometry Comparison",
      description: "Aromatic and covalent structures in organic synthesis.",
    },
    {
      type: "table",
      headers: ["Condition", "Value", "Scientific Rationale"],
      rows: [
        ["Temperature", "450°C", "Compromise between rate of reaction and equilibrium yield"],
        ["Pressure", "200 atm", "Favors side with fewer moles of gas (2 vs 4 moles)"],
        ["Catalyst", "Finely divided Iron (Fe)", "Lowers activation energy E_a to increase collision frequency"],
      ],
    },
    {
      type: "key_takeaway",
      points: [
        "N₂ (g) + 3H₂ (g) ⇌ 2NH₃ (g) is an exothermic reversible reaction (ΔH = −92.4 kJ/mol).",
        "Ammonia synthesis sustains global agriculture via nitrogen-based fertilizers.",
        "Unreacted N₂ and H₂ gases are recycled to maintain 97% overall conversion efficiency.",
      ],
    },
    {
      type: "final_answer",
      text: "Haber Process: N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92.4 kJ/mol). Optimal conditions: 450°C, 200 atm, Iron catalyst.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "chemistry",
    title: "The Haber Process — Ammonia Synthesis & Chemical Equilibrium",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// ECONOMICS DEMO
// ────────────────────────────────────────────────────────────
function economicsDemo(mode: AnswerMode): AIResponse {
  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "Market Equilibrium",
      definition: "A economic state in a competitive market where the quantity of a good demanded by consumers precisely equals the quantity supplied by producers (Qd = Qs).",
    },
    {
      type: "subheading",
      text: "Equilibrium Price & Quantity Schedule",
    },
    {
      type: "graph",
      graphType: "line",
      title: "Supply and Demand Curve",
      data: {
        labels: ["$10", "$20", "$30 (Pe)", "$40", "$50"],
        datasets: [
          { label: "Demand (Qd)", data: [100, 80, 60, 40, 20], color: "#ef4444" },
          { label: "Supply (Qs)", data: [20, 40, 60, 80, 100], color: "#22c55e" },
        ],
      },
    },
    {
      type: "table",
      headers: ["Price ($)", "Quantity Demanded", "Quantity Supplied", "Market State"],
      rows: [
        ["$10", "100", "20", "Shortage (Excess Demand = 80)"],
        ["$20", "80", "40", "Shortage (Excess Demand = 40)"],
        ["$30", "60", "60", "Market Equilibrium (Qd = Qs)"],
        ["$40", "40", "80", "Surplus (Excess Supply = 40)"],
        ["$50", "20", "100", "Surplus (Excess Supply = 80)"],
      ],
      caption: "Market clearing mechanism schedule",
    },
    {
      type: "key_takeaway",
      points: [
        "Equilibrium occurs at $30 where Quantity Demanded equals Quantity Supplied (60 units).",
        "Prices below $30 create shortages, putting upward pressure on price.",
        "Prices above $30 create surpluses, putting downward competitive pressure on price.",
      ],
    },
    {
      type: "final_answer",
      text: "Equilibrium Price Pe = $30, Equilibrium Quantity Qe = 60 units.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "economics",
    title: "Market Equilibrium — Supply, Demand & Price Determination",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// HISTORY DEMO
// ────────────────────────────────────────────────────────────
function historyDemo(mode: AnswerMode): AIResponse {
  const blocks: NotebookBlock[] = [
    {
      type: "definition",
      term: "The Industrial Revolution",
      definition: "The historic transition from agrarian, handcraft economies to machine-driven manufacturing processes and mechanized factory systems beginning in Britain around 1760.",
    },
    {
      type: "timeline",
      title: "Key Milestones of the First Industrial Revolution",
      events: [
        { date: "1712", title: "Newcomen Atmospheric Engine", description: "First practical steam-powered pump developed for draining flooded coal mines." },
        { date: "1764", title: "Spinning Jenny (Hargreaves)", description: "Multi-spindle spinning frame revolutionized textile yarn production." },
        { date: "1769", title: "Watt Steam Engine Patent", description: "Separate condenser dramatically increased fuel efficiency, powering factories anywhere." },
        { date: "1804", title: "First Steam Locomotive (Trevithick)", description: "Beginning of the railway revolution connecting industrial hubs to coastal ports." },
        { date: "1830", title: "Liverpool and Manchester Railway", description: "First inter-city commercial railway line, inaugurating modern transportation." },
      ],
    },
    {
      type: "comparison",
      leftLabel: "Pre-Industrial Society",
      rightLabel: "Industrialized Society",
      points: [
        { aspect: "Primary Labor", left: "Agrarian subsistence farming", right: "Urban mechanized factory wage labor" },
        { aspect: "Energy Source", left: "Human, animal, water, wind power", right: "Coal, iron, steam engine power" },
        { aspect: "Demographics", left: "Rural villages and countryside", right: "Rapid urbanization and industrial cities" },
      ],
    },
    {
      type: "key_takeaway",
      points: [
        "The steam engine freed manufacturing from river valleys, sparking rapid urbanization.",
        "Textiles, iron, and coal mining formed the three pillars of British industrial hegemony.",
        "Created enormous economic growth alongside severe initial urban labor and social challenges.",
      ],
    },
    {
      type: "final_answer",
      text: "The Industrial Revolution fundamentally restructured human civilization from agrarian manual labor to mechanized industrial capitalism.",
      estimatedMarks: 5,
    },
  ];

  return {
    subject: "history",
    title: "The Industrial Revolution — Causes, Inventions & Global Impact",
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// FOLLOW-UP ACTION HANDLERS
// ────────────────────────────────────────────────────────────
function handleCheckAnswerDemo(request: GenerateRequest): AIResponse {
  const q = request.question;
  const match = q.match(/student answer:\s*([^.]+)/i);
  const studentAnswer = match ? match[1].trim() : "x = 10";

  // Check if student answer for quadratic is 2 or 3
  const isCorrect = studentAnswer.includes("2") && studentAnswer.includes("3");

  const correctSolution: NotebookBlock[] = [
    {
      type: "paragraph",
      text: "Given equation: x² − 5x + 6 = 0. We factorize by finding two numbers that multiply to 6 and add to −5:",
    },
    {
      type: "math",
      latex: "x^2 - 5x + 6 = (x - 2)(x - 3) = 0",
      display: true,
    },
    {
      type: "math",
      latex: "x - 2 = 0 \\implies x = 2, \\quad x - 3 = 0 \\implies x = 3",
      display: true,
    },
  ];

  return {
    subject: request.subject || "mathematics",
    title: "Answer Verification & Feedback",
    answerMode: request.answerMode,
    isDemo: true,
    blocks: [
      {
        type: "check_answer",
        question: "Solve the quadratic equation x² − 5x + 6 = 0",
        studentAnswer,
        isCorrect,
        feedback: isCorrect
          ? "Spot on! Your solutions x = 2 and x = 3 are completely correct and satisfy the equation."
          : `Your answer (${studentAnswer}) needs correction. Let's substitute your value back into x² − 5x + 6 = 0: it does not yield zero. The true roots are obtained by factoring into (x − 2)(x − 3) = 0, giving roots x = 2 and x = 3.`,
        correctSolution,
      },
      ...correctSolution,
    ],
  };
}

function handlePracticeQuestionsDemo(request: GenerateRequest): AIResponse {
  const blocks: NotebookBlock[] = [
    {
      type: "callout",
      variant: "tip",
      title: "Practice Exercises",
      text: "Test your skills with these exam-level questions. Click 'Reveal Answer' once you have attempted each problem.",
    },
    {
      type: "practice_question",
      difficulty: "easy",
      question: "Solve for x: x² − 7x + 12 = 0",
      answer: "Factor as (x − 3)(x − 4) = 0. Therefore, the roots are x = 3 and x = 4.",
      showAnswer: false,
    },
    {
      type: "practice_question",
      difficulty: "medium",
      question: "Determine the discriminant and nature of roots for 2x² + 5x − 3 = 0.",
      answer: "Δ = b² − 4ac = (5)² − 4(2)(−3) = 25 + 24 = 49 > 0. Since Δ is a positive perfect square, there are two distinct rational roots: x = (−5 ± 7)/4 ⟹ x = 1/2, −3.",
      showAnswer: false,
    },
    {
      type: "practice_question",
      difficulty: "hard",
      question: "If α and β are the roots of x² − 5x + 6 = 0, evaluate α³ + β³ without directly solving for α and β.",
      answer: "By Vieta's formulas: α + β = 5, αβ = 6. Using the identity α³ + β³ = (α + β)³ − 3αβ(α + β) = (5)³ − 3(6)(5) = 125 − 90 = 35.",
      showAnswer: false,
    },
  ];

  return {
    subject: request.subject || "mathematics",
    title: "Practice Questions & Self-Assessment",
    answerMode: request.answerMode,
    blocks,
    isDemo: true,
  };
}

function handleFlashcardsDemo(request: GenerateRequest): AIResponse {
  const blocks: NotebookBlock[] = [
    {
      type: "callout",
      variant: "info",
      title: "Flashcard Concepts",
      text: "Key definitions formatted for rapid review and spaced repetition.",
    },
    {
      type: "definition",
      term: "Discriminant (Δ)",
      definition: "The algebraic quantity Δ = b² − 4ac that determines the nature of the roots of a quadratic polynomial.",
    },
    {
      type: "definition",
      term: "Zero Product Property",
      definition: "If a × b = 0, then at least one factor must equal zero (a = 0 or b = 0). Used to solve factored quadratics.",
    },
    {
      type: "definition",
      term: "Vieta's Formulas",
      definition: "Relationships linking polynomial coefficients to sums and products of their roots: α + β = −b/a, αβ = c/a.",
    },
    {
      type: "key_takeaway",
      points: [
        "Head over to the Flashcards tab in the left sidebar to quiz yourself on these cards!",
      ],
    },
  ];

  return {
    subject: request.subject || "general",
    title: "Concept Flashcards",
    answerMode: request.answerMode,
    blocks,
    isDemo: true,
  };
}

function handleAddDiagramDemo(request: GenerateRequest): AIResponse {
  let diagramType = "circuit";
  let title = "Technical Diagram";
  const s = request.subject;

  if (s === "biology") {
    diagramType = "cell";
    title = "Plant Cell Structural Diagram";
  } else if (s === "chemistry") {
    diagramType = "benzene";
    title = "Benzene Resonance Chemical Structure";
  } else if (s === "computer_science") {
    diagramType = "binary_tree";
    title = "Binary Search Tree Traversal";
  } else if (s === "physics") {
    diagramType = "circuit";
    title = "Closed Loop Circuit Diagram";
  }

  return {
    subject: request.subject || "general",
    title: `${title} (Added)`,
    answerMode: request.answerMode,
    isDemo: true,
    blocks: [
      {
        type: "callout",
        variant: "success",
        title: "Diagram Added",
        text: "Here is the accurate, deterministic vector diagram for your study notes.",
      },
      {
        type: "diagram",
        diagramType,
        title,
        description: "Vector illustration with labeled anatomical / electrical components.",
      },
    ],
  };
}

function handleAddGraphDemo(request: GenerateRequest): AIResponse {
  return {
    subject: request.subject || "general",
    title: "Graph Visualization",
    answerMode: request.answerMode,
    isDemo: true,
    blocks: [
      {
        type: "graph",
        graphType: "line",
        title: "Function Curve & Convergence",
        data: {
          labels: ["x = 0", "x = 1", "x = 2", "x = 3", "x = 4", "x = 5"],
          datasets: [
            { label: "f(x) = x² − 5x + 6", data: [6, 2, 0, 0, 2, 6], color: "#4f46e5" },
          ],
        },
      },
      {
        type: "paragraph",
        text: "Notice that the parabola intersects the horizontal axis (y = 0) exactly at the two roots x = 2 and x = 3.",
      },
    ],
  };
}

function handleAddTableDemo(request: GenerateRequest): AIResponse {
  return {
    subject: request.subject || "general",
    title: "Summary Comparison Table",
    answerMode: request.answerMode,
    isDemo: true,
    blocks: [
      {
        type: "table",
        headers: ["Method", "When to Use", "Advantages", "Limitations"],
        rows: [
          ["Factoring", "When roots are simple integers", "Fastest method, intuitive", "Difficult for irrational or complex roots"],
          ["Quadratic Formula", "Always applicable", "Guaranteed to find all roots", "Requires arithmetic calculation"],
          ["Completing the Square", "Deriving formula / vertex form", "Shows vertex coordinates", "More algebraic steps"],
        ],
        caption: "Comparison of methods for solving quadratic equations",
      },
    ],
  };
}

function handleAnotherMethodDemo(request: GenerateRequest): AIResponse {
  return {
    subject: request.subject || "mathematics",
    title: "Alternative Solution: Completing the Square",
    answerMode: request.answerMode,
    isDemo: true,
    blocks: [
      {
        type: "subheading",
        text: "Alternative Method: Completing the Square",
      },
      {
        type: "paragraph",
        text: "Start with the equation x² − 5x + 6 = 0. Subtract 6 from both sides:",
      },
      {
        type: "math",
        latex: "x^2 - 5x = -6",
        display: true,
      },
      {
        type: "paragraph",
        text: "Add (b/2)² = (−5/2)² = 25/4 to both sides to complete the square:",
      },
      {
        type: "math",
        latex: "x^2 - 5x + \\frac{25}{4} = -6 + \\frac{25}{4} = -\\frac{24}{4} + \\frac{25}{4} = \\frac{1}{4}",
        display: true,
      },
      {
        type: "math",
        latex: "\\left(x - \\frac{5}{2}\\right)^2 = \\frac{1}{4}",
        display: true,
      },
      {
        type: "paragraph",
        text: "Take the square root of both sides:",
      },
      {
        type: "math",
        latex: "x - \\frac{5}{2} = \\pm \\frac{1}{2} \\implies x = \\frac{5}{2} \\pm \\frac{1}{2}",
        display: true,
      },
      {
        type: "final_answer",
        latex: "x = 3, \\quad x = 2",
        text: "Both roots match the original solution: x = 2 and x = 3.",
        estimatedMarks: 5,
      },
    ],
  };
}

function handleSimplifyDemo(request: GenerateRequest): AIResponse {
  return {
    subject: request.subject || "general",
    title: "Simplified Explanation",
    answerMode: "short",
    isDemo: true,
    blocks: [
      {
        type: "callout",
        variant: "tip",
        title: "Simple Analogy",
        text: "Think of finding roots as finding where a thrown ball touches the ground.",
      },
      {
        type: "paragraph",
        text: "To solve x² − 5x + 6 = 0 simply ask: 'Which two numbers multiply to make 6, and add up to make −5?'",
      },
      {
        type: "bullet_list",
        items: [
          "(−2) × (−3) = +6",
          "(−2) + (−3) = −5",
        ],
      },
      {
        type: "paragraph",
        text: "So the problem simplifies directly into (x − 2)(x − 3) = 0. This means either x = 2 or x = 3.",
      },
      {
        type: "final_answer",
        text: "x = 2 and x = 3",
        estimatedMarks: 1,
      },
    ],
  };
}

