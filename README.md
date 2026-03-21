# SmartPDF - AI Study Companion

An AI-powered PDF summarisation web application that helps you understand documents faster with summaries, chatbot, MCQs, and key point extraction.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Python FastAPI
- **AI:** Anthropic Claude API (claude-sonnet-4-20250514)
- **PDF Parsing:** PyMuPDF

## Features

- 📄 PDF Upload with drag-and-drop (max 10 MB)
- 📝 AI-generated paragraph and bullet-point summaries
- 💬 Chatbot that answers questions from the uploaded PDF
- ✅ Auto-generated multiple choice questions (MCQs)
- 🔑 Key point extraction (keywords, definitions, important sentences)
- 🌙 Dark/Light mode toggle
- 📱 Fully responsive design

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- Python (v3.10+)
- Anthropic API Key ([get one here](https://console.anthropic.com/))

### Backend Setup

```bash
cd smartpdf/backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure API key
# Edit .env and replace "your_key_here" with your actual Anthropic API key

# Start the server
python main.py
```

The backend runs at `http://localhost:8000`.

### Frontend Setup

```bash
cd smartpdf/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs at `http://localhost:5173`.

### Environment Variables

**Backend** (`backend/.env`):
```
ANTHROPIC_API_KEY=your_key_here
```

**Frontend** (`frontend/.env`):
```
VITE_API_URL=http://localhost:8000
```

## API Endpoints

| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| GET    | /health          | Health check                       |
| POST   | /upload          | Upload PDF file                    |
| POST   | /summarize       | Generate summary from document     |
| POST   | /chat            | Chat with document content         |
| POST   | /generate-mcqs   | Generate 5 MCQs from document      |
| POST   | /key-points      | Extract keywords and key points    |

## Folder Structure

```
smartpdf/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── UploadPage.jsx
│   │   │   ├── ResultPage.jsx
│   │   │   └── AboutPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env
└── README.md
```
