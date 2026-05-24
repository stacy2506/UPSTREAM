import { Paste } from '../types/paste';

/**
 * Dummy Questions Dataset
 * 
 * TO REMOVE FOR PRODUCTION:
 * 1. Delete this file: /data/dummy-questions.ts
 * 2. In components that import this, replace with real API calls
 * 3. Search for "DUMMY_QUESTIONS" in your codebase and remove imports
 */

export const DUMMY_QUESTIONS: Omit<Paste, 'id' | 'timestamp'>[] = [
  // ONBOARDING TUTORIAL - Complete Guide to UPSTREAM
  {
    roomId: 'compsci',
    username: 'UpstreamTeam',
    title: '🎓 Welcome to UPSTREAM! Complete Guide to Getting Started',
    content: `# Welcome to UPSTREAM! 🚀

UPSTREAM is a superfast, lightweight forum designed specifically for STEM subjects. This tutorial will guide you through all the amazing features we offer.

---

## 📝 What is UPSTREAM?

UPSTREAM is a modern forum platform where you can:
- Ask questions in specialized STEM rooms
- Share knowledge with markdown and LaTeX support
- Collaborate with real-time chat
- Share memes and lighten the mood
- Everything works blazingly fast with WebSocket technology

---

## 🎯 Quick Start

### 1. Navigate Rooms

Use the keyboard shortcuts to switch between tabs quickly:
- Press **1** for Mindboard (Q&A)
- Press **2** for Chat
- Press **3** for Memes

Or click the tabs in the sidebar!

### 2. Ask a Question

Click the **"Ask Question"** button to create a new post. You can:
- Add a title (optional)
- Write your question with full markdown support
- Attach images by dragging & dropping
- Add tags to categorize your question

### 3. Answer Questions

Browse questions and click on any to view. You can:
- Write detailed answers with formatting
- Include code examples
- Add mathematical equations
- Attach helpful images

---

## ✨ Markdown Formatting

UPSTREAM supports rich markdown formatting:

**Text Formatting:**
- **Bold text** with \`**bold**\`
- *Italic text* with \`*italic*\`
- ~~Strikethrough~~ with \`~~strikethrough~~\`
- ==Highlighted text== with \`==highlight==\`

**Lists:**

1. Numbered lists
2. Start with \`1. \`
3. Like this!

- Bullet lists
- Start with \`- \`
- Easy!

**Task Lists:**
- [ ] Unchecked task with \`- [ ]\`
- [x] Completed task with \`- [x]\`

**Code:**

Inline code: \`const x = 42;\`

Code blocks with syntax highlighting:

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('UPSTREAM'));
\`\`\`

\`\`\`python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print(fibonacci(10))  # Output: 55
\`\`\`

---

## 🔬 LaTeX Math Support

UPSTREAM has **full LaTeX support** for mathematical expressions!

**Inline Math:**
Use single dollar signs for inline math like this: $E = mc^2$

Write: \`$E = mc^2$\`

**Display Math:**
Use double dollar signs for centered equations:

$$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$

Write: \`$$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$\`

**Common Math Examples:**

1. **Fractions:** $\\frac{a}{b}$ - Use \`$\\frac{a}{b}$\`

2. **Square Roots:** $\\sqrt{x}$ - Use \`$\\sqrt{x}$\`

3. **Powers:** $x^2, x^n$ - Use \`$x^2, x^n$\`

4. **Subscripts:** $x_1, x_2$ - Use \`$x_1, x_2$\`

5. **Greek Letters:** $\\alpha, \\beta, \\gamma, \\delta, \\theta, \\lambda, \\pi, \\sigma, \\omega$

6. **Summation:** $\\sum_{i=1}^{n} x_i$ - Use \`$\\sum_{i=1}^{n} x_i$\`

7. **Integrals:** $\\int_{a}^{b} f(x)dx$ - Use \`$\\int_{a}^{b} f(x)dx$\`

8. **Matrices:**

$$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$$

Use: \`$$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$$\`

9. **Equations System:**

$$\\begin{aligned}
x + y &= 5 \\\\
2x - y &= 1
\\end{aligned}$$

10. **Set Notation:** $\\{x \\in \\mathbb{R} \\mid x > 0\\}$

**More Math Symbols:**
- Infinity: $\\infty$
- Approximately: $\\approx$
- Not equal: $\\neq$
- Less/Greater than: $\\leq$, $\\geq$
- Plus/minus: $\\pm$

**Chemistry Support:**
Chemical formulas work too! $\\ce{H2O}$, $\\ce{CO2}$, $\\ce{CH4}$

Chemical reactions: $\\ce{2H2 + O2 -> 2H2O}$

---

## ⌨️ Fullscreen Composer Features

Press **Ctrl + Shift + F** to open the fullscreen composer for the ultimate writing experience!

### Features:

**1. Split View (Active Rendering)**
- Edit on the left, preview on the right
- See your markdown render in real-time
- Toggle with the **AR** button

**2. LaTeX Autocomplete**
- Type \`\\\\\` to trigger autocomplete
- Press **Tab** or **Enter** to complete
- Supports all common LaTeX commands

**3. Math Symbol Shortcuts**
- **Ctrl + Alt + A** → α (alpha)
- **Ctrl + Alt + B** → β (beta)  
- **Ctrl + Alt + G** → γ (gamma)
- **Ctrl + Alt + D** → δ (delta)
- **Ctrl + Alt + P** → π (pi)
- **Ctrl + Alt + S** → σ (sigma)
- And many more!

**4. Quick Templates**
- Click toolbar buttons for fractions, roots, summations
- Use the Matrix Builder for complex matrices
- Insert tables with one click

**5. Auto-Replacements**
Type these and they'll auto-convert:
- \`->\` → →
- \`<=\` → ≤
- \`>=\` → ≥
- \`!=\` → ≠

**6. Markdown Toolbar**
Quick buttons for bold, italic, code, lists, quotes, and more!

---

## 📚 Tables

Create tables with pipes:

| Feature | Supported | Notes |
|---------|-----------|-------|
| Markdown | ✅ Yes | Full support |
| LaTeX | ✅ Yes | Inline & display |
| Code Highlighting | ✅ Yes | 100+ languages |
| Tables | ✅ Yes | You're reading one! |
| Images | ✅ Yes | Drag & drop |

---

## 💡 Callouts

Create special callouts for important information:

> [!note] General Information
> This is a note callout. Use it for general information.

> [!tip] Pro Tip
> This is a tip callout. Use it for helpful suggestions.

> [!warning] Important Warning
> This is a warning callout. Use it for important cautions.

> [!danger] Critical Issue
> This is a danger callout. Use it for critical warnings.

Syntax: \`> [!type] Title\\n> Content\`

Types: \`note\`, \`tip\`, \`info\`, \`warning\`, \`danger\`, \`success\`, \`question\`

---

## ⌨️ Keyboard Shortcuts

Master these shortcuts to become a power user:

**Navigation:**
- **1** - Switch to Mindboard
- **2** - Switch to Chat
- **3** - Switch to Memes
- **ESC** - Close modals / Go back

**Composing:**
- **Ctrl + Shift + F** - Open fullscreen composer
- **Ctrl + /** - Open quick help reference
- **Ctrl + Enter** - Send chat message

**In Fullscreen Composer:**
- **Ctrl + Alt + [Letter]** - Insert Greek letters
- **Tab** - Complete LaTeX commands
- **ESC** - Close composer

---

## 💬 Global Chat Features

The chat supports advanced features:

**1. Reply to Messages**
- Click the reply button on any message
- WhatsApp-style reply preview
- Threads stay organized

**2. GIF Support**
- Click the GIF button to browse
- Search for any GIF
- Click GIFs to view fullscreen

**3. Rate Limiting**
- Prevents spam
- Fair usage for everyone

**4. Rich Formatting**
- Full markdown support in chat
- LaTeX equations in messages
- Code snippets

---

## 🖼️ Image Attachments

**Upload Images:**
- Drag & drop anywhere
- Click "Attach Images" button
- Multiple images supported

**Manage Images:**
- Auto-labeling based on filename
- Reorder with arrow buttons
- Remove unwanted images
- Preview before posting

**Image Display:**
- Click any image to view fullscreen
- Zoom and pan support
- Beautiful lightbox view

---

## 🎨 Memes Section

Share laughs with the community:
- Upload memes easily
- Browse community memes
- Upvote your favorites
- Comment on memes
- Filter by tags

---

## 🔍 Quick Help

Press **Ctrl + /** or click the **?** button to access:

**Tabs:**
- **Markdown** - All markdown syntax
- **LaTeX** - Math expressions
- **Code** - Code blocks & callouts
- **Symbols** - Special characters
- **Keys** - Keyboard shortcuts
- **Features** - App features

Each example has a **Copy** button for instant use!

---

## 🎯 Pro Tips

1. **Use the fullscreen composer** for long posts - it's way more powerful!

2. **Master keyboard shortcuts** - They'll save you tons of time

3. **Type \`\\\\\`** in fullscreen to autocomplete LaTeX commands

4. **Preview before posting** - Toggle the preview mode to see how it looks

5. **Use the Quick Help** - Press Ctrl + / for instant reference

6. **Try the Matrix Builder** - Build complex matrices visually

7. **Drag images directly** - No need to click buttons

8. **Use callouts** - Make important information stand out

9. **Tag your questions** - Help others find your content

10. **Check the dark mode** - UPSTREAM looks amazing in both themes!

---

## 🌟 Community Guidelines

- **Be respectful** - Treat others how you want to be treated
- **Stay on topic** - Keep discussions relevant to STEM
- **Help others** - Share your knowledge generously
- **Search first** - Your question might already be answered
- **Format well** - Use markdown for readable posts
- **Cite sources** - Give credit where it's due

---

## 🚀 Ready to Go!

You're now ready to make the most of UPSTREAM! Here's what to do next:

1. ✅ Browse questions in your favorite STEM room
2. ✅ Try the fullscreen composer (Ctrl + Shift + F)
3. ✅ Ask your first question
4. ✅ Join the global chat
5. ✅ Share a meme to lighten the mood
6. ✅ Help answer someone's question

**Happy learning and collaborating on UPSTREAM!** 🎉

*Remember: Press Ctrl + / anytime for the Quick Reference guide!*`,
    tags: ['tutorial', 'onboarding', 'getting-started', 'help'],
    upvotes: 100,
    views: 500,
    replies: [],
    images: [],
  },
];

export default DUMMY_QUESTIONS;
