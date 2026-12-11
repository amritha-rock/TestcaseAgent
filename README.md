# TestcaseAgent 🤖

**AI-Powered Software Test Case Generation System**

TestcaseAgent is an AI-powered web application designed to simplify software testing by automatically generating structured test cases from user-provided requirements and test scenarios.

It uses Google's Gemini AI to generate meaningful test cases and provides a user-friendly interface to view, manage, and download the generated results.

## ✨ Features

- **AI-Powered Test Case Generation:** Generate test cases using Google Gemini AI.
- **Document Upload:** Upload requirement or scenario documents.
- **Manual Scenario Input:** Enter test scenarios directly.
- **Optional IDs:** Scenario ID and Requirement ID are optional.
- **Structured Output:** Generate test cases with organized fields following the selected test case template.
- **Unique Test Case IDs:** Automatically assign unique IDs to generated test cases.
- **Test Case History:** Store and retrieve previously generated test cases using MongoDB.
- **Download Options:** Download generated test cases in CSV and JSON formats.
- **Interactive Interface:** View and manage generated test cases through a React-based frontend.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js, TypeScript |
| Styling | CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Database | MongoDB |
| API Documentation | FastAPI Swagger UI |
| Version Control | Git and GitHub |

## 📁 Project Structure

```text
TestcaseAgent/
│
├── app/
│   ├── api/
│   ├── database/
│   ├── models/
│   ├── services/
│   └── main.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── App.css
│   ├── package.json
│   └── index.html
│
├── test_gemini.py
├── test_model.py
├── test_scenario.py
├── .gitignore
└── README.md
```

## ⚙️ Prerequisites

Before running the application, install:

- Python
- Node.js and npm
- MongoDB
- Google Gemini API key

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/amritha-rock/TestcaseAgent.git
cd TestcaseAgent
```

### 2. Backend Setup

Create and activate a Python virtual environment.

**Windows:**

```bash
python -m venv venv
venv\Scripts\activate
```

Install the backend dependencies using your project's dependency file.

```bash
pip install -r requirements.txt
```

Configure your environment variables in a `.env` file, including your Gemini API key and MongoDB connection settings.

**Important:** Use the exact environment variable names expected by the backend configuration.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder.

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 🔄 Application Workflow

1. Open the TestcaseAgent application.
2. Upload a requirements document or enter a test scenario manually.
3. Provide Scenario ID and Requirement ID if available.
4. Submit the input for AI-powered test case generation.
5. Review the generated test cases.
6. Download the results in CSV or JSON format.
7. Access previously generated test cases through the history section.

## 🔐 Environment Variables

Sensitive configuration values should be stored in a local `.env` file.

Typical configuration includes:

- Gemini API key
- MongoDB connection URI
- Other backend configuration values

**Never commit your `.env` file or expose API keys publicly.**

## 🧪 Testing

The project includes test scripts for checking different components:

```bash
python test_gemini.py
python test_model.py
python test_scenario.py
```

Run these scripts from the project root after configuring the required environment variables and dependencies.

## 🔮 Future Enhancements

- Excel and PDF export support.
- Advanced test case filtering and searching.
- Test execution and reporting integration.
- Enhanced AI-generated test coverage.
- Additional testing frameworks and integrations.

## 👩‍💻 Author

**Amritha**

GitHub: [amritha-rock](https://github.com/amritha-rock)

---

⭐ If you find this project useful, consider giving the repository a star!