# SkillBridge ATS  
This is an AI-powered Applicant Tracking System (ATS) and resume parser. It evaluates uploaded resumes against specific job descriptions to provide match percentages, formatting suggestions, skill gap analysis, and tailored mini-project recommendations for portfolio building.

**Tech Stack:** Node.js, Express.js, JS, HTML5/CSS3, LangChain (@langchain/google-genai), Google Gemini 1.5 Flash, Zod, Multer, pdf-parse.

### How does this work?

This project operates through a seamless frontend-to-backend pipeline with an orchestrated LLM layer.

*Frontend*: A responsive webpage where users add job requirements and upload their resume.  
*Backend*: A Node.js server that receives the PDF and extracts the raw text.  
*AI Analysis*: Gemini evaluates the resume against the job details and returns a clear match score, skill gaps, and project ideas.  

### How do I run this?

You need to have Node.js installed and a Google Gemini API key.

* Clone the repository and navigate into the project folder.
* Run `npm install` to install all dependencies (Express, LangChain, Multer, Zod, etc.).
* Create a `.env` file in the root directory and add your key: `GEMINI_API_KEY=your_api_key_here`.
* Run `npm start` (or `node server.js`) to launch the local development server.
* Open your browser and navigate to `http://localhost:3000` (or your configured port).

### Custom Usage & Interaction

*Dynamic Customization:* You can manually add custom skills or specific job description keywords in the frontend tag chips before uploading a resume to force the LLM to check for specific domain alignments.
*API Testing:* You can bypass the UI and hit the backend directly. Send a `POST` request to `/api/analyze` using a tool like Postman with a `multipart/form-data` payload containing the `resume` (file) and `jobDescription` (text).

### I am done experimenting with this project

* Press `Ctrl + C` in your terminal to stop the Node.js server.
* Since this project relies on an external LLM provider, remember to check your Google AI Studio dashboard to monitor your API usage if you processed a large batch of test resumes.

### Screenshots

*Home Page / Upload Interface* 
<img width="947" height="474" alt="Screenshot 2026-08-14 223755" src="https://github.com/user-attachments/assets/8828bccb-0b46-4e07-ad7f-23815f776d08" />

*Evaluation Scorecard & Skill Gaps* 
<img width="948" height="466" alt="Screenshot 2026-08-14 224408" src="https://github.com/user-attachments/assets/70410b55-6c5c-473c-a31b-05a8455ba2c7" />

*Project Recommendations*
<img width="948" height="474" alt="Screenshot 2026-08-14 224433" src="https://github.com/user-attachments/assets/b4b9c3a7-6d00-480f-b680-584b173dcb39" />

