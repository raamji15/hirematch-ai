import re

import pdfplumber


def extract_text_from_pdf(file_path: str) -> str:
    text_parts: list[str] = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts).strip()


COMMON_SKILLS = {
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust",
    "react", "next.js", "nextjs", "node.js", "nodejs", "fastapi", "django",
    "flask", "sql", "postgresql", "mysql", "mongodb", "redis", "docker",
    "kubernetes", "aws", "azure", "gcp", "git", "linux", "html", "css",
    "tailwind", "machine learning", "deep learning", "nlp", "tensorflow",
    "pytorch", "pandas", "numpy", "scikit-learn", "figma", "agile", "scrum",
    "rest", "graphql", "ci/cd", "terraform", "ansible", "spring", "express",
    "vue", "angular", "swift", "kotlin", "ruby", "php", "laravel", "spark",
    "hadoop", "tableau", "power bi", "excel", "communication", "leadership",
}


def extract_skills_from_text(text: str) -> list[str]:
    lower = text.lower()
    found: set[str] = set()
    for skill in COMMON_SKILLS:
        if skill in lower:
            found.add(skill.title() if len(skill) > 3 else skill.upper())
    # Also pick capitalized tech-like tokens
    tokens = re.findall(r"\b[A-Z][a-zA-Z+#.]{1,20}\b", text)
    for t in tokens[:30]:
        if t.lower() in COMMON_SKILLS:
            found.add(t)
    return sorted(found)
