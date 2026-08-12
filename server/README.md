# RepoLens Express Server

This directory contains the REST API backend for RepoLens, built with Node.js, Express, Mongoose (MongoDB), and LangGraph (with the Gemini API).

## Directory Structure

*   `config/`: Setup for database connection and environment loading.
*   `models/`: Schema definitions for MongoDB storage.
*   `controllers/`: Handlers for incoming HTTP requests, validating payload, and formatting responses.
*   `routes/`: Routing endpoints connecting paths to controllers.
*   `services/`: Business logic operations (e.g., fetching GitHub info, running LangGraph pipelines).
*   `middlewares/`: Global filters (e.g., error handler, rate-limiter, validator).
*   `utils/`: Core math or text processing helpers.
