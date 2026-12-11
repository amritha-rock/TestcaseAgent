
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database.mongodb import test_cases_collection
from app.models.scenario_input import ScenarioInput
from app.services.test_case_generator import TestCaseGenerator
from app.services.document_reader import read_document


app = FastAPI(
    title="Test Case Generation Agent",
    description="AI-powered detailed test case generation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

generator = TestCaseGenerator()

SUPPORTED_EXTENSIONS = (
    ".docx", ".xlsx", ".xls", ".pdf", ".txt",
    ".csv", ".pptx", ".png", ".jpg", ".jpeg",
    ".tif", ".tiff", ".bmp"
)


@app.get("/")
async def home():
    return {
        "message": "Test Case Agent is running!",
        "status": "success"
    }


@app.post("/extract-document")
async def extract_document_endpoint(file: UploadFile = File(...)):
    filename = file.filename or ""

    if not filename.lower().endswith(SUPPORTED_EXTENSIONS):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB."
        )

    try:
        extracted_text = read_document(filename, content)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable content found in the document."
            )

        return {
            "status": "success",
            "filename": filename,
            "extracted_text": extracted_text
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail=f"Could not read document: {str(error)}"
        )

    finally:
        await file.close()


@app.post("/generate-test-cases-from-file")
async def generate_test_cases_from_file(file: UploadFile = File(...)):
    filename = file.filename or ""

    if not filename.lower().endswith(SUPPORTED_EXTENSIONS):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB."
        )

    try:
        extracted_text = read_document(filename, content)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable content found in the document."
            )

        scenario = ScenarioInput(
            scenario=extracted_text
        )

        result = generator.generate(scenario)

        if not result:
            return []

        documents = [
            case.model_dump() if hasattr(case, "model_dump") else case
            for case in result
        ]

        test_cases_collection.insert_many(documents)

        return result

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document test case generation failed: {str(error)}"
        )

    finally:
        await file.close()


@app.post("/generate-test-cases")
async def generate_test_cases(scenario: ScenarioInput):
    try:
        result = generator.generate(scenario)

        if not result:
            return []

        documents = [
            case.model_dump() if hasattr(case, "model_dump") else case
            for case in result
        ]

        test_cases_collection.insert_many(documents)

        return result

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Test case generation or database saving failed: {str(error)}"
        )

@app.get("/test-cases")
def get_test_cases():
    try:
        test_cases = list(test_cases_collection.find({}, {"_id": 0}))
        return test_cases
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve test cases: {str(error)}"
        )

