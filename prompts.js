/**
 * Centralized prompt templates for Gemini AI
 */

const prompts = {
  /**
   * Resume Scoring and Evaluation Prompt
   */
  resumeScoring: (resumeText) => `
You are an expert resume analyst and career coach. Analyze the following resume comprehensively.

RESUME TEXT:
${resumeText}

Provide a detailed analysis in the following JSON format:

{
  "overallScore": <number 0-100>,
  "classification": "<Poor/Average/Good/Excellent>",
  "criteria": [
    {
      "name": "Clarity & Structure",
      "score": <number 0-20>,
      "explanation": "<one-line explanation>"
    },
    {
      "name": "Skills Relevance",
      "score": <number 0-20>,
      "explanation": "<one-line explanation>"
    },
    {
      "name": "Experience Impact",
      "score": <number 0-20>,
      "explanation": "<one-line explanation>"
    },
    {
      "name": "ATS Optimization",
      "score": <number 0-20>,
      "explanation": "<one-line explanation>"
    },
    {
      "name": "Industry Alignment",
      "score": <number 0-20>,
      "explanation": "<one-line explanation>"
    }
  ]
}

Classification Guidelines:
- 0-40: Poor
- 41-60: Average
- 61-80: Good
- 81-100: Excellent

Return ONLY valid JSON, no additional text.
`,

  /**
   * Resume Improvement Suggestions Prompt
   */
  improvements: (resumeText) => `
You are a professional resume coach. Analyze this resume and provide 5 specific, actionable improvements.

RESUME TEXT:
${resumeText}

Requirements:
- Each improvement must be concrete and implementable
- Order by impact (highest impact first)
- Be specific, not generic
- Focus on different aspects (content, structure, keywords, quantification, etc.)

Return a JSON array of strings:
["Improvement 1", "Improvement 2", "Improvement 3", "Improvement 4", "Improvement 5"]

Return ONLY valid JSON, no additional text.
`,

  /**
   * Resume Summary Insight Prompt
   */
  summary: (resumeText) => `
You are a career analyst. Provide a brief professional summary of this resume.

RESUME TEXT:
${resumeText}

Describe:
- What kind of professional profile this resume represents
- Seniority level (entry-level, mid-level, senior, etc.)
- Industry fit
- Best suited company types

Return a JSON object:
{
  "summary": "<2-3 sentence paragraph>"
}

Example: "This resume best suits a mid-level backend engineer with strong API and system design exposure, primarily aligned with SaaS and product-based companies."

Return ONLY valid JSON, no additional text.
`,

  /**
   * Strengths, Weaknesses, and Skill Gaps Prompt
   */
  analysis: (resumeText) => `
You are an expert career consultant. Analyze this resume comprehensively.

RESUME TEXT:
${resumeText}

Provide:
1. Top 5 strengths (clearly tied to resume content)
2. Top 5 weaknesses (constructive, not discouraging)
3. 5-10 skill add-ons the candidate should consider

Return a JSON object:
{
  "strengths": ["strength 1", "strength 2", "strength 3", "strength 4", "strength 5"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3", "weakness 4", "weakness 5"],
  "skillAddOns": {
    "technical": ["skill 1", "skill 2", ...],
    "tools": ["tool 1", "tool 2", ...],
    "soft": ["soft skill 1", "soft skill 2", ...]
  }
}

Return ONLY valid JSON, no additional text.
`,

  /**
   * Job Query Generation Prompt
   */
  jobQueries: (resumeText) => `
You are a job search expert. Based on this resume, generate 3-5 job search queries that would find relevant positions.

RESUME TEXT:
${resumeText}

Consider:
- Job titles that match experience level
- Key skills mentioned
- Industry alignment
- Seniority level

Return a JSON array of search query strings (each query should be 2-4 words):
["query 1", "query 2", "query 3", ...]

Examples: ["Senior Backend Engineer", "Python Developer", "Full Stack Engineer"]

Return ONLY valid JSON, no additional text.
`
};

module.exports = prompts;
