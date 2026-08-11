import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import cors from 'cors';
import dotenv from 'dotenv';
import { z } from 'zod';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatPromptTemplate } from '@langchain/core/prompts';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const upload = multer({ storage: multer.memoryStorage() });

// 1. Initialize LangChain Gemini Model
const model = new ChatGoogleGenerativeAI({
  model: 'gemini-2.5-flash',
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2
});

// 2. Define Structured Output Schema with Zod
const atsEvaluationSchema = z.object({
  atsScore: z.number().min(0).max(100).describe('Overall ATS compatibility score out of 100'),
  domainMatch: z.string().describe('Short evaluation summary of candidate fit for the target domain'),
  missingSkills: z.array(z.string()).describe('List of critical missing technical skills or concepts'),
  recommendedChanges: z.array(z.string()).describe('Actionable bullet points to improve resume structure and content'),
  recommendedProjects: z.array(
    z.object({
      title: z.string().describe('Mini-project title'),
      description: z.string().describe('2-sentence summary of what to build'),
      targetSkill: z.string().describe('The missing skill this project addresses')
    })
  ).describe('List of 2-3 mini-project ideas to address identified skill gaps')
});

// 3. Expanded Domain Knowledge Base (RAG Context Store)
const domainKnowledgeBase = {
  "Computer Science & Software Engineering": {
    coreSkills: ["Algorithms", "Data Structures", "System Design", "Git", "Clean Code", "OOP/Functional Programming", "Unit Testing"],
    bestPractices: "Require clear evidence of software design patterns, optimized code complexity, API integrations, and production deployment links.",
    commonGaps: ["Lack of live production links", "Missing unit testing details", "Unquantified performance improvements"]
  },
  "Data, AI & Analytics": {
    coreSkills: ["Python", "SQL", "Pandas", "Scikit-Learn", "Machine Learning", "Data Visualization", "Model Evaluation"],
    bestPractices: "Require metric quantifications (Accuracy, Precision, F1-Score), model deployment details, and distinct algorithm names.",
    commonGaps: ["Lack of model deployment", "Missing quantitative metrics", "Vague dataset descriptions"]
  },
  "Finance, Accounting & FinTech": {
    coreSkills: ["Financial Modeling", "Valuation", "Accounting Standards", "Excel/VBA", "Risk Assessment", "Financial Analysis", "SQL/Python"],
    bestPractices: "Emphasize quantitative financial metrics, regulatory compliance, transaction audit trails, and data accuracy.",
    commonGaps: ["Vague financial metrics", "Missing regulatory compliance context", "Lack of portfolio or modeling evidence"]
  },
  "Hardware, Electrical & Embedded Engineering": {
    coreSkills: ["C/C++", "Circuit Design", "Microcontrollers", "PCB Layout", "Embedded Systems", "FPGA", "Signal Processing"],
    bestPractices: "Focus on strict technical specifications (using nominal voltage, frequency tolerances), hardware testing procedures, and schematic design.",
    commonGaps: ["Informal or unprofessional terminology", "Missing hardware specs", "Unclear bench testing methodologies"]
  },
  "Marketing, E-Commerce & Growth": {
    coreSkills: ["SEO/SEM", "Google Analytics", "Content Strategy", "Conversion Rate Optimization (CRO)", "Copywriting", "A/B Testing"],
    bestPractices: "Quantify growth metrics, campaign ROI, traffic increases, customer acquisition costs (CAC), and retention rates.",
    commonGaps: ["Missing performance metrics", "Generic campaign descriptions", "Unquantified growth impact"]
  },
  "Product, Design & Project Management": {
    coreSkills: ["Agile/Scrum", "User Research", "Wireframing/Figma", "Roadmap Planning", "Jira", "KPI Tracking", "Stakeholder Management"],
    bestPractices: "Emphasize user-centered design processes, product metrics, feature delivery timelines, and cross-functional team coordination.",
    commonGaps: ["Lack of measurable product outcomes", "Missing user testing details", "Vague project ownership bounds"]
  },
  "Healthcare, BioTech & Life Sciences": {
    coreSkills: ["Data Analysis", "Clinical Research", "HIPAA/Regulatory Compliance", "Lab Protocols", "Statistical Analysis", "Bioinformatics"],
    bestPractices: "Highlight research methodology rigor, regulatory compliance adherence, lab instrumentation proficiency, and peer-reviewed outputs.",
    commonGaps: ["Missing regulatory compliance proof", "Vague research scopes", "Unclear statistical methods"]
  },
  "Business, Consulting & Strategy": {
    coreSkills: ["Market Analysis", "Strategic Planning", "Data Interpretation", "Excel/PowerPoint", "Process Optimization", "Client Communication"],
    bestPractices: "Quantify business growth, revenue generation, operational efficiency gains, and structured problem-solving frameworks.",
    commonGaps: ["Unclear business impact", "Overly generic responsibility bullets", "Lack of quantified achievements"]
  }
};

// Dynamic Context Lookup
function getDomainContext(selectedDomain) {
  return domainKnowledgeBase[selectedDomain] || {
    coreSkills: ["Core domain skills", "Industry tools", "Targeted domain knowledge"],
    bestPractices: `Evaluate strictly against standards and best practices for: ${selectedDomain}. Highlight practical project experience and quantified achievements.`,
    commonGaps: ["Generic bullet points", "Missing domain-specific terminology", "Lack of measurable outcomes"]
  };
}

// 4. Express Analysis Endpoint
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file || !req.body.domain) {
      return res.status(400).json({ error: 'Please upload a PDF resume and specify a target domain.' });
    }

    const domain = req.body.domain;

    // Parse PDF Text
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Unable to extract text from the uploaded PDF.' });
    }

    // Retrieve Domain Context (Preset or Custom Fallback)
    const domainContext = getDomainContext(domain);

    // Build LangChain Prompt Template
    const promptTemplate = ChatPromptTemplate.fromMessages([
      [
        "system",
        `You are an expert ATS evaluator. Evaluate the provided resume against the domain benchmarks.
        
        TARGET DOMAIN / KEYWORDS: {domain}
        BENCHMARK CORE SKILLS: {coreSkills}
        BEST PRACTICES: {bestPractices}
        COMMON GAPS TO LOOK FOR: {commonGaps}`
      ],
      [
        "human",
        `APPLICANT RESUME TEXT:
        """
        {resumeText}
        """`
      ]
    ]);

    // Create Structured Runnable Chain
    const structuredLlm = model.withStructuredOutput(atsEvaluationSchema);
    const chain = promptTemplate.pipe(structuredLlm);

    // Execute Chain
    const analysisResult = await chain.invoke({
      domain: domain,
      coreSkills: domainContext.coreSkills.join(', '),
      bestPractices: domainContext.bestPractices,
      commonGaps: domainContext.commonGaps.join(', '),
      resumeText: resumeText
    });

    return res.json(analysisResult);

  } catch (error) {
    console.error('Error executing LangChain ATS Pipeline:', error);
    return res.status(500).json({ error: 'Internal server error while processing resume.' });
  }
});

app.listen(port, () => {
  console.log(`SkillBridge ATS Server running at http://localhost:${port}`);
});