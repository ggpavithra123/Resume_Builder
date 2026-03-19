import Resume from "../models/Resume.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ Initialize Gemini correctly
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ Helper to extract JSON safely
const extractJsonObject = (text) => {
  try {
    let cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start !== -1 && end !== -1) {
      cleaned = cleaned.substring(start, end + 1);
    }

    return JSON.parse(cleaned);
  } catch (err) {
    console.log("❌ JSON parse error:", err.message);
    return null;
  }
};

//////////////////////////////////////////////////////////
// ✅ Enhance Professional Summary
//////////////////////////////////////////////////////////

export const enhanceProfessionalSummary = async (req, res) => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const result = await model.generateContent(`
You are an expert in resume writing.

Enhance this professional summary into 1–2 powerful, ATS-friendly sentences.
Highlight key skills, experience, and career goals.

Return ONLY the improved text.

Input:
${userContent}
`);

    const enhancedContent = result.response.text();

    return res.status(200).json({ enhancedContent });
  } catch (error) {
    console.log("🔥 ERROR:", error.message);

    return res.status(500).json({
      message: "Failed to enhance summary",
      error: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// ✅ Enhance Job Description
//////////////////////////////////////////////////////////

export const enhanceJobDescription = async (req, res) => {
  try {
    const { userContent } = req.body;

    if (!userContent) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const result = await model.generateContent(`
You are an expert in resume writing.

Rewrite this job description into 1–2 strong, ATS-friendly sentences.
Use action verbs and include measurable impact if possible.

Return ONLY the improved text.

Input:
${userContent}
`);

    const enhancedContent = result.response.text();

    return res.status(200).json({ enhancedContent });
  } catch (error) {
    console.log("🔥 ERROR:", error.message);

    return res.status(500).json({
      message: "Failed to enhance job description",
      error: error.message,
    });
  }
};

//////////////////////////////////////////////////////////
// ✅ Upload Resume + Extract Structured Data
//////////////////////////////////////////////////////////

export const uploadResume = async (req, res) => {
  try {
    const { resumeText, title } = req.body;
    const userId = req.userId;

    if (!resumeText || typeof resumeText !== "string") {
      return res.status(400).json({
        message: "resumeText is required and must be a string",
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
You are an expert AI that extracts structured JSON data from resumes.

Extract structured data from this resume:

${resumeText}

Return ONLY valid JSON. No explanation. No markdown.

Format:

{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "image": "",
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "is_current": false
    }
  ],
  "project": [
    {
      "name": "",
      "type": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "graduation_date": "",
      "gpa": ""
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const rawContent = result.response.text().trim();

    const parsedData = extractJsonObject(rawContent);

    if (!parsedData) {
      console.log("⚠️ RAW AI RESPONSE:\n", rawContent);

      return res.status(502).json({
        message: "AI returned invalid JSON. Try again.",
      });
    }

    // ✅ Save to DB
    const newResume = await Resume.create({
      userId,
      title: title || "Untitled Resume",
      ...parsedData,
    });

    return res.status(200).json({
      success: true,
      resumeId: newResume._id,
    });
  } catch (error) {
    console.log("🔥 ERROR:", error.message);

    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
};