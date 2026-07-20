# Axis Blog Admin Panel — MERN Stack

A complete Blog Management Admin Panel built with **React**, **Node.js**, **Express**, and **MongoDB**, extending your existing Axis dashboard design.

---

## 📁 Project Structure

```
blog-admin/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/admin/
│       │   ├── Sidebar.jsx        # Left nav with blog menu items
│       │   ├── Topbar.jsx         # Top bar with search/notifications/avatar
│       │   ├── DashboardCard.jsx  # Stat cards
│       │   ├── BlogForm.jsx       # Shared Add/Edit blog form
│       │   ├── ConfirmModal.jsx   # Delete confirmation popup
│       │   └── PageHeader.jsx     # Page title + action buttons
│       ├── pages/admin/
│       │   ├── Dashboard.jsx      # Stats + recent data
│       │   ├── AllBlogs.jsx       # Blog table with search/filter/pagination
│       │   ├── AddBlog.jsx        # Create new blog
│       │   ├── EditBlog.jsx       # Edit existing blog
│       │   ├── Categories.jsx     # Category CRUD
│       │   ├── Comments.jsx       # Comment moderation
│       │   ├── Users.jsx          # User management
│       │   └── Settings.jsx       # Admin preferences
│       ├── layouts/AdminLayout.jsx
│       └── services/api.js        # Axios API service layer
│
└── server/                  # Node.js + Express backend
    ├── controllers/
    │   ├── blogController.js      # Blog CRUD + stats
    │   ├── categoryController.js  # Category CRUD
    │   ├── commentController.js   # Comment moderation
    │   └── userController.js      # User management
    ├── routes/
    │   ├── blogRoutes.js
    │   ├── categoryRoutes.js
    │   ├── commentRoutes.js
    │   └── userRoutes.js
    ├── models/
    │   ├── Blog.js                # Blog schema
    │   ├── Category.js            # Category schema
    │   ├── Comment.js             # Comment schema
    │   └── User.js                # User schema
    ├── middleware/
    │   └── upload.js              # Multer image upload
    ├── config/
    │   └── db.js                  # MongoDB connection
    └── uploads/                   # Uploaded images (auto-created)
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Install Dependencies

```bash
# From the blog-admin/ root
npm run install-all
```

Or manually:
```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure Environment

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/blog-admin
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For **MongoDB Atlas**, replace MONGO_URI with your connection string:
```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/blog-admin
```

### 3. Run Development Servers

```bash
# From blog-admin/ root — starts both simultaneously
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

---

## 🌐 API Endpoints

### Blogs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blogs` | All blogs (search, filter, paginate) |
| GET | `/api/blogs/stats` | Dashboard statistics |
| GET | `/api/blogs/:id` | Single blog (increments views) |
| POST | `/api/blogs` | Create blog (multipart/form-data) |
| PUT | `/api/blogs/:id` | Update blog |
| DELETE | `/api/blogs/:id` | Delete blog + image + comments |

**Query params for GET /api/blogs:**
- `search` — title/description text search
- `category` — filter by category ID
- `status` — `published` | `draft`
- `page` — page number (default: 1)
- `limit` — results per page (default: 10)
- `sort` — field to sort by (default: `-createdAt`)

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | All categories with blog count |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete (blocked if blogs exist) |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments` | All comments (filter by status/blog) |
| POST | `/api/comments` | Submit a comment |
| PUT | `/api/comments/:id` | Update status (approved/pending/spam) |
| DELETE | `/api/comments/:id` | Delete comment |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | All users |
| POST | `/api/users` | Create user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

---

## 🗄️ MongoDB Schemas

### Blog
```js
{
  title: String (required),
  description: String (required, max 500),
  content: String (required),
  image: String (URL path),
  category: ObjectId → Category,
  tags: [String],
  author: String,
  status: 'published' | 'draft',
  publishDate: Date,
  views: Number,
  createdAt, updatedAt
}
```

### Category
```js
{
  name: String (required, unique),
  slug: String (auto-generated),
  description: String,
  color: String (hex),
  createdAt
}
```

### Comment
```js
{
  blog: ObjectId → Blog,
  name: String,
  email: String,
  comment: String,
  status: 'approved' | 'pending' | 'spam',
  createdAt
}
```

### User
```js
{
  name: String,
  email: String (unique),
  role: 'admin' | 'editor' | 'viewer',
  isActive: Boolean,
  createdAt
}
```

---

## 📸 Image Uploads

- Images stored in `server/uploads/`
- Served at `http://localhost:5000/uploads/filename.jpg`
- Supported: JPEG, PNG, GIF, WEBP
- Max file size: **5MB**
- Old images auto-deleted on blog update/delete

---

## 🎨 Design System

Matching your existing Axis dashboard:

| Token | Value |
|-------|-------|
| `--primary` | `#6C63FF` (purple) |
| `--primary-light` | `#EEF0FF` |
| `--secondary` | `#F4F6F9` (page bg) |
| `--border` | `#e8e8f0` |
| `--sidebar-width` | `240px` |
| `--topbar-height` | `64px` |

---

## 🔧 Integrating Into Your Existing Project

If you have an existing React project, copy these folders:

```
src/components/admin/   →  your src/admin/components/
src/pages/admin/        →  your src/admin/pages/
src/layouts/            →  your src/layouts/
src/services/api.js     →  your src/services/api.js
```

Then update your router in `App.jsx` to include the admin routes, and drop the `server/` folder alongside your existing backend (or merge routes into it).

---

## 🚀 Production Deployment

```bash
# Build React client
cd client && npm run build

# Serve built files from Express
# Add to server/index.js:
app.use(express.static(path.join(__dirname, '../client/dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});
```

Then deploy the `server/` folder to any Node.js host (Railway, Render, DigitalOcean, etc.) with your MongoDB Atlas URI in environment variables.
