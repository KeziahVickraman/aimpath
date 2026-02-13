# AI Research Web Application for Underfunded Caregiver and Eldercare Social Services Programmes

## 1. System Architecture

*   **Frontend:** React single-page application (SPA) built with Vite and hosted on Firebase Hosting.
*   **Backend:** Serverless functions (Firebase Functions) for API endpoints and data processing.
*   **Database:** Firestore for storing and querying data.
*   **Authentication:** Firebase Authentication for user management and access control.
*   **Storage:** Firebase Storage for storing and managing files (e.g., PDF reports, images).

## 2. Data Pipeline Workflow

1.  **Data Ingestion:**
    *   **NCSS IMPACT areas:** Data is programmatically fetched from the NCSS charity portal.
    *   **IPC annual reports:** PDF reports are uploaded to Firebase Storage.
    *   **Weak signals:** News articles and foresight drivers are ingested through a combination of RSS feeds and APIs.
2.  **Data Processing:**
    *   **PDF Extraction:** A Firebase Function is triggered on file upload to extract text and tables from PDF reports.
    *   **Data Cleaning:** Text is cleaned and pre-processed to remove irrelevant information.
    *   **Entity Recognition:** A large language model (LLM) is used to identify key entities (e.g., social service agencies, programmes, funding gaps).
3.  **Data Storage:**
    *   **Raw Data:** Raw data is stored in Firestore for auditing and traceability.
    *   **Processed Data:** Processed data is stored in a structured format for easy querying and analysis.

## 3. LLM Orchestration Flow

1.  **Data Extraction:**
    *   An LLM is used to extract key information from unstructured text (e.g., names of social service agencies, programme descriptions, funding amounts).
2.  **Entity Recognition:**
    *   The LLM is fine-tuned to recognize and classify entities relevant to the eldercare and caregiver sector.
3.  **Relationship Analysis:**
    *   The LLM is used to identify relationships between entities (e.g., which agencies run which programmes, what are the funding sources for each programme).

## 4. Core Backend APIs

*   **`POST /api/programmes`:** Creates a new programme.
*   **`GET /api/programmes`:** Returns a list of all programmes.
*   **`GET /api/programmes/:id`:** Returns a single programme by ID.
*   **`PUT /api/programmes/:id`:** Updates a programme.
*   **`DELETE /api/programmes/:id`:** Deletes a programme.
*   **`POST /api/search`:** Accepts keywords and/or a file to perform a search and analysis.

## 5. Database Schema

*   **`programmes` collection:**
    *   `name` (string)
    *   `description` (string)
    *   `agency` (string)
    *   `funding_gap` (number)
*   **`agencies` collection:**
    *   `name` (string)
    *   `description` (string)
*   **`reports` collection:**
    *   `name` (string)
    *   `url` (string)

## 6. Risk & Guardrails

*   **Data Quality:** A data validation pipeline is implemented to ensure the accuracy and reliability of the data.
*   **Error Handling:** A robust error handling system is in place to catch and log errors.
*   **Auditing:** All data changes are logged to provide a complete audit trail.
*   **Explainability:** The LLM's decision-making process is made transparent through the use of attention mechanisms and other interpretability techniques.

## 7. Search and Analysis

*   **Keyword Search:** Users can search for social services programmes by keyword.
*   **News Article Analysis:** The application will search for relevant news articles from the Straits Times and CNA (placeholders for now).
*   **PDF Analysis:** Users can upload PDF documents for analysis.
*   **Output:** The search results will be displayed in a table format with the following columns:
    *   Social services agency
    *   Domain (eldercare, kids with special needs)
    *   Caregiving programme
    *   Funding gaps
