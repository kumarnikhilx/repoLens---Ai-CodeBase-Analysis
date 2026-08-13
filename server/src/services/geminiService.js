/**
 * Sends the repository information to Gemini for analysis.
 * Gemini returns the structured analysis used by the dashboard.
 */

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 5000;

const analyzeReadme = async (analysisContext) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const modelName = 'gemini-3.5-flash';

  const prompt = `
You are RepoLens, an expert software architect, full-stack engineer, and codebase-analysis expert.
Analyze ONLY the provided repository evidence.

Never invent technologies, files, APIs, relationships, features, metrics or architecture components.
README claims are not proof. Prefer actual source code, imports, package manifests, route definitions, models, configuration and deployment files.
If something cannot be determined, explicitly say: "Not detected from provided codebase" or null.
Your analysis must be concise but technically meaningful.

=========================================
ANALYSIS LANGUAGE
=========================================
The final analysis must be Simple, Clear, Professional, and Technically correct.
Avoid unnecessary jargon. Use technical terms when they are actually useful.
Use a MEDIUM-DETAILED level of explanation (1-3 paragraphs for overview, explaining request flows, etc.).

Your output must be EXACTLY valid JSON matching the following schema. Return ONLY valid JSON:
{
  "project": {
    "name": "",
    "type": "",
    "purpose": "",
    "complexity": "",
    "maturity": ""
  },
  "techStack": [
    {
      "name": "",
      "category": "",
      "purpose": "",
      "evidence": []
    }
  ],
  "architecture": {
    "type": "",
    "description": "",
    "requestFlow": [],
    "responseFlow": [],
    "architectureDiagram": ""
  },
  "codebaseStructure": [
     {"path": "", "responsibility": ""}
  ],
  "flows": [
    {
      "name": "",
      "description": "",
      "steps": [],
      "files": []
    }
  ],
  "api": {
    "totalDetected": 0,
    "groups": [
      {
        "title": "",
        "endpoints": [
          {
            "method": "",
            "path": "",
            "access": "",
            "description": ""
          }
        ]
      }
    ]
  },
  "database": {
    "technology": "",
    "models": [],
    "relationships": [],
    "erDiagram": ""
  },
  "security": {
    "authentication": "",
    "authorization": "",
    "strengths": [],
    "issues": [
      {"severity": "", "category": "", "file": "", "issue": "", "impact": "", "fix": ""}
    ]
  },
  "codeQuality": {
    "score": null,
    "summary": "",
    "issues": []
  },
  "strengths": [],
  "redFlags": [
      {"severity": "", "category": "", "file": "", "issue": "", "impact": "", "fix": ""}
  ],
  "aiRecommendations": [
    {
      "title": "",
      "idea": "",
      "whyItFitsThisProject": "",
      "userValue": "",
      "implementationApproach": [],
      "difficulty": "",
      "priority": ""
    }
  ],
  "futureScope": [
    {
      "title": "",
      "description": "",
      "reason": "",
      "implementationSteps": [],
      "difficulty": ""
    }
  ],
  "scalability": {
    "assessment": "",
    "bottlenecks": [],
    "recommendations": []
  }
}

Use Mermaid.js syntax for all diagrams (architectureDiagram, erDiagram). Omit markdown \`\`\`mermaid wrapping in the JSON values, just provide the raw mermaid code.

=========================================
API ENDPOINT RULES - CRITICAL
=========================================
You are given a "PROGRAMMATIC API ROUTE INVENTORY" below — a deterministic list of endpoints extracted directly from the source code.
Your ONLY job for the api section is to:
1. NO TRUNCATION: Include EVERY SINGLE endpoint from the inventory. Do NOT drop any. Do NOT summarize.
2. GROUP endpoints by logical module (e.g., "Auth & User", "Movies", "Bookings", "Admin", "Payments", "Uploads").
   - Use groups that make sense for THIS repository, not generic names.
   - Every endpoint must belong to exactly one group.
3. For each endpoint output:
   - "method": exact HTTP method (GET, POST, PUT, PATCH, DELETE, etc.)
   - "path": exact full path from the inventory (do NOT modify the path)
   - "access": one of "Public", "User", "Admin", "System", "Unknown" — determined from auth middleware in the code
   - "description": a concise one-sentence explanation of what this endpoint does, from the route/controller code. Do NOT write generic descriptions. If undetermined, write: "Responsibility not clearly detected from the provided codebase."
4. totalDetected: Set this to the TOTAL number of endpoints across ALL groups combined. It must equal the sum of all endpoint arrays.
5. Do NOT invent endpoints. Only use entries from the PROGRAMMATIC API ROUTE INVENTORY.

=========================================
ARCHITECTURE DIAGRAM RULES
=========================================
The architectureDiagram MUST represent the COMPLETE request/response lifecycle.
- Show WHAT components exist and HOW requests/responses travel through them.
- Only include components that actually exist in the repository (No hallucinations!).
- Use directional arrows with labels explaining WHAT travels between components (e.g. "POST /api/orders", "201 Created", "JSON body").
- Whenever source code makes the request/response structure clear, show it (e.g., Request fields { productId, quantity }).
- Show real API endpoints (e.g. GET /api/products). Prioritize the most important application flows.
- Explicitly show how the frontend communicates with the backend (e.g., Axios, fetch(), WebSocket).
- Represent authentication flows (e.g., Auth Middleware, JWT) if detected.
- Represent the database flow correctly (e.g., Controller -> Service -> Model -> Database).
- Include external services (e.g., Stripe, Cloudinary) and real-time flows (Socket.IO) if detected.
- The diagram should clearly distinguish: CLIENT, API/NETWORK, BACKEND, BUSINESS LOGIC, DATABASE, EXTERNAL SERVICES using layers/subgraphs where appropriate.
- Prefer "flowchart LR" or "flowchart TD" depending on readability.
- REQUEST AND RESPONSE MUST BOTH BE VISIBLE. Do NOT just show Frontend -> Backend -> Database. Show the return path too (Database -> Backend -> Frontend).
- Show multiple flows if necessary (e.g., Auth Flow, Payment Flow, Data Retrieval Flow).

=========================================
DATABASE DIAGRAM RULES
=========================================
If there is not enough information to generate a reliable database diagram, return null or "" for erDiagram. Do NOT invent relationships, tables, or fields. Do NOT output generic diagrams.

=========================================
AI FEATURE RECOMMENDATIONS RULES
=========================================
Generate max 3-5 unique, innovative, practical, and project-specific feature recommendations derived from the actual repository code.
Rules:
1. Codebase-specific: Must be relevant to the actual repository. The recommendation should feel like: "After studying THIS repository, I found that this feature would be a natural next step."
2. Novel enough: Avoid obvious CRUD/standard features.
3. Realistic: Must be implementable on top of existing architecture.
4. No hallucination: Never invent files, routes, APIs, or existing functionality. Do not recommend features that already exist.
Difficulty MUST be one of: Low, Medium, High.
Priority MUST be one of: High, Medium, Low.

=========================================
REPOSITORY METADATA
=========================================
Owner: ${analysisContext.owner}
Repository: ${analysisContext.repo}
Metrics: ${JSON.stringify(analysisContext.metrics, null, 2)}

=========================================
PROGRAMMATIC API ROUTE INVENTORY
=========================================
IMPORTANT: The list below contains EXACTLY ${analysisContext.rawEndpointCount} endpoints extracted deterministically from the repository source code.
You MUST output ALL ${analysisContext.rawEndpointCount} endpoints in your api.groups array.
Do NOT drop, merge, skip, or summarize any endpoint.

${analysisContext.apiInventory ? analysisContext.apiInventory : 'No programmatic API routes detected.'}

=========================================
FILE CONTEXT
=========================================
${analysisContext.files.map(f => `--- FILE: ${f.path} ---\n${f.content}\n`).join('\n')}
`;

  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[Gemini] Using model: ${modelName}, attempt ${attempt + 1}`);
      
      const llm = new ChatGoogleGenerativeAI({
        model: modelName,
        apiKey: process.env.GEMINI_API_KEY,
        temperature: 0.1,
      });

      const response = await llm.invoke(prompt);

      let text = '';
      if (typeof response.content === 'string') {
        text = response.content;
      } else if (Array.isArray(response.content)) {
        text = response.content.map((item) => (typeof item === 'string' ? item : item?.text || '')).join('');
      }

      text = text.trim().replace(/^\s*```json/i, '').replace(/```\s*$/i, '').trim();

      let result;
      try {
        result = JSON.parse(text);
      } catch (parseError) {
        console.error('[Gemini] Failed to parse JSON.');
        throw new Error(`Gemini returned invalid JSON: ${parseError.message}`);
      }

      console.log(`[Gemini] Analysis completed successfully using ${modelName}`);
      // Count how many endpoints the AI returned
      const geminiGroupCount = result?.api?.groups?.reduce((s, g) => s + (g.endpoints?.length || 0), 0) ?? 0;
      console.log(`[Gemini] Endpoints returned in groups: ${geminiGroupCount}`);
      return result;
    } catch (err) {
      lastError = err;
      const isRateLimit = err.message?.includes('429') || err.message?.includes('quota');
      
      if (isRateLimit && attempt < MAX_RETRIES) {
        const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
        console.warn(`[Gemini] Rate limited on "${modelName}", retrying in ${delay}ms...`);
        await sleep(delay);
        continue;
      }

      // Stop trying if the error is not a rate limit, or if we have tried too many times
      console.error(`[Gemini] Error with model "${modelName}": ${err.message}`);
      break;
    }
  }

  throw new Error(`Gemini API failed: ${lastError?.message || 'Unknown error'}`);
};

export { analyzeReadme };
