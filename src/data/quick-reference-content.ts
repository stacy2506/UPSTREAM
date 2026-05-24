/**
 * Quick Reference Content - Modular Examples
 * 
 * This file contains all examples shown in the Quick Reference popup.
 * To add/update content:
 * 1. Navigate to the appropriate category (markdown, latex, code, symbols, shortcuts, features)
 * 2. Add or modify entries following the existing format
 * 3. Each entry has: label, syntax, and result
 * 4. LaTeX examples should include proper escaping (\\\\) for display
 * 
 * IMPORTANT: When adding LaTeX inline examples, wrap them in $ signs
 *            When adding LaTeX display examples, wrap them in $$ signs
 */

export interface QuickReferenceExample {
  label: string;
  syntax: string;
  result: string;
}

export interface QuickReferenceContent {
  markdown: QuickReferenceExample[];
  latex: QuickReferenceExample[];
  code: QuickReferenceExample[];
  symbols: QuickReferenceExample[];
  shortcuts: QuickReferenceExample[];
  features: QuickReferenceExample[];
}

export const QUICK_REFERENCE_CONTENT: QuickReferenceContent = {
  markdown: [
    { label: 'Bold', syntax: '**bold text**', result: 'bold text' },
    { label: 'Italic', syntax: '*italic text*', result: 'italic text' },
    { label: 'Highlight', syntax: '==highlight==', result: 'highlight' },
    { label: 'Strikethrough', syntax: '~~strikethrough~~', result: 'strikethrough' },
    { label: 'Heading', syntax: '## Heading 2', result: 'Large heading' },
    { label: 'List', syntax: '- Item 1\\n- Item 2\\n- Item 3', result: '• Item 1\\n• Item 2\\n• Item 3' },
    { label: 'Ordered List', syntax: '1. First\\n2. Second\\n3. Third', result: '1. First\\n2. Second\\n3. Third' },
    { label: 'Task List', syntax: '- [ ] Todo\\n- [x] Done', result: '☐ Todo\\n☑ Done' },
    { label: 'Link', syntax: '[text](https://example.com)', result: 'clickable link' },
    { label: 'Blockquote', syntax: '> Quote text', result: 'Indented quote' },
    { label: 'Horizontal Rule', syntax: '---', result: 'Divider line' },
    { 
      label: 'Table', 
      syntax: '| Header 1 | Header 2 |\\n|----------|----------|\\n| Cell 1   | Cell 2   |\\n| Cell 3   | Cell 4   |', 
      result: 'Formatted table (must have header row, separator row with dashes, then data rows)'
    },
  ],
  latex: [
    { label: 'Inline Math', syntax: '$x^2 + y^2 = z^2$', result: 'x² + y² = z²' },
    { label: 'Display Math', syntax: '$$\\\\frac{a}{b}$$', result: 'a/b (centered)' },
    { label: 'Fraction', syntax: '$\\\\frac{numerator}{denominator}$', result: 'numerator/denominator' },
    { label: 'Square Root', syntax: '$\\\\sqrt{x}$', result: '√x' },
    { label: 'Nth Root', syntax: '$\\\\sqrt[n]{x}$', result: 'ⁿ√x' },
    { label: 'Greek Letters', syntax: '$\\\\alpha, \\\\beta, \\\\gamma, \\\\delta, \\\\theta, \\\\lambda, \\\\pi, \\\\sigma, \\\\omega$', result: 'α, β, γ, δ, θ, λ, π, σ, ω' },
    { label: 'Subscript', syntax: '$x_1, x_2, x_n$', result: 'x₁, x₂, xₙ' },
    { label: 'Superscript', syntax: '$x^2, x^n, e^{i\\\\pi}$', result: 'x², xⁿ, e^(iπ)' },
    { label: 'Sum', syntax: '$\\\\sum_{i=1}^{n} x_i$', result: '∑ᵢ₌₁ⁿ xᵢ' },
    { label: 'Integral', syntax: '$\\\\int_{0}^{\\\\infty} f(x)dx$', result: '∫₀^∞ f(x)dx' },
    { label: 'Limit', syntax: '$\\\\lim_{x \\\\to \\\\infty} f(x)$', result: 'lim(x→∞) f(x)' },
    { label: 'Derivatives', syntax: '$\\\\frac{d}{dx}, \\\\frac{\\\\partial}{\\\\partial x}$', result: 'd/dx, ∂/∂x' },
    { label: 'Matrix', syntax: '$\\\\begin{bmatrix} a & b \\\\\\\\ c & d \\\\end{bmatrix}$', result: '[a b; c d]' },
    { label: 'Equations Aligned', syntax: '$$\\\\begin{aligned} x &= 1 \\\\\\\\ y &= 2 \\\\end{aligned}$$', result: 'x = 1\\ny = 2 (aligned)' },
    { label: 'Binomial', syntax: '$\\\\binom{n}{k}$', result: '(n choose k)' },
    { label: 'Set Notation', syntax: '$\\\\{x \\\\in \\\\mathbb{R} \\\\mid x > 0\\\\}$', result: '{x ∈ ℝ | x > 0}' },
    { label: 'Logic Symbols', syntax: '$\\\\forall, \\\\exists, \\\\neg, \\\\land, \\\\lor, \\\\implies, \\\\iff$', result: '∀, ∃, ¬, ∧, ∨, ⇒, ⇔' },
    { label: 'Chemistry', syntax: '$\\\\ce{H2O}, \\\\ce{CO2}, \\\\ce{CH4}$', result: 'H₂O, CO₂, CH₄' },
    { label: 'Infinity', syntax: '$\\\\infty$', result: '∞' },
    { label: 'Approximately', syntax: '$\\\\approx$', result: '≈' },
    { label: 'Not Equal', syntax: '$\\\\neq$', result: '≠' },
    { label: 'Less/Greater Than', syntax: '$\\\\leq, \\\\geq$', result: '≤, ≥' },
    { label: 'Plus/Minus', syntax: '$\\\\pm, \\\\mp$', result: '±, ∓' },
    { label: 'Times/Divide', syntax: '$\\\\times, \\\\div$', result: '×, ÷' },
    { label: 'Dot Product', syntax: '$\\\\cdot$', result: '·' },
    { label: 'Angles', syntax: '$\\\\angle ABC, \\\\measuredangle$', result: '∠ABC, ∡' },
    { label: 'Vectors', syntax: '$\\\\vec{v}, \\\\overrightarrow{AB}$', result: 'v⃗, AB⃗' },
    { label: 'Absolute Value', syntax: '$|x|, \\\\lvert x \\\\rvert$', result: '|x|' },
    { label: 'Floor/Ceiling', syntax: '$\\\\lfloor x \\\\rfloor, \\\\lceil x \\\\rceil$', result: '⌊x⌋, ⌈x⌉' },
  ],
  code: [
    { label: 'Inline Code', syntax: '`code`', result: 'highlighted code' },
    { label: 'Code Block', syntax: '```python\\ndef hello():\\n    print(\"Hi\")\\n```', result: 'Syntax highlighted block' },
    { label: 'JavaScript', syntax: '```javascript\\nconst x = 42;\\nconsole.log(x);\\n```', result: 'JS code block' },
    { label: 'Generic Block', syntax: '``` \\nplain code\\n```', result: 'Code without language' },
    { label: 'Callout Note', syntax: '> [!note] Your title\\n> Content here', result: 'Blue info callout' },
    { label: 'Callout Tip', syntax: '> [!tip] Pro tip\\n> Helpful advice', result: 'Green tip callout' },
    { label: 'Callout Warning', syntax: '> [!warning] Caution\\n> Important warning', result: 'Yellow warning callout' },
    { label: 'Callout Danger', syntax: '> [!danger] Critical\\n> Critical issue', result: 'Red danger callout' },
  ],
  symbols: [
    { label: 'Infinity', syntax: '$\\\\infty$', result: '∞' },
    { label: 'Approximately', syntax: '$\\\\approx$', result: '≈' },
    { label: 'Equivalent', syntax: '$\\\\equiv$', result: '≡' },
    { label: 'Not Equal', syntax: '$\\\\neq$', result: '≠' },
    { label: 'Less Than or Equal', syntax: '$\\\\leq$', result: '≤' },
    { label: 'Greater Than or Equal', syntax: '$\\\\geq$', result: '≥' },
    { label: 'Percent', syntax: '\\\\%', result: '%' },
    { label: 'Dollar', syntax: '\\\\$', result: '$' },
    { label: 'Ampersand', syntax: '\\\\&', result: '&' },
    { label: 'Hash', syntax: '\\\\#', result: '#' },
  ],
  shortcuts: [
    { label: 'Open Quick Help', syntax: 'Ctrl + / (or Cmd + /)', result: 'Toggle this help panel' },
    { label: 'Open Fullscreen Composer', syntax: 'Ctrl + Shift + F', result: 'Open fullscreen composer overlay' },
    { label: 'Close Modal / Go Back', syntax: 'ESC', result: 'Close any open modal or navigate back' },
    { label: 'Alpha Symbol', syntax: 'Ctrl + Alt + A', result: 'Insert \\\\alpha in fullscreen composer' },
    { label: 'Beta Symbol', syntax: 'Ctrl + Alt + B', result: 'Insert \\\\beta in fullscreen composer' },
    { label: 'Gamma Symbol', syntax: 'Ctrl + Alt + G', result: 'Insert \\\\gamma in fullscreen composer' },
    { label: 'Delta Symbol', syntax: 'Ctrl + Alt + D', result: 'Insert \\\\delta in fullscreen composer' },
    { label: 'Epsilon Symbol', syntax: 'Ctrl + Alt + E', result: 'Insert \\\\epsilon in fullscreen composer' },
    { label: 'Theta Symbol', syntax: 'Ctrl + Alt + T', result: 'Insert \\\\theta in fullscreen composer' },
    { label: 'Lambda Symbol', syntax: 'Ctrl + Alt + L', result: 'Insert \\\\lambda in fullscreen composer' },
    { label: 'Mu Symbol', syntax: 'Ctrl + Alt + M', result: 'Insert \\\\mu in fullscreen composer' },
    { label: 'Pi Symbol', syntax: 'Ctrl + Alt + P', result: 'Insert \\\\pi in fullscreen composer' },
    { label: 'Sigma Symbol', syntax: 'Ctrl + Alt + S', result: 'Insert \\\\sigma in fullscreen composer' },
    { label: 'Phi Symbol', syntax: 'Ctrl + Alt + F', result: 'Insert \\\\phi in fullscreen composer' },
    { label: 'Omega Symbol', syntax: 'Ctrl + Alt + O', result: 'Insert \\\\omega in fullscreen composer' },
    { label: 'Auto-replace: ->', syntax: 'Type -> (followed by space)', result: 'Converts to → arrow' },
    { label: 'Auto-replace: <=', syntax: 'Type <= (followed by space)', result: 'Converts to ≤' },
    { label: 'Auto-replace: >=', syntax: 'Type >= (followed by space)', result: 'Converts to ≥' },
    { label: 'Auto-replace: !=', syntax: 'Type != (followed by space)', result: 'Converts to ≠' },
    { label: 'LaTeX Autocomplete', syntax: 'Type \\\\frac then Tab', result: 'Auto-completes LaTeX commands with $$' },
    { label: 'Switch to Mindboard', syntax: '1', result: 'Quickly switch to Mindboard tab' },
    { label: 'Switch to Chat', syntax: '2', result: 'Quickly switch to Chat tab' },
    { label: 'Switch to Memes', syntax: '3', result: 'Quickly switch to Memes tab' },
    { label: 'Send Message', syntax: 'Ctrl + Enter (in chat)', result: 'Send message while in chat input' },
    { label: 'View GIF Fullscreen', syntax: 'Click on GIF', result: 'Open GIF in lightbox view' },
    { label: 'Scroll to Top', syntax: 'Floating button (when scrolled)', result: 'Quickly return to top of content' },
  ],
  features: [
    { label: 'Split View Preview', syntax: 'Toggle Preview in Fullscreen', result: 'Side-by-side editing and preview - see markdown render in real-time next to editor' },
    { label: 'Safe Links', syntax: 'Click any external link', result: '5-second countdown with warning before opening external links' },
    { label: 'LaTeX Support', syntax: '$equation$ or $$equation$$', result: 'Inline and block math equations with copy buttons and error handling' },
    { label: 'Checkbox Support', syntax: '- [ ] unchecked or - [x] checked', result: 'Interactive checkboxes in markdown (read-only in preview)' },
    { label: 'Copy Equations', syntax: 'Hover over LaTeX blocks', result: 'Copy button appears to copy raw LaTeX code to clipboard' },
    { label: 'Link Preview', syntax: 'Hover over links', result: 'Small tooltip shows full URL before clicking' },
    { label: 'Image Attachments', syntax: 'Drag & drop or click Attach Images', result: 'Upload multiple images, reorder with arrows, auto-labeling' },
    { label: 'LaTeX Autocomplete', syntax: 'Type \\\\ in fullscreen composer', result: 'Intelligent LaTeX command suggestions with Tab/Enter completion' },
    { label: 'Math Symbol Shortcuts', syntax: 'Ctrl+Alt+[Letter]', result: 'Quick access to Greek letters and math symbols' },
    { label: 'Auto-replacements', syntax: 'Type ->, <=, >=, !=', result: 'Automatically converts to proper symbols (→, ≤, ≥, ≠)' },
  ],
};

/**
 * Tips for each category - shown at the bottom of the tab
 */
export const QUICK_REFERENCE_TIPS = {
  latex: {
    title: 'Pro Tips:',
    icon: '💡',
    tips: [
      'Use $...$ for inline math, $$...$$ for display (centered) math',
      'For matrices, use: \\\\begin{bmatrix} ... \\\\end{bmatrix}',
      'Common symbols: \\\\infty (∞), \\\\approx (≈), \\\\equiv (≡), \\\\neq (≠), \\\\leq (≤), \\\\geq (≥)',
      'Escape special characters with backslash: \\\\%, \\\\$, \\\\&, \\\\#',
      'In fullscreen composer, type \\\\ to trigger LaTeX autocomplete',
    ],
  },
  code: {
    title: 'Callout Types Available:',
    icon: '💡',
    tips: [
      '[!note] - General notes and information',
      '[!tip] / [!info] - Helpful suggestions',
      '[!warning] - Important cautions',
      '[!danger] - Critical warnings',
      '[!success], [!question], [!quote], [!example]',
    ],
  },
  markdown: {
    title: 'Pro Tips:',
    icon: '💡',
    tips: [
      'Combine formatting: ***bold italic***',
      'Nested lists: Use 2 spaces or tab for indentation',
      'Line break: End line with two spaces or use <br>',
      'Escape special characters: \\\\*, \\\\_, \\\\[, \\\\], \\\\(, \\\\)',
    ],
  },
  shortcuts: {
    title: 'Productivity Boost:',
    icon: '⚡',
    tips: [
      'Master keyboard shortcuts to navigate faster and boost productivity',
      'Number keys (1, 2, 3) work when not typing in an input field',
      'Press ESC multiple times to close nested modals and go back to rooms',
      'GIFs in chat are clickable - click any GIF to view fullscreen with zoom',
    ],
  },
  features: {
    title: 'New Features:',
    icon: '✨',
    tips: [
      'Split View shows live markdown preview side-by-side in fullscreen',
      'Safe Links protect you with 5-second warning before opening external sites',
      'LaTeX Equations support inline ($...$) and block ($$...$$) math with copy buttons',
      'Checkboxes render as interactive elements in task lists',
      'All LaTeX equations have error handling and display raw code if rendering fails',
    ],
  },
  symbols: {
    title: 'Quick Access:',
    icon: '🔣',
    tips: [
      'All symbols work in both inline ($...$) and display ($$...$$) math mode',
      'Use keyboard shortcuts in fullscreen composer for faster input',
      'Combine symbols: $\\\\alpha^2 + \\\\beta^2 \\\\approx \\\\pi$',
    ],
  },
};
