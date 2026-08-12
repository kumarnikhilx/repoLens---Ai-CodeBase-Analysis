# RepoLens

RepoLens is a public GitHub repository analyzer. It takes a GitHub repo URL, checks its existence and fetches its README file, then runs it through a LangGraph-orchestrated LLM analysis pipeline powered by Gemini. The result includes structured quality metrics, error flags, recommendations, and improvement suggestions displayed on a modern, dashboard-style Next.js user interface.

## Repository Structure

```text
RepoLens/
├── client/                # Next.js frontend (App Router)
├── server/                # Node.js + Express backend (MVC pattern)
├── .gitignore             # Root git ignore patterns
├── package.json           # Monorepo/root task orchestrator
└── README.md              # Project documentation (this file)
```

## Environment Variables Configuration

To run this application locally, you need to configure the following environment variables. Do **not** commit these to source control. Create a `.env` file inside the `server/` directory containing these definitions:

### Server Environment Variables (`server/.env`)

*   `PORT`: The port on which the Node/Express backend will run (e.g., `5000`).
*   `MONGODB_URI`: The connection string for your MongoDB instance (e.g., `mongodb://localhost:27017/repolens` or MongoDB Atlas link).
*   `GEMINI_API_KEY`: Your Google Gemini API key, used to perform the LLM-based README review.
*   `GITHUB_TOKEN`: (Optional, recommended) A GitHub Personal Access Token (classic or fine-grained) to increase rate limits for GitHub API requests. If omitted, unauthenticated requests are limited to 60/hr.
*   `CLIENT_URL`: The origin URL of the Next.js frontend (e.g., `http://localhost:3000`), used to configure CORS.

## Quick Start Setup

Detailed installation and setup instructions for client and server are provided in their respective directories. You can also run the entire setup from the root using scripts.

## Deployment Readiness

RepoLens is built with a decoupled architecture, making it easy to host on modern cloud platforms. The Next.js **frontend** deploys seamlessly on **Vercel** with zero configuration required. The Node.js/Express **backend** is stateless and deploys cleanly to PaaS providers like **Render** or **Railway** using the standard `npm start` command. For data persistence, **MongoDB Atlas** provides a free and fully managed database cluster that connects securely via the `MONGODB_URI` environment variable.
