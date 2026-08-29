# SkillBridge ATS  
This is an AI-powered Applicant Tracking System (ATS) and resume parser. It evaluates uploaded resumes against specific job descriptions to provide match percentages, formatting suggestions, skill gap analysis, and tailored mini-project recommendations for portfolio building.

**Tech Stack:** Node.js, Express.js, Vanilla JavaScript, HTML5/CSS3, LangChain (@langchain/google-genai), Google Gemini 1.5 Flash, Zod, Multer, pdf-parse.

### How does this work?

This project operates through a seamless frontend-to-backend pipeline with an orchestrated LLM layer.

* **Frontend:** A custom responsive UI with glassmorphism cards handles PDF file selection and dynamic role/skill tag generation using Vanilla JS.
* **Backend:** Node.js and Express manage the REST API routing. Multer handles in-memory PDF uploads, and pdf-parse extracts the raw text.
* **AI Orchestration:** LangChain manages the prompt templates and context passing to Gemini 1.5 Flash. A domain knowledge base acts as a RAG layer for industry benchmarks, while Zod enforces strict JSON output parsing to ensure deterministic ATS scoring and structured UI rendering.

### How do I run this?

You need to have Node.js installed and a Google Gemini API key.

* Clone the repository and navigate into the project folder.
* Run `npm install` to install all dependencies (Express, LangChain, Multer, Zod, etc.).
* Create a `.env` file in the root directory and add your key: `GEMINI_API_KEY=your_api_key_here`.
* Run `npm start` (or `node server.js`) to launch the local development server.
* Open your browser and navigate to `http://localhost:3000` (or your configured port).

### Custom Usage & Interaction

* **Dynamic Customization:** You can manually add custom skills or specific job description keywords in the frontend tag chips before uploading a resume to force the LLM to check for specific domain alignments.
* **API Testing:** You can bypass the UI and hit the backend directly. Send a `POST` request to `/api/analyze` using a tool like Postman with a `multipart/form-data` payload containing the `resume` (file) and `jobDescription` (text).

### I am done experimenting with this project

* Press `Ctrl + C` in your terminal to stop the Node.js server.
* Since this project relies on an external LLM provider, remember to check your Google AI Studio dashboard to monitor your API usage if you processed a large batch of test resumes.

### Screenshots

* **Home Page / Upload Interface:** `![Home Page](./docs/home.png)`
* **Evaluation Scorecard & Skill Gaps:** `![Scorecard](./docs/scorecard.png)`
* **Project Recommendations:** `![Projects](./docs/projects.png)`
