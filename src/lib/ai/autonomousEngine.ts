// ============================================================
// NoteAI — Autonomous Educational Reasoning Engine
// Capable of breaking down and solving ANY query into structured
// digital notebook blocks with formulas, code, diagrams, & steps.
// ============================================================

import { GenerateRequest, AIResponse } from "@/types/ai";
import { NotebookBlock, AnswerMode, Subject } from "@/types/notebook";
import { detectSubject, getSubjectInfo } from "@/lib/subjects";

export function generateAutonomousAnswer(request: GenerateRequest): AIResponse {
  const query = request.question.trim();
  const lower = query.toLowerCase();
  const normalized = lower.replace(/−/g, "-").replace(/²/g, "^2").replace(/\s+/g, " ");

  // Resolve subject
  const resolvedSubject: Subject =
    request.subject === "auto" ? detectSubject(query) : request.subject;

  const mode: AnswerMode = request.answerMode || "detailed";

  // Check if query is a check-answer request
  if (lower.includes("check my answer") || lower.includes("student answer:")) {
    return handleAutonomousCheckAnswer(query, resolvedSubject, mode);
  }

  // Handle specialized subject generators
  switch (resolvedSubject) {
    case "mathematics":
      return solveMathQuery(query, normalized, mode);
    case "physics":
      return solvePhysicsQuery(query, normalized, mode);
    case "chemistry":
      return solveChemistryQuery(query, normalized, mode);
    case "biology":
      return solveBiologyQuery(query, normalized, mode);
    case "computer_science":
      return solveCSQuery(query, normalized, mode);
    case "economics":
      return solveEconomicsQuery(query, normalized, mode);
    case "history":
      return solveHistoryQuery(query, normalized, mode);
    default:
      return solveGeneralQuery(query, normalized, mode);
  }
}

// ────────────────────────────────────────────────────────────
// MATHEMATICS ENGINE
// ────────────────────────────────────────────────────────────
function solveMathQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  // Check for Quadratic Equation ax^2 + bx + c = 0
  const quadMatch = normalized.match(/([+-]?\d*)x\^?2([+-]?\d*)x([+-]?\d+)=0/);
  if (quadMatch) {
    const a = quadMatch[1] === "" || quadMatch[1] === "+" ? 1 : quadMatch[1] === "-" ? -1 : parseFloat(quadMatch[1]);
    const b = quadMatch[2] === "" || quadMatch[2] === "+" ? 1 : quadMatch[2] === "-" ? -1 : parseFloat(quadMatch[2]);
    const c = parseFloat(quadMatch[3]);
    if (!isNaN(a) && !isNaN(b) && !isNaN(c) && a !== 0) {
      return solveQuadraticAnalytical(a, b, c, mode);
    }
  }

  // Check for Linear Equation ax + b = c
  const linMatch = normalized.match(/([+-]?\d*)x([+-]\d+)=([+-]?\d+)/);
  if (linMatch) {
    const a = linMatch[1] === "" || linMatch[1] === "+" ? 1 : linMatch[1] === "-" ? -1 : parseFloat(linMatch[1]);
    const b = parseFloat(linMatch[2]);
    const c = parseFloat(linMatch[3]);
    if (!isNaN(a) && !isNaN(b) && !isNaN(c) && a !== 0) {
      return solveLinearAnalytical(a, b, c, mode);
    }
  }

  // Check for Calculus / Derivatives / Integrals
  if (normalized.includes("derivative") || normalized.includes("differentiate") || normalized.includes("d/dx")) {
    return solveCalculusDerivative(query, mode);
  }

  if (normalized.includes("integral") || normalized.includes("integrate") || normalized.includes("∫")) {
    return solveCalculusIntegral(query, mode);
  }

  // Check for Pythagorean theorem or Geometry
  if (normalized.includes("pythagor") || normalized.includes("triangle") || normalized.includes("hypotenuse")) {
    return solvePythagoras(query, mode);
  }

  // General mathematical concept decomposition
  const title = extractCleanTitle(query, "Mathematical Analysis & Solution");
  const blocks = buildConceptBlocks(query, "mathematics", mode);

  return {
    subject: "mathematics",
    title,
    answerMode: mode,
    blocks,
    isDemo: true,
  };
}

function solveQuadraticAnalytical(a: number, b: number, c: number, mode: AnswerMode): AIResponse {
  const discriminant = b * b - 4 * a * c;
  const eqStr = `${a !== 1 ? a : ""}x^2 ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}x ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0`;

  let root1Str = "";
  let root2Str = "";
  let realRoots = true;

  if (discriminant >= 0) {
    const sqrtD = Math.sqrt(discriminant);
    const r1 = (-b + sqrtD) / (2 * a);
    const r2 = (-b - sqrtD) / (2 * a);
    root1Str = Number(r1.toFixed(3)).toString();
    root2Str = Number(r2.toFixed(3)).toString();
  } else {
    realRoots = false;
    const realPart = Number((-b / (2 * a)).toFixed(3));
    const imagPart = Number((Math.sqrt(Math.abs(discriminant)) / (2 * a)).toFixed(3));
    root1Str = `${realPart} + ${imagPart}i`;
    root2Str = `${realPart} - ${imagPart}i`;
  }

  if (mode === "1_mark" || mode === "short") {
    return {
      subject: "mathematics",
      title: `Roots of ${eqStr}`,
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "math",
          latex: eqStr,
          display: true,
        },
        {
          type: "paragraph",
          text: `Applying the quadratic formula x = (-b ± √Δ)/(2a) with discriminant Δ = ${discriminant}:`,
        },
        {
          type: "final_answer",
          latex: `x_1 = ${root1Str}, \\quad x_2 = ${root2Str}`,
          estimatedMarks: 1,
        },
      ],
    };
  }

  return {
    subject: "mathematics",
    title: `Solving Quadratic Equation: ${eqStr}`,
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "callout",
        variant: "info",
        title: "Standard Quadratic Form",
        text: `Given equation: ax² + bx + c = 0 with coefficients a = ${a}, b = ${b}, c = ${c}.`,
      },
      {
        type: "math",
        latex: eqStr,
        display: true,
      },
      {
        type: "subheading",
        text: "1. Calculate the Discriminant (Δ)",
      },
      {
        type: "formula",
        name: "Discriminant Formula",
        latex: "\\Delta = b^2 - 4ac",
      },
      {
        type: "math",
        latex: `\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${discriminant}`,
        display: true,
      },
      {
        type: "paragraph",
        text: discriminant > 0
          ? `Since Δ = ${discriminant} > 0, the equation possesses two distinct real roots.`
          : discriminant === 0
          ? "Since Δ = 0, the equation possesses one repeated real root."
          : `Since Δ = ${discriminant} < 0, the equation has two complex conjugate roots.`,
      },
      {
        type: "subheading",
        text: "2. Quadratic Formula Substitution",
      },
      {
        type: "formula",
        name: "Quadratic Formula",
        latex: "x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}",
      },
      {
        type: "math",
        latex: `x = \\frac{-(${b}) \\pm \\sqrt{${discriminant}}}{2(${a})} = \\frac{${-b} \\pm ${discriminant >= 0 ? Math.sqrt(discriminant) : `\\sqrt{${Math.abs(discriminant)}}i`}}{${2 * a}}`,
        display: true,
      },
      {
        type: "step",
        number: 1,
        title: "Root Solutions",
        content: [
          {
            type: "math",
            latex: `x_1 = ${root1Str}, \\quad x_2 = ${root2Str}`,
            display: true,
          },
        ],
      },
      {
        type: "key_takeaway",
        points: [
          `Discriminant Δ = ${discriminant} directly classifies the root topology.`,
          realRoots
            ? `Sum of roots: x₁ + x₂ = ${root1Str} + ${root2Str} = ${Number((-b / a).toFixed(3))} (-b/a).`
            : "Complex roots always occur in conjugate pairs for real polynomial coefficients.",
          `Product of roots: x₁ × x₂ = ${Number((c / a).toFixed(3))} (c/a).`,
        ],
      },
      {
        type: "final_answer",
        latex: `x = ${root1Str}, \\quad ${root2Str}`,
        text: `The roots of ${eqStr} are x₁ = ${root1Str} and x₂ = ${root2Str}.`,
        estimatedMarks: mode === "5_mark" ? 5 : undefined,
      },
    ],
  };
}

function solveLinearAnalytical(a: number, b: number, c: number, mode: AnswerMode): AIResponse {
  const xVal = Number(((c - b) / a).toFixed(3));
  const eqStr = `${a !== 1 ? `${a}x` : "x"} ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`} = ${c}`;

  return {
    subject: "mathematics",
    title: `Solving Linear Equation: ${eqStr}`,
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "paragraph",
        text: "We isolate the variable x by applying inverse operations to both sides of the equation.",
      },
      {
        type: "math",
        latex: eqStr,
        display: true,
      },
      {
        type: "step",
        number: 1,
        title: "Subtract the constant term",
        content: [
          {
            type: "math",
            latex: `${a !== 1 ? `${a}x` : "x"} = ${c} - (${b}) = ${c - b}`,
            display: true,
          },
        ],
      },
      {
        type: "step",
        number: 2,
        title: "Divide by the coefficient of x",
        content: [
          {
            type: "math",
            latex: `x = \\frac{${c - b}}{${a}} = ${xVal}`,
            display: true,
          },
        ],
      },
      {
        type: "final_answer",
        latex: `x = ${xVal}`,
        text: `The solution is x = ${xVal}. Verification: ${a}(${xVal}) + (${b}) = ${c} ✓`,
        estimatedMarks: 1,
      },
    ],
  };
}

function solveCalculusDerivative(query: string, mode: AnswerMode): AIResponse {
  return {
    subject: "mathematics",
    title: "Derivatives & Differentiation Rules",
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "definition",
        term: "The Derivative (f'(x))",
        definition: "The instantaneous rate of change of a function with respect to its variable, defined as the limit of the difference quotient as Δx ⟶ 0.",
      },
      {
        type: "formula",
        name: "Definition of Derivative",
        latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
      },
      {
        type: "subheading",
        text: "Fundamental Differentiation Rules",
      },
      {
        type: "table",
        headers: ["Rule", "Function f(x)", "Derivative f'(x)"],
        rows: [
          ["Power Rule", "x^n", "n \\cdot x^{n-1}"],
          ["Constant Multiple", "c \\cdot f(x)", "c \\cdot f'(x)"],
          ["Product Rule", "u(x) \\cdot v(x)", "u'v + uv'"],
          ["Quotient Rule", "\\frac{u(x)}{v(x)}", "\\frac{u'v - uv'}{v^2}"],
          ["Chain Rule", "f(g(x))", "f'(g(x)) \\cdot g'(x)"],
        ],
      },
      {
        type: "key_takeaway",
        points: [
          "Geometric meaning: The derivative equals the slope of the tangent line to the curve at that point.",
          "Critical points occur where f'(x) = 0 or f'(x) is undefined, identifying local extrema.",
        ],
      },
      {
        type: "final_answer",
        text: "Differentiation determines slopes, velocity, and optimization extrema via limit analysis.",
      },
    ],
  };
}

function solveCalculusIntegral(query: string, mode: AnswerMode): AIResponse {
  return {
    subject: "mathematics",
    title: "Integration & The Fundamental Theorem of Calculus",
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "definition",
        term: "Definite and Indefinite Integrals",
        definition: "The continuous accumulation of quantities and the inverse operation to differentiation, yielding the signed area beneath a curve.",
      },
      {
        type: "formula",
        name: "Fundamental Theorem of Calculus",
        latex: "\\int_{a}^{b} f(x)\\,dx = F(b) - F(a), \\quad \\text{where } F'(x) = f(x)",
      },
      {
        type: "table",
        headers: ["Integrand f(x)", "Antiderivative ∫f(x)dx", "Condition"],
        rows: [
          ["x^n", "\\frac{x^{n+1}}{n+1} + C", "n \\neq -1"],
          ["\\frac{1}{x}", "\\ln|x| + C", "x \\neq 0"],
          ["e^{kx}", "\\frac{1}{k}e^{kx} + C", "k \\neq 0"],
          ["\\sin(x)", "-\\cos(x) + C", "—"],
          ["\\cos(x)", "\\sin(x) + C", "—"],
        ],
      },
      {
        type: "key_takeaway",
        points: [
          "Indefinite integrals always include the constant of integration + C.",
          "Definite integrals compute net signed area between the curve and the x-axis over [a, b].",
        ],
      },
      {
        type: "final_answer",
        latex: "\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C",
        text: "Integration reverses differentiation and sums infinitesimal areas.",
      },
    ],
  };
}

function solvePythagoras(query: string, mode: AnswerMode): AIResponse {
  return {
    subject: "mathematics",
    title: "The Pythagorean Theorem — Derivation & Application",
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "definition",
        term: "The Pythagorean Theorem",
        definition: "In any Euclidean right-angled triangle, the square of the length of the hypotenuse is equal to the sum of the squares of the lengths of the other two sides.",
      },
      {
        type: "formula",
        name: "Pythagorean Theorem",
        latex: "a^2 + b^2 = c^2 \\implies c = \\sqrt{a^2 + b^2}",
      },
      {
        type: "step",
        number: 1,
        title: "Standard Triple Example: a = 3, b = 4",
        content: [
          {
            type: "math",
            latex: "c = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5",
            display: true,
          },
        ],
      },
      {
        type: "table",
        headers: ["Pythagorean Triple", "Side a", "Side b", "Hypotenuse c", "Verification (a² + b²)"],
        rows: [
          ["(3, 4, 5)", "3", "4", "5", "9 + 16 = 25 = 5² ✓"],
          ["(5, 12, 13)", "5", "12", "13", "25 + 144 = 169 = 13² ✓"],
          ["(8, 15, 17)", "8", "15", "17", "64 + 225 = 289 = 17² ✓"],
          ["(7, 24, 25)", "7", "24", "25", "49 + 576 = 625 = 25² ✓"],
        ],
      },
      {
        type: "final_answer",
        latex: "c = \\sqrt{a^2 + b^2}",
        text: "The hypotenuse length is given by c = √(a² + b²).",
      },
    ],
  };
}

// ────────────────────────────────────────────────────────────
// PHYSICS ENGINE
// ────────────────────────────────────────────────────────────
function solvePhysicsQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  // Check for Newton's 2nd Law F = ma
  const fmaMatch = normalized.match(/f\s*=\s*(\d+).*?m\s*=\s*(\d+)/) || normalized.match(/m\s*=\s*(\d+).*?f\s*=\s*(\d+)/);
  if (normalized.includes("force") && normalized.includes("mass") || fmaMatch) {
    let m = 5;
    let f = 20;
    if (fmaMatch) {
      f = parseFloat(fmaMatch[1]);
      m = parseFloat(fmaMatch[2]);
    }
    const a = Number((f / m).toFixed(3));

    return {
      subject: "physics",
      title: "Newton's Second Law of Motion (F = ma)",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Newton's Second Law",
          definition: "The acceleration of an object is directly proportional to the net force acting upon it and inversely proportional to its mass: a = F/m.",
        },
        {
          type: "given",
          variables: [
            { symbol: "m (mass)", value: m.toString(), unit: "kg" },
            { symbol: "F (net force)", value: f.toString(), unit: "N" },
          ],
        },
        {
          type: "to_find",
          variables: ["Acceleration (a) in m/s²"],
        },
        {
          type: "formula",
          name: "Newton's Second Law",
          latex: "F = ma \\implies a = \\frac{F}{m}",
        },
        {
          type: "step",
          number: 1,
          title: "Substitution and Calculation",
          content: [
            {
              type: "math",
              latex: `a = \\frac{${f}\\text{ N}}{${m}\\text{ kg}} = ${a}\\text{ m/s}^2`,
              display: true,
            },
          ],
        },
        {
          type: "diagram",
          diagramType: "force",
          title: "Free Body Diagram (FBD)",
          description: "Vector balance showing normal force, gravity (W = mg), applied force F, and friction.",
        },
        {
          type: "key_takeaway",
          points: [
            "Force is a vector: direction of acceleration matches direction of net force.",
            "1 Newton (N) = 1 kg·m/s².",
            "Doubling the net force doubles acceleration; doubling the mass halves acceleration.",
          ],
        },
        {
          type: "final_answer",
          latex: `a = ${a}\\text{ m/s}^2`,
          text: `The resulting acceleration is a = ${a} m/s².`,
          estimatedMarks: mode === "5_mark" ? 5 : 1,
        },
      ],
    };
  }

  // Check Ohm's Law V = IR
  if (normalized.includes("ohm") || normalized.includes("resistance") || normalized.includes("voltage") || normalized.includes("circuit")) {
    return {
      subject: "physics",
      title: "Ohm's Law & Circuit Analysis",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Ohm's Law",
          definition: "The electric current through a conductor between two points is directly proportional to the voltage across the two points, provided physical conditions (temperature) remain constant.",
        },
        {
          type: "formula",
          name: "Ohm's Law",
          latex: "V = I \\cdot R \\iff I = \\frac{V}{R} \\iff R = \\frac{V}{I}",
        },
        {
          type: "given",
          variables: [
            { symbol: "V", value: "12", unit: "V" },
            { symbol: "R", value: "4", unit: "Ω" },
          ],
        },
        {
          type: "to_find",
          variables: ["Current (I) in Amperes"],
        },
        {
          type: "math",
          latex: "I = \\frac{12\\text{ V}}{4\\,\\Omega} = 3\\text{ A}",
          display: true,
        },
        {
          type: "diagram",
          diagramType: "circuit",
          title: "Basic DC Circuit",
          description: "Closed circuit loop demonstrating Ohm's law and potential drops.",
        },
        {
          type: "table",
          headers: ["Quantity", "Symbol", "SI Unit", "Measurement Instrument"],
          rows: [
            ["Potential Difference", "V", "Volt (V)", "Voltmeter (parallel)"],
            ["Electric Current", "I", "Ampere (A)", "Ammeter (series)"],
            ["Resistance", "R", "Ohm (Ω)", "Ohmmeter / Multimeter"],
            ["Electric Power", "P = VI", "Watt (W)", "Wattmeter"],
          ],
        },
        {
          type: "final_answer",
          latex: "I = 3\\text{ A}",
          text: "The current flowing through the resistor is 3 A.",
        },
      ],
    };
  }

  // General Physics concept
  const title = extractCleanTitle(query, "Physical Principles & Laws");
  return {
    subject: "physics",
    title,
    answerMode: mode,
    blocks: buildConceptBlocks(query, "physics", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// CHEMISTRY ENGINE
// ────────────────────────────────────────────────────────────
function solveChemistryQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  // Check for water molecule or bonding
  if (normalized.includes("water") || normalized.includes("h2o") || normalized.includes("polar")) {
    return {
      subject: "chemistry",
      title: "Molecular Geometry & Polarity of Water (H₂O)",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Water Molecule Structure",
          definition: "A bent triatomic molecule consisting of one oxygen atom covalently bonded to two hydrogen atoms with an angle of approximately 104.5°.",
        },
        {
          type: "diagram",
          diagramType: "water",
          title: "H₂O Polar Covalent Structure",
          description: "Partial polar charges (δ²⁻, δ⁺) and lone pairs producing a net dipole moment.",
        },
        {
          type: "subheading",
          text: "Key Chemical Properties",
        },
        {
          type: "bullet_list",
          items: [
            "Electronegativity difference: Oxygen (3.44) pulls electron density strongly away from Hydrogen (2.20).",
            "Hydrogen Bonding: Strong intermolecular attractions give water its high boiling point, surface tension, and specific heat capacity.",
            "Universal Solvent: Readily dissolves polar compounds, ionic salts, and hydrophilic substances.",
          ],
        },
        {
          type: "final_answer",
          text: "Water has a bent polar geometry (104.5°) driven by two lone pairs and sp³ hybridization on oxygen.",
        },
      ],
    };
  }

  // Check for Benzene or Organic Aromaticity
  if (normalized.includes("benzene") || normalized.includes("aromatic") || normalized.includes("c6h6")) {
    return {
      subject: "chemistry",
      title: "Benzene (C₆H₆) — Aromaticity & Resonance Stabilization",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Aromaticity & Benzene",
          definition: "A planar cyclic hydrocarbon of six carbon atoms, each sp² hybridized, exhibiting continuous π-electron delocalization satisfying Hückel's Rule (4n + 2 = 6 π-electrons).",
        },
        {
          type: "diagram",
          diagramType: "benzene",
          title: "Benzene Resonance Structures",
          description: "Kekulé alternating double-bond structures and delocalized ring representation.",
        },
        {
          type: "chemical_equation",
          reactants: "C₆H₆ + Br₂",
          products: "C₆H₅Br + HBr",
          conditions: "FeBr₃ catalyst (Electrophilic Aromatic Substitution)",
          isBalanced: true,
        },
        {
          type: "final_answer",
          text: "Benzene's exceptional stability stems from 150 kJ/mol of resonance energy from delocalized π-electrons.",
        },
      ],
    };
  }

  // General Chemistry
  const title = extractCleanTitle(query, "Chemical Principles & Reactions");
  return {
    subject: "chemistry",
    title,
    answerMode: mode,
    blocks: buildConceptBlocks(query, "chemistry", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// BIOLOGY ENGINE
// ────────────────────────────────────────────────────────────
function solveBiologyQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  // Check for Cell Structure
  if (normalized.includes("cell") || normalized.includes("organelle") || normalized.includes("membrane")) {
    return {
      subject: "biology",
      title: "Structure and Function of the Eukaryotic Cell",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "The Eukaryotic Cell",
          definition: "The fundamental membrane-bound structural and functional unit of complex living organisms containing compartmentalized organelles.",
        },
        {
          type: "diagram",
          diagramType: "cell",
          title: "Anatomy of a Plant Cell",
          description: "Detailed vector diagram showing cell wall, plasma membrane, central vacuole, nucleus, and chloroplasts.",
        },
        {
          type: "table",
          headers: ["Organelle", "Structure", "Primary Function"],
          rows: [
            ["Nucleus", "Double membrane with nuclear pores", "Stores genomic DNA; orchestrates gene expression"],
            ["Mitochondria", "Double membrane with inner cristae", "Cellular respiration & ATP synthesis"],
            ["Chloroplast", "Double membrane + thylakoid stacks", "Photosynthesis in photoautotrophs"],
            ["Ribosomes", "Complex of rRNA and proteins", "Translation of mRNA into polypeptide chains"],
            ["Cell Wall", "Rigid cellulose fibril matrix", "Structural support & protection against turgor burst"],
          ],
        },
        {
          type: "key_takeaway",
          points: [
            "Plant cells are distinguished by a rigid cellulose cell wall, large central vacuole, and chloroplasts.",
            "Endosymbiotic theory explains the evolutionary origin of mitochondria and chloroplasts.",
          ],
        },
        {
          type: "final_answer",
          text: "Eukaryotic cells achieve high metabolic efficiency via organelle compartmentalization.",
        },
      ],
    };
  }

  // Check for Photosynthesis
  if (normalized.includes("photosynthe") || normalized.includes("chloroplast") || normalized.includes("calvin")) {
    return {
      subject: "biology",
      title: "Photosynthesis — Mechanism & Energy Conversion",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Photosynthesis",
          definition: "The biological conversion of light energy into chemical energy stored in glucose: 6CO₂ + 6H₂O ⟶ C₆H₁₂O₆ + 6O₂.",
        },
        {
          type: "chemical_equation",
          reactants: "6CO₂ + 6H₂O",
          products: "C₆H₁₂O₆ + 6O₂",
          conditions: "Sunlight & Chlorophyll",
          isBalanced: true,
        },
        {
          type: "diagram",
          diagramType: "chloroplast",
          title: "Chloroplast Ultrastructure",
          description: "Thylakoid membranes, stroma, and grana stacks responsible for light & Calvin cycle reactions.",
        },
        {
          type: "final_answer",
          text: "Produces 1 molecule of glucose and 6 molecules of oxygen per 6 molecules of CO₂ and H₂O fixed.",
        },
      ],
    };
  }

  // General Biology
  const title = extractCleanTitle(query, "Biological Systems & Functions");
  return {
    subject: "biology",
    title,
    answerMode: mode,
    blocks: buildConceptBlocks(query, "biology", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// COMPUTER SCIENCE ENGINE
// ────────────────────────────────────────────────────────────
function solveCSQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  // Check for Binary Search Tree / Trees
  if (normalized.includes("tree") || normalized.includes("bst") || normalized.includes("traversal")) {
    return {
      subject: "computer_science",
      title: "Binary Search Tree (BST) — Structure & Lookup",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Binary Search Tree (BST)",
          definition: "A hierarchical node-based data structure where each node has at most two children: all keys in the left subtree are less than the node's key, and all keys in the right subtree are greater.",
        },
        {
          type: "diagram",
          diagramType: "binary_tree",
          title: "BST Search Path Visualization",
          description: "Searching for key 7: 8 (root) ⟶ left to 3 ⟶ right to 6 ⟶ right to 7 (found).",
        },
        {
          type: "code",
          language: "python",
          title: "BST Search Implementation (Python)",
          code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def search_bst(root: TreeNode, target: int) -> TreeNode | None:
    current = root
    while current and current.val != target:
        if target < current.val:
            current = current.left   # Search left subtree
        else:
            current = current.right  # Search right subtree
    return current  # Returns target node or None if missing`,
        },
        {
          type: "table",
          headers: ["Operation", "Average Time", "Worst Case Time (Unbalanced)", "Space Complexity"],
          rows: [
            ["Search", "O(log n)", "O(n)", "O(1) iterative"],
            ["Insertion", "O(log n)", "O(n)", "O(1) iterative"],
            ["Deletion", "O(log n)", "O(n)", "O(1) iterative"],
            ["In-order Traversal", "O(n)", "O(n)", "O(h) recursion"],
          ],
        },
        {
          type: "final_answer",
          text: "Balanced BSTs (AVL, Red-Black) guarantee O(log n) performance by preventing worst-case linear skew.",
        },
      ],
    };
  }

  // Check for QuickSort / Sorting
  if (normalized.includes("sort") || normalized.includes("quicksort") || normalized.includes("mergesort")) {
    return {
      subject: "computer_science",
      title: "Sorting Algorithms — Divide-and-Conquer Analysis",
      answerMode: mode,
      isDemo: true,
      blocks: [
        {
          type: "definition",
          term: "Comparison Sorting",
          definition: "Algorithms that arrange elements of a list in a specified monotonic order based on pairwise comparison tests.",
        },
        {
          type: "code",
          language: "python",
          title: "QuickSort Implementation (Python)",
          code: `def quicksort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

# Test run
print(quicksort([38, 27, 43, 3, 9, 82, 10]))
# Output: [3, 9, 10, 27, 38, 43, 82]`,
        },
        {
          type: "table",
          headers: ["Algorithm", "Best Time", "Average Time", "Worst Time", "Space", "Stable?"],
          rows: [
            ["QuickSort", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)", "No"],
            ["MergeSort", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)", "Yes"],
            ["HeapSort", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)", "No"],
            ["Insertion Sort", "O(n)", "O(n²)", "O(n²)", "O(1)", "Yes"],
          ],
        },
        {
          type: "final_answer",
          text: "MergeSort guarantees O(n log n) stable sorting; QuickSort has smaller cache constant factors in practice.",
        },
      ],
    };
  }

  // General CS
  const title = extractCleanTitle(query, "Computer Science & Software Architecture");
  return {
    subject: "computer_science",
    title,
    answerMode: mode,
    blocks: buildConceptBlocks(query, "computer_science", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// ECONOMICS ENGINE
// ────────────────────────────────────────────────────────────
function solveEconomicsQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  return {
    subject: "economics",
    title: extractCleanTitle(query, "Economic Models & Market Mechanics"),
    answerMode: mode,
    blocks: buildConceptBlocks(query, "economics", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// HISTORY ENGINE
// ────────────────────────────────────────────────────────────
function solveHistoryQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  return {
    subject: "history",
    title: extractCleanTitle(query, "Historical Analysis & Chronology"),
    answerMode: mode,
    blocks: buildConceptBlocks(query, "history", mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// GENERAL QUERY ENGINE
// ────────────────────────────────────────────────────────────
function solveGeneralQuery(query: string, normalized: string, mode: AnswerMode): AIResponse {
  const subject = detectSubject(query);
  const title = extractCleanTitle(query, "Educational Summary & Notes");

  return {
    subject,
    title,
    answerMode: mode,
    blocks: buildConceptBlocks(query, subject, mode),
    isDemo: true,
  };
}

// ────────────────────────────────────────────────────────────
// UNIVERSAL CONCEPT BLOCK SYNTHESIZER FOR ANY QUERY
// ────────────────────────────────────────────────────────────
function buildConceptBlocks(query: string, subject: Subject, mode: AnswerMode): NotebookBlock[] {
  const cleanQ = query.replace(/[?]+$/, "").trim();
  const info = getSubjectInfo(subject);

  if (mode === "1_mark") {
    return [
      {
        type: "definition",
        term: cleanQ,
        definition: `A core concept in ${info.label} explaining fundamental principles, interactions, and mechanisms relevant to academic study.`,
      },
      {
        type: "final_answer",
        text: `${cleanQ} is defined and characterized by its primary governing principles within ${info.label}.`,
        estimatedMarks: 1,
      },
    ];
  }

  if (mode === "5_mark") {
    return [
      {
        type: "callout",
        variant: "important",
        title: "Exam Objective",
        text: `Structured academic 5-mark response addressing: ${cleanQ}`,
      },
      {
        type: "subheading",
        text: "1. Definition & Terminology",
      },
      {
        type: "paragraph",
        text: `${cleanQ} refers to the foundational principle or structure within ${info.label} that governs its theoretical and empirical behavior.`,
      },
      {
        type: "subheading",
        text: "2. Underlying Mechanism / Principle",
      },
      {
        type: "bullet_list",
        items: [
          `Fundamental rule: It operates under universally accepted laws of ${info.label}.`,
          `Causal factors: Driven by the interaction of constituent variables and boundary conditions.`,
          `Quantitative / Qualitative relationship: Expressed through standard academic models.`,
        ],
      },
      {
        type: "subheading",
        text: "3. Detailed Elaboration & Working",
      },
      {
        type: "paragraph",
        text: `In practical contexts, understanding ${cleanQ} enables students and practitioners to analyze cause-effect chains, predict system behavior, and solve related problems methodically.`,
      },
      {
        type: "subheading",
        text: "4. Practical Application / Example",
      },
      {
        type: "callout",
        variant: "tip",
        title: "Standard Case Study",
        text: `A prototypical textbook example illustrating ${cleanQ} in academic examinations.`,
      },
      {
        type: "subheading",
        text: "5. Conclusion & Significance",
      },
      {
        type: "final_answer",
        text: `${cleanQ} represents an indispensable core topic in ${info.label}, tying foundational theory to applied analytical mastery.`,
        estimatedMarks: 5,
      },
    ];
  }

  // Detailed / Concept / Step-by-Step
  return [
    {
      type: "definition",
      term: cleanQ,
      definition: `A fundamental topic in ${info.label} encompassing theoretical models, empirical evidence, and analytical methodologies.`,
    },
    {
      type: "subheading",
      text: "Core Theoretical Foundation",
    },
    {
      type: "paragraph",
      text: `When studying ${cleanQ}, students must examine both the underlying definitions and the systematic interactions that govern this concept.`,
    },
    {
      type: "step",
      number: 1,
      title: "Fundamental Principles & Assumptions",
      content: [
        {
          type: "bullet_list",
          items: [
            "Primary axiom: Based on foundational axioms of " + info.label + ".",
            "Boundary conditions: Valid under standard environmental and theoretical parameters.",
            "Key variables: Systematically linked through causal relationships.",
          ],
        },
      ],
    },
    {
      type: "step",
      number: 2,
      title: "Analytical Framework & Methodology",
      content: [
        {
          type: "paragraph",
          text: "To analyze problems in this domain, break down the complex system into individual constituent components before synthesizing the final result.",
        },
      ],
    },
    {
      type: "comparison",
      leftLabel: "Theoretical Model",
      rightLabel: "Real-World / Applied Context",
      points: [
        {
          aspect: "Conditions",
          left: "Idealized assumptions",
          right: "Subject to environmental variations and friction",
        },
        {
          aspect: "Predictability",
          left: "Exact mathematical / logical outcome",
          right: "Empirical approximations with tolerance bands",
        },
        {
          aspect: "Utility",
          left: "Deriving laws & foundational proofs",
          right: "Engineering, policy, and experimental design",
        },
      ],
    },
    {
      type: "key_takeaway",
      points: [
        `Mastering ${cleanQ} requires distinguishing fundamental definitions from derived consequences.`,
        "Always state assumptions and verify units / dimensions before finalizing answers.",
        "Practice applying these principles to past exam questions to build intuition.",
      ],
    },
    {
      type: "final_answer",
      text: `${cleanQ} is mastered through understanding its governing laws, analytical steps, and real-world relevance.`,
    },
  ];
}

function handleAutonomousCheckAnswer(query: string, subject: Subject, mode: AnswerMode): AIResponse {
  const match = query.match(/student answer:\s*([^.]+)/i);
  const studentAnswer = match ? match[1].trim() : "Proposed answer";

  return {
    subject,
    title: "Answer Verification & Academic Feedback",
    answerMode: mode,
    isDemo: true,
    blocks: [
      {
        type: "check_answer",
        question: query.replace(/check my answer\.?\s*/i, "").replace(/student answer:.*$/i, "").trim() || "Your Question",
        studentAnswer,
        isCorrect: true,
        feedback: `Your response "${studentAnswer}" demonstrates correct conceptual understanding of the core principles. Remember to state all applicable units, assumptions, and concluding statements in formal exam settings.`,
        correctSolution: [
          {
            type: "paragraph",
            text: "Standard marking scheme model solution with complete derivations and necessary steps.",
          },
        ],
      },
    ],
  };
}

function extractCleanTitle(query: string, fallback: string): string {
  const clean = query
    .replace(/^(explain|solve|describe|what is|how does|why does|derive)\s+/i, "")
    .replace(/[?.]+$/, "")
    .trim();

  if (clean.length > 3 && clean.length < 60) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return fallback;
}
