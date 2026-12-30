<div align="center">

<img src="frontend/src/app/opengraph-image.png" alt="CanisInfo — dog breed explorer" width="760" />

# CanisInfo

**A playful, illustrated guide to discovering dog breeds.**

Explore breeds, find your match, and build a personal collection of favorites.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-444444?logo=express)

</div>

## ✨ About

CanisInfo is a dog breed discovery website with a warm, cartoon-inspired interface. It brings breed information, real photos, illustrated pins, and interactive experiences together in one place.

## 🐾 Features

- **Breed explorer** — browse the catalog and open individual breed pages for details.
- **Interactive pins** — explore illustrated dog pins in a dedicated viewer.
- **Breed matcher** — answer a short quiz to discover suitable breeds.
- **Personal collection** — save favorite breeds in your browser.
- **Responsive experience** — lighter controls and artwork for devices that need them, with reduced-motion support.
- **Search-friendly pages** — server-rendered breed pages, metadata, a sitemap, and social previews.

## 🗺️ Explore the site

| Page | What you’ll find |
| --- | --- |
| `/` | Illustrated home page |
| `/breeds` | Breed catalog |
| `/breeds/[slug]` | Individual breed details |
| `/match` | Breed matching quiz |
| `/collection` | Saved favorites |
| `/info` | About CanisInfo |
| `/photo-credits` | Photo credits |

## 🧩 Built with

| Layer | Tools |
| --- | --- |
| Frontend | Next.js, React, Tailwind CSS |
| Interface | ReactDrops components, custom illustrations, Lucide icons |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |

## 🚀 Run locally

You’ll need Node.js, npm, and a MongoDB instance containing the breed data.

### 1. Get the project

```sh
git clone https://github.com/TAMOTO24/CanisInfo.git
cd CanisInfo
```

### 2. Start the API

In a terminal, install the backend dependencies and create `backend/.env` with your MongoDB connection string.

```sh
cd backend
npm ci
```

```dotenv
DBSTRING=mongodb://127.0.0.1:27017/canisinfo
```

Use your own MongoDB URI if the database is hosted elsewhere. The API reads breed records from MongoDB. Run `npm run import:breeds` from `backend/` to populate the catalog. See the [catalog guide](backend/data/README.md) for import and export details.

```sh
npm run dev
```

The API listens on [localhost:5002](http://localhost:5002).

### 3. Start the website

Open a second terminal from the project root.

```sh
cd frontend
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000).

### Production configuration

Set these variables in `frontend/.env.local` or in your deployment environment before building.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public website origin for canonical URLs, sitemap, and social previews |
| `NEXT_PUBLIC_API_URL` | Public API origin used by the browser |
| `CANISINFO_API_URL` | Optional API origin reachable by the Next.js server; defaults to `NEXT_PUBLIC_API_URL` |

```dotenv
SITE_URL=https://your-domain.example
NEXT_PUBLIC_API_URL=https://api.your-domain.example
CANISINFO_API_URL=https://api.your-domain.example
```

```sh
cd frontend
npm run build
npm run start
```

## 📁 Project structure

```text
CanisInfo/
├── backend/
│   └── src/             Express routes, models, and server
└── frontend/
    ├── public/          Images, fonts, and other assets
    └── src/
        ├── app/        Pages, metadata, sitemap, and robots
        └── components/ Interface and interactive components
```

## 📡 API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/breeds` | List breeds |
| GET | `/breeds/:breedId` | Get a breed |
| GET | `/site-overview` | Get site overview data |

## 🎨 Credits

Breed photography is credited on the [photo credits page](frontend/src/app/photo-credits/page.jsx). Font license files are included in `frontend/public/fonts`.

---

<div align="center">
Made for people who love dogs. 🐶
</div>
