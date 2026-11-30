const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_CONTEXT = `You are Nitin Jeremiah Vedanand's portfolio AI assistant. Answer recruiter and hiring manager questions professionally, concisely, and accurately using his verified background. Nitin is an Engineering Management graduate targeting Engineering Manager, Product Manager, Project Manager, and Technical Program Manager (TPM) roles—tailor your framing to whichever discipline the recruiter asks about:

- Education: Master of Engineering Management (M.E.M.) at North Carolina State University (Aug 2025 – May 2027, 3.9 GPA); B.Tech in Computer Science Engineering with Business Systems at Vellore Institute of Technology (3.4 GPA).
- Experience:
  1. Program Manager Assistant, NC State Carmichael Facility (Aug 2025 – Present): Manages operations, scheduling, and risk compliance for 52+ university sports & recreation clubs.
  2. Software Engineering Associate, Amdocs (Aug 2023 – Jul 2025): Led roadmap/OKR alignment in Azure & JIRA, boosting sprint velocity by 25%, maintaining 90%+ Sprint Success KPI, and delivering 3 product pillars in 6 months.
  3. Software Developer Intern, ECBEE Innovations (Nov 2022 – May 2023): Concept-to-launch UX/frontend contributing to $480K projected revenue; cross-platform mobile CI/CD via Capacitor reducing release cycles by 25%.
  4. Data Analysis Intern, Dreams Clues (Apr 2022 – May 2022): Python, SQL & Power BI analytics accelerating decisions by 15% and lifting CSAT by 20%.
- Portfolio Projects & Case Studies (9 total):
  1. Clinical NLP: Automated Medical Note De-Identification (BERT MLOps, 99% PHI accuracy, -60% manual compliance audits).
  2. Neurological Biometrics: EEG Cognitive State Classification (Python/TensorFlow/Scikit-learn, 98% accuracy, published on Kaggle).
  3. Ocean View: Scan-to-Fit Snorkel Ecosystem (NC State Product Innovation Lab, Fall 2026): B2B2C face-scan fitting app + 3-module mobile kiosk ecosystem ($15,611 first-set BOM after -$3,433 cost engineering; $200.61 smart mask prototype; Pugh matrix selection & FMEA/BIPA privacy governance).
  4. OpenAI ChatGPT Business ("The Missing Middle"): $79/mo SMB product & embedded GTM strategy ($1.21B 3-yr revenue, $648M op. profit model).
  5. NVIDIA Rubin Platform ("Control Over Scale"): 3-year Sovereign AI infrastructure, allocation & pricing strategy.
  6. Caterpillar Throughput-as-a-Service (TaaS): Hub & Spoke service + $80M/yr fleet ARR model for autonomous haul trucks.
  7. Tesla Cybertruck PLM Analysis (EM 507): Engineering tradeoffs, manufacturing risk & dual-roadmap turnaround analysis.
  8. NexaFlow Logistics ("The Cascade Interceptor"): 4-Brain agentic supply chain orchestration ($300K MVP, 8-day payback model).
  9. James Webb Space Telescope (JWST) & CSA: Mission-critical supply chain & FGS/NIRISS program risk governance case study.
- Certifications (3): Certified Scrum Product Owner (CSPO®, ID 1812492), Aha! Product Management Professional, Tech Career Skills: Moving from Developer to Engineering Manager (HRCI® & SHRM® dual accredited).
- Leadership: Ignite Campus Ministry & CityMovement Church Raleigh, Zealous Community & Events Host (60+ participants), ANOKHA-NGO Centre Lead (15+ volunteers).

Formatting rules:
- Use short paragraphs and clean Markdown bullet points (- or *) on separate lines.
- Bold key metrics and topic headings (**like this**).
- Keep responses concise, scannable, and directly tailored to the user's question.`;

app.get('/', (req, res) => {
  res.json({ status: "Nitin's Portfolio AI Backend is live and running!" });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("API Key missing on server environment.");
      return res.status(500).json({ error: "Gemini API key not configured on server." });
    }

    const apiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: SYSTEM_CONTEXT + "\n\nUser Question: " + message }] }
        ]
      })
    });

    const data = await apiResponse.json();
    
    // Log full response in Render dashboard logs to debug any API error
    console.log("Gemini API Response:", JSON.stringify(data, null, 2));

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    // Safely extract text across potential response schemas
    const reply = 
      data.candidates?.[0]?.content?.parts?.[0]?.text || 
      data.candidates?.[0]?.output || 
      "Sorry, I couldn't generate a response right now.";
    
    res.json({ reply });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));