# MedSnap

A full-stack medical records app that uses **QR codes** to open a patient record and an **AI chatbot** for health questions.

MedSnap is a demo. It has no login, so use made-up data only.

## Screenshots

The screenshots use made-up sample data.

**Patient form and QR code**

![Patient form with the generated QR code](docs/screenshots/patient-form-and-qr-code.png)

**Patient record opened from the QR code**

![Patient record page](docs/screenshots/patient-record.png)

**AI chat**

![AI chat tab](docs/screenshots/ai-chat.png)

## Features

### Patient Records & QR Codes
- Create patient profiles with name, date of birth, allergies, medications, and chronic conditions
- Each patient gets a unique human-readable ID (e.g. `VEDANT-48210`)
- A QR code is generated for every patient. Scan it to open the full record
- QR codes encode a shareable URL that works on any device on the same network

### AI Medical Chatbot
- Chat with an AI assistant powered by OpenAI (GPT-3.5 Turbo)
- Ask about symptoms, medications, or general health questions
- The chatbot can look up patient records from the database by name or patient ID
- Reminds the user to consult a professional

### Voice Input
- Speech-to-text using the Web Speech API
- Dictate patient information to auto-fill the registration form
- Or describe symptoms verbally and send them directly to the AI chatbot

### QR Scanner
- Camera-based QR code scanning using `html5-qrcode`
- Manual patient ID lookup as a fallback
- Displays the full patient record in a clean, readable card

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Tailwind CSS 3                |
| Backend   | Node.js, Express 4                      |
| Database  | MongoDB Atlas (Mongoose ODM)            |
| AI        | OpenAI API (GPT-3.5 Turbo)             |
| QR Codes  | `qrcode.react` (generate), `html5-qrcode` (scan) |
| Speech    | Web Speech API (browser-native STT)     |

## Project Structure

```
Meditag/
├── docs/screenshots/           # Screenshots shown above
├── public/                     # HTML page and favicon
├── src/
│   ├── config.js               # Dynamic API/app URL config
│   ├── App.js                  # Main app with tabbed navigation
│   ├── index.js                # React entry point
│   ├── index.css               # Tailwind CSS imports
│   └── components/
│       ├── Header.js           # App header
│       ├── Footer.js           # App footer
│       ├── PatientForm.js      # Patient registration form + QR generation
│       ├── PatientView.js      # Direct patient record view (via URL)
│       ├── QRScanner.js        # QR scanner + manual ID lookup
│       ├── ChatBot.js          # AI chatbot with voice input
│       └── AudioInput.js       # Speech-to-text bridge component
├── backend/
│   ├── server.js               # Express server entry point
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── models/
│   │   └── Patient.js          # Patient schema with auto-generated IDs
│   ├── routes/
│   │   ├── patientRoutes.js    # Create and look up patients
│   │   └── chatRoutes.js       # AI chat endpoint with DB integration
│   ├── .env.example            # Environment variable template
│   └── package.json            # Backend dependencies
├── .env.example                # Frontend env template
├── .gitignore
├── tailwind.config.js
└── package.json                # Frontend dependencies
```

## Getting Started

### Prerequisites

- **Node.js** 18+ ([download](https://nodejs.org/))
- **MongoDB Atlas** account ([sign up free](https://cloud.mongodb.com/))
- **OpenAI API key** ([get one](https://platform.openai.com/api-keys)), optional, only needed for the AI chatbot

### 1. Clone the repository

```bash
git clone https://github.com/khatriv1/Meditag.git
cd Meditag
```

### 2. Install dependencies

```bash
# Frontend
npm install

# Backend
cd backend
npm install
cd ..
```

### 3. Configure environment variables

Create `backend/.env` from the template:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in your values:

```
MONGO_URI=<your MongoDB Atlas connection string>
PORT=5001
NODE_ENV=development
OPENAI_API_KEY=<your OpenAI API key>
```

Optional: `cp .env.example .env` turns off the source map warnings from the QR scanner package.

Get your MongoDB connection string from [cloud.mongodb.com](https://cloud.mongodb.com/) and your OpenAI key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

### 4. Run the application

Open **two terminal windows**:

```bash
# Terminal 1: Backend
cd backend
npm start
```

```bash
# Terminal 2: Frontend
npm start
```

The app opens at `http://localhost:3000` with the API on `http://localhost:5001`.

### 5. Access from your phone (optional)

Both servers are accessible on your local network. Find your IP with:

```bash
# macOS
ipconfig getifaddr en0

# Windows
ipconfig
```

Then open `http://YOUR_IP:3000` on your phone (same WiFi network).

## API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| POST   | `/api/patients/add`         | Create a new patient record          |
| GET    | `/api/patients/lookup/:id`  | Look up patient by ID or patient ID  |
| POST   | `/api/chat`                 | Send a message to the AI chatbot     |

## How It Works

1. **Register a patient**: Fill out the form with their medical data and save
2. **Get their QR code**: A unique QR code is generated containing a URL with the patient's ID
3. **Scan to retrieve**: Any device on the same network can scan the QR code to view the patient's medical record
4. **AI assistance**: Ask the chatbot about symptoms or patient-specific health questions

## License

MIT
