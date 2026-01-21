# IHK-Lernkarten
This is a tool for people who want to learn for the APT1


# APT-Erfolg - IHK Lernplattform

Eine vollständige webbasierte Lernplattform zur Vorbereitung auf die IHK-Abschlussprüfung Teil 1 (APT1) mit Spaced Repetition, Gamification und Boss-Fight-Modus.

## 🎯 Features

- ✅ **Spaced Repetition System (Leitner)** - Optimiertes Lernen durch wissenschaftlich fundierte Wiederholungsintervalle
- ✅ **Gamification** - XP, Level, Badges und Achievements
- ✅ **Boss-Fight-Modus** - Zeitbasierte Herausforderungen
- ✅ **JWT-Authentifizierung** - Sichere Benutzerverwaltung
- ✅ **Adaptive Schwierigkeit** - Karten passen sich dem Lernfortschritt an
- ✅ **4 Themengebiete** - Hardware, Netzwerk, Programmierung, WiSo
- ✅ **Responsive Design** - Optimiert für Desktop und Mobile

## 🏗️ Architektur

**Three-Tier-Architecture:**
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Node.js + Express + Sequelize ORM
- **Database:** PostgreSQL 15

## 📋 Voraussetzungen

### Mit Docker (empfohlen):
- Docker Desktop (Windows/Mac) oder Docker Engine (Linux)
- Docker Compose

### Ohne Docker:
- Node.js 18 oder höher
- PostgreSQL 15
- npm oder yarn

## 🚀 Installation & Start

### Option 1: Mit Docker (Schnellstart)

```bash
# Repository clonen
git clone <repository-url>
cd apt-erfolg

# Mit Docker Compose starten
docker-compose up -d

# Datenbank mit Beispieldaten füllen
docker-compose exec backend npm run seed

# Fertig! App läuft auf:
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

### Option 2: Lokale Installation

#### Backend Setup

```bash
cd backend

# Dependencies installieren
npm install

# .env Datei erstellen
cp .env.example .env

# PostgreSQL Datenbank erstellen
createdb apt_erfolg

# Datenbank mit Beispieldaten füllen
npm run seed

# Server starten
npm start

# Für Development mit Auto-Reload:
npm run dev
```

#### Frontend Setup

```bash
cd frontend

# Dependencies installieren
npm install

# Development Server starten
npm run dev

# Für Production Build:
npm run build
npm run preview
```

## 🧪 Test-Login

Nach dem Seeden der Datenbank kannst du dich mit folgenden Daten anmelden:

```
E-Mail: test@example.com
Passwort: password123
```

## 📚 API-Dokumentation

### Authentifizierung

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { ... }
  }
}
```

### Lernkarten

```http
GET /api/cards/due
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "cards": [...],
    "totalDue": 15
  }
}
```

```http
POST /api/cards/review
Authorization: Bearer <token>
Content-Type: application/json

{
  "cardId": "uuid",
  "isCorrect": true
}
```

### Boss-Fight

```http
POST /api/boss-fight/start
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "Hardware & Betriebssysteme",
  "difficulty": "normal"
}
```

```http
POST /api/boss-fight/answer
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionId": "boss_123...",
  "cardId": "uuid",
  "isCorrect": true
}
```

### User Stats

```http
GET /api/user/stats
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "user": { ... },
    "levelProgress": { ... },
    "learningStats": { ... },
    "achievements": [ ... ]
  }
}
```

## 🎮 Algorithmen & Logik

### Spaced Repetition (Leitner-System)

```
Intervall = 2^(Box-1) Tage

Box 1: 1 Tag
Box 2: 2 Tage
Box 3: 4 Tage
Box 4: 8 Tage
Box 5: 16 Tage
```

Richtige Antwort → Box +1  
Falsche Antwort → zurück zu Box 1

### XP-Berechnung

```
XP = Schwierigkeit × 10 × Streak-Multiplier

Beispiel:
- Karte Schwierigkeit 3
- Streak: 5 Tage (Multiplier: 1.05)
- XP = 3 × 10 × 1.05 = 31 XP
```

### Level-Berechnung

