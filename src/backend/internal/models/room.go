package models

type Room struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	Description string `json:"description"`
	Icon        string `json:"icon"`
	Color       string `json:"color"`
	PostCount   int    `json:"postCount"`
}

// Default STEM rooms
var DefaultRooms = []Room{
	{
		ID:          "cs",
		Name:        "Computer Science",
		Slug:        "computer-science",
		Description: "Algorithms, data structures, programming languages, and software engineering",
		Icon:        "💻",
		Color:       "#6B7280",
	},
	{
		ID:          "eng",
		Name:        "Engineering",
		Slug:        "engineering",
		Description: "Mechanical, electrical, civil, and all engineering disciplines",
		Icon:        "⚙️",
		Color:       "#71717A",
	},
	{
		ID:          "chem",
		Name:        "Chemistry",
		Slug:        "chemistry",
		Description: "Organic, inorganic, physical chemistry, and biochemistry",
		Icon:        "⚗️",
		Color:       "#52525B",
	},
	{
		ID:          "math",
		Name:        "Mathematics",
		Slug:        "mathematics",
		Description: "Calculus, algebra, statistics, and mathematical proofs",
		Icon:        "∫",
		Color:       "#64748B",
	},
	{
		ID:          "phys",
		Name:        "Physics",
		Slug:        "physics",
		Description: "Classical mechanics, quantum physics, relativity, and thermodynamics",
		Icon:        "🔬",
		Color:       "#78716C",
	},
	{
		ID:          "bio",
		Name:        "Biology",
		Slug:        "biology",
		Description: "Molecular biology, genetics, ecology, and life sciences",
		Icon:        "🧬",
		Color:       "#737373",
	},
}
