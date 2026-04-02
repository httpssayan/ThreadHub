# ThreadHub 🧵

> A platform for creating, sharing, and exploring high-quality discussion threads. Think Twitter threads × Reddit discussions — built with a modern, editorial aesthetic.

![ThreadHub](https://img.shields.io/badge/ThreadHub-v1.0.0-amber)
![Node](https://img.shields.io/badge/Node.js-20+-green)
![React](https://img.shields.io/badge/React-18-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-7-green)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Auth** | JWT-based signup/login, bcrypt password hashing, protected routes |
| 👤 **Profiles** | Custom avatars, bio, website, location, follow/unfollow |
| 🧵 **Threads** | Multi-segment threads, markdown support, edit/delete |
| 💬 **Comments** | Nested comments (4 levels deep), Reddit-style upvote/downvote |
| 📰 **Feed** | Global, Following, and Trending feeds with infinite scroll |
| 🔍 **Search** | Debounced full-text search for threads and users |
| 🔔 **Notifications** | Real-time-style notification feed (like, comment, follow, reply) |
| 🔖 **Bookmarks** | Save threads for later |
| 🌙 **Dark Mode** | Full dark mode with persistent preference |
| 🏷️ **Tags** | Tag threads, filter by tag, trending topics |

## 🏗️ Architecture

```
threadhub/
├── backend/                  # Node.js + Express API
│   ├── config/               # DB connection
│   ├── controllers/          # Business logic (MVC)
│   ├── middleware/           # Auth, error handling
│   ├── models/               # Mongoose schemas
│   ├── routes/               # Express routers
│   ├── services/             # External services
│   └── utils/                # Logger, seed
│
└── frontend/                 # React + Vite
    └── src/
        ├── api/              # Axios client + typed helpers
        ├── components/       # Reusable components
        │   ├── layout/       # AppLayout, Sidebar, RightPanel
        │   ├── thread/       # ThreadCard
        │   └── ui/           # Avatar, FollowButton, etc.
        ├── hooks/            # useDebounce, useInfiniteScroll
        ├── pages/            # Route-level page components
        └── store/            # Zustand stores (auth, theme)
```

## 🗄️ Database Schema

### User
```
username (unique), email (unique), password (hashed), displayName,
bio, avatar, website, location, followers[], following[], bookmarks[],
isVerified, notificationPreferences, timestamps
```

### Thread
```
author (ref: User), title, slug (auto-generated), segments[],
tags[], likes[], bookmarkedBy[], commentCount, shareCount,
viewCount, engagementScore (for trending), isPublished, timestamps
```

### Comment
```
thread (ref: Thread), author (ref: User), content, parent (self-ref),
ancestors[] (materialized path), depth, upvotes[], downvotes[],
replyCount, isDeleted (soft delete), timestamps
```

### Notification
```
recipient (ref: User), sender (ref: User), type (like|comment|reply|follow|share),
thread?, comment?, isRead, timestamps
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7+
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourname/threadhub.git
cd threadhub

# Backend
cd backend && npm install

# Frontend  
cd ../frontend && npm install
```

### 2. Configure Environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
cp .env.example .env
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev        # Starts on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev        # Starts on http://localhost:5173
```

### 4. (Optional) Seed Data

```bash
cd backend && npm run seed
```

## 🔌 API Reference

### Auth
```
POST /api/auth/signup      Body: { username, email, password, displayName }
POST /api/auth/login       Body: { email, password }
GET  /api/auth/me          Protected
```

### Threads
```
POST   /api/threads              Create thread
GET    /api/threads/:id          Get thread
PUT    /api/threads/:id          Update thread (author only)
DELETE /api/threads/:id          Delete thread (author only)
POST   /api/threads/:id/like     Toggle like
POST   /api/threads/:id/share    Increment share count
```

### Feed
```
GET /api/feed/global      ?page=1&tag=tagname
GET /api/feed/following   ?page=1  (auth required)
GET /api/feed/trending    ?page=1
GET /api/feed/tags        Trending tags
```

### Comments
```
GET    /api/comments/thread/:threadId    ?parent=null&page=1
POST   /api/comments/thread/:threadId   Body: { content, parentId? }
POST   /api/comments/:id/vote           Body: { vote: 'up'|'down'|null }
DELETE /api/comments/:id                Soft delete
```

### Users
```
GET  /api/users/:username             Profile
PUT  /api/users/me                    Update profile (auth)
POST /api/users/:username/follow      Toggle follow (auth)
GET  /api/users/:username/threads     ?page=1
GET  /api/users/suggestions           Who to follow (auth)
```

### Search
```
GET /api/search?q=query&type=all|threads|users&tag=tag
```

### Notifications
```
GET  /api/notifications        Get notifications (auth)
GET  /api/notifications/unread Count of unread
POST /api/notifications/read   Mark as read { ids? }
```

### Bookmarks
```
GET  /api/bookmarks             Get bookmarked threads (auth)
POST /api/bookmarks/:threadId   Toggle bookmark (auth)
```

## 🔒 Security

- Helmet.js for HTTP headers
- MongoDB sanitization against injection
- Rate limiting: 200 req/15min globally, 10 req/15min for auth
- JWT expiry (7 days default)
- bcrypt password hashing (12 rounds)
- Input validation via express-validator

## 🎨 Design System

- **Fonts**: Playfair Display (headings) + DM Sans (body) + JetBrains Mono (code)
- **Colors**: Ink scale (warm near-black) + Amber accent
- **Mode**: Full light/dark with `prefers-color-scheme` fallback
- **Animations**: Framer Motion — feed reveals, tab transitions, optimistic updates

## 📦 Production Build

```bash
cd frontend && npm run build     # Outputs to dist/
cd backend && npm start          # NODE_ENV=production
```

## 🧑‍💻 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

## 📄 License

MIT © 2025 ThreadHub