```
Level = floor(sqrt(GesamtXP / 100)) + 1

XP für nächstes Level = (Level)^2 × 100

Level 1: 0-100 XP
Level 2: 101-400 XP
Level 3: 401-900 XP
...
```

### Boss-Fight

```
Boss HP: 300-800 (je nach Schwierigkeit)
Zeit: 8-15 Minuten
Karten: 15 Stück

Richtige Antwort → Schaden am Boss
Falsche Antwort → HP-Verlust oder Zeitabzug

Sieg: Boss HP ≤ 0 bei Zeit > 0
```

## 📁 Projektstruktur

```
apt-erfolg/
├── backend/
│   ├── src/
│   │   ├── config/          # Datenbank-Konfiguration
│   │   ├── models/          # Sequelize Models
│   │   ├── controllers/     # Request Handler
│   │   ├── services/        # Business Logic
│   │   ├── middleware/      # JWT Auth, etc.
│   │   ├── routes/          # API Routes
│   │   ├── utils/           # Seed Scripts
│   │   └── server.js        # Express Server
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # React Components
│   │   ├── services/        # API Client
│   │   ├── context/         # Auth Context
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🔧 Entwicklung

### Backend Development

```bash
cd backend

# Mit Nodemon (Auto-Reload)
npm run dev

# Datenbank neu aufsetzen
npm run seed
```

### Frontend Development

```bash
cd frontend

# Vite Dev Server (Hot Reload)
npm run dev

# Build für Production
npm run build
```

### Neue Karten hinzufügen

Karten können über die Seed-Datei hinzugefügt werden:

```javascript
// backend/src/utils/seedData.js

await Card.create({
  deck_id: deck1.id,
  front: { 
    text: 'Deine Frage hier',
    code: 'Optional: Code-Snippet'
  },
  back: { 
    text: 'Antwort',
    explanation: 'Erklärung'
  },
  base_difficulty: 3,
  damage_value: 60,
  tags: ['Tag1', 'Tag2']
});
```

## 🐛 Troubleshooting

### Port bereits belegt

```bash
# Ports prüfen
lsof -i :5000  # Backend
lsof -i :5173  # Frontend
lsof -i :5432  # PostgreSQL

# Docker Container stoppen
docker-compose down
```

### Datenbank-Verbindung fehlgeschlagen

```bash
# PostgreSQL Status prüfen
docker-compose ps postgres

# Logs ansehen
docker-compose logs postgres

# Container neu starten
docker-compose restart postgres
```

### Frontend kann Backend nicht erreichen

- Prüfe `.env` Dateien
- Stelle sicher, dass Backend auf Port 5000 läuft
- Prüfe CORS-Einstellungen in `backend/src/server.js`

## 📊 Datenbank-Schema

```sql
-- Users
id (UUID), username, email, password_hash, total_xp, current_level, streak_days

-- Decks
id (UUID), name, description, category, icon

-- Cards
id (UUID), deck_id (FK), front (JSONB), back (JSONB), base_difficulty, damage_value

-- User_Progress
id (UUID), user_id (FK), card_id (FK), current_box, next_review, reviews_count

-- Achievements
id (UUID), name, description, criteria (JSONB), icon_url, rarity

-- User_Achievements (Junction)
user_id (FK), achievement_id (FK), unlocked_at
```

## 🚢 Deployment

### Production Build

```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

### Umgebungsvariablen für Production

```bash
# backend/.env
NODE_ENV=production
JWT_SECRET=<starkes-geheimes-passwort>
DB_HOST=<production-db-host>
DB_PASSWORD=<sicheres-passwort>
```

## 📝 Lizenz

Dieses Projekt wurde als IHK-Abschlussprojekt entwickelt und dient zu Bildungszwecken.

## 👨‍💻 Autor

Entwickelt für die IHK-Abschlussprüfung im Bereich Fachinformatik Anwendungsentwicklung.

## 🙏 Danksagungen

- Leitner-System für Spaced Repetition
- React Team für das Framework
- Tailwind CSS für das Design-System
- Lucide Icons für die Icons

---

**Viel Erfolg bei der Prüfungsvorbereitung! 🎓**