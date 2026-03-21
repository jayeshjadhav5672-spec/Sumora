import os
import uuid
import json
import fitz  # PyMuPDF
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv(override=True)

app = FastAPI(title="SmartPDF API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory document store
documents: dict[str, str] = {}

# Gemini client
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
MODEL = "gemini-2.5-flash"

# ---------- Pydantic Models ----------

class DocIdRequest(BaseModel):
    doc_id: str

class ChatRequest(BaseModel):
    doc_id: str
    user_message: str


# ---------- Helpers ----------

def _get_doc_text(doc_id: str) -> str:
    if doc_id not in documents:
        raise HTTPException(status_code=404, detail="Document not found. Please upload a PDF first.")
    return documents[doc_id]


def _call_gemini(system_prompt: str, user_message: str) -> str:
    try:
        model = genai.GenerativeModel(MODEL, system_instruction=system_prompt)
        response = model.generate_content(user_message)
        return response.text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


def _parse_json_response(text: str):
    """Try to extract JSON from Claude's response, handling markdown fences."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        # Remove markdown code fences
        lines = cleaned.split("\n")
        # Remove first line (```json or ```) and last line (```)
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines)
    return json.loads(cleaned)


# ---------- Endpoints ----------

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    # Read file bytes
    contents = await file.read()

    # Validate file size (10 MB)
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10 MB limit.")

    # Extract text with PyMuPDF
    try:
        doc = fitz.open(stream=contents, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to process PDF: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in the PDF.")

    # Store in memory
    doc_id = str(uuid.uuid4())
    documents[doc_id] = text

    return {"doc_id": doc_id, "message": "PDF uploaded and processed successfully.", "pages": len(fitz.open(stream=contents, filetype="pdf"))}


@app.post("/summarize")
async def summarize(request: DocIdRequest):
    text = _get_doc_text(request.doc_id)

    system_prompt = (
        "You are an academic summarization assistant. Generate a clear summary in 2 formats: "
        "first a paragraph summary (3-4 sentences), then 5 bullet points of key takeaways. "
        'Format as JSON: {"paragraph_summary": "string", "bullet_points": ["string"]}'
    )

    response_text = _call_gemini(system_prompt, f"Please summarize the following document:\n\n{text}")

    try:
        data = _parse_json_response(response_text)
    except json.JSONDecodeError:
        data = {"paragraph_summary": response_text, "bullet_points": []}

    return data


@app.post("/chat")
async def chat(request: ChatRequest):
    text = _get_doc_text(request.doc_id)

    system_prompt = (
        "You are a study assistant. Answer questions ONLY based on the document provided below. "
        "If the answer is not found in the document, say 'This information is not available in the "
        "uploaded document.'\n\nDocument content:\n" + text
    )

    answer = _call_gemini(system_prompt, request.user_message)
    return {"answer": answer}


@app.post("/generate-mcqs")
async def generate_mcqs(request: DocIdRequest):
    text = _get_doc_text(request.doc_id)

    system_prompt = (
        "Generate exactly 5 multiple choice questions from this document. "
        "Each question must test understanding. Return ONLY valid JSON array: "
        '[{"question": "string", "options": ["A","B","C","D"], "correct_answer": "string", "explanation": "string"}]'
    )

    response_text = _call_gemini(system_prompt, f"Generate MCQs from this document:\n\n{text}")

    try:
        data = _parse_json_response(response_text)
    except json.JSONDecodeError:
        data = []

    return {"mcqs": data}


@app.post("/key-points")
async def key_points(request: DocIdRequest):
    text = _get_doc_text(request.doc_id)

    system_prompt = (
        "Extract from this document: top 10 keywords, important definitions as key-value pairs, "
        "and 5 most important sentences. Return ONLY valid JSON: "
        '{"keywords": [], "definitions": {}, "important_sentences": []}'
    )

    response_text = _call_gemini(system_prompt, f"Extract key points from this document:\n\n{text}")

    try:
        data = _parse_json_response(response_text)
    except json.JSONDecodeError:
        data = {"keywords": [], "definitions": {}, "important_sentences": []}

    return data


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
