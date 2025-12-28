# Nepali Diaspora Community Platform

A full-stack web application connecting Nepalis worldwide through forums, events, marketplace, and cultural resources.

![Nepali Diaspora Platform](https://img.shields.io/badge/Built%20with-React%20%7C%20Node.js%20%7C%20PostgreSQL-crimson)

## 🌟 Features

### Core Forum Features
- **User Registration & Profiles** - Easy sign-up with email, Google/Apple, or phone
- **User Profiles** - Location, origin in Nepal, profession, interests, bio, and photo
- **Discussion Boards** - Categorized forums for various topics
- **Sub-forums** - Location-based, topic-based, and ethnic/language-specific sections
- **Threads & Posts** - With upvotes/downvotes, quoting, threading, and sorting
- **Advanced Search** - Search for posts, users, and tags

### Cultural & Identity Features
- **Multilingual Support** - English, Nepali (Devanagari), and Romanized Nepali
- **Events Calendar** - Festivals, virtual celebrations, local meetups, cultural events
- **Media Sharing** - Photos, videos, recipes, music, and stories
- **Resource Library** - Visa guides, recipes, language tools, cultural articles

### Practical Diaspora-Specific Features
- **Classifieds/Marketplace** - Buy/sell Nepali goods, housing, job postings
- **Job & Professional Networking** - Job opportunities, mentorship, business collaborations
- **Advice & Support** - Immigration help, mental health resources, remittances
- **News Aggregation** - Curated news from Nepal and diaspora-relevant stories

### Community Building
- **Private Messaging** - Direct chats between users
- **Groups** - Private sub-groups for specific communities
- **Polls & Surveys** - Community decisions and fun topics
- **Virtual Events** - Live streams, talks, cultural performances
- **Mentorship Matching** - Connect experienced members with newcomers

### Technical Features
- **Mobile-Friendly Design** - Fully responsive across all devices
- **Notifications** - Email/push notifications for replies, mentions, events
- **Moderation Tools** - Volunteer moderators, report system, community guidelines
- **Privacy Controls** - Anonymous posting options for sensitive topics

## 🚀 Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Vite** - Build tool and dev server
- **Custom CSS** - Distinctive Nepali-inspired design

## 📁 Project Structure

```
nepali-diaspora/
├── server/                 # Backend application
│   ├── config/            # Configuration files
│   │   └── database.js    # PostgreSQL connection
│   ├── controllers/       # Route controllers
│   │   ├── authController.js
│   │   └── forumController.js
│   ├── middleware/        # Custom middleware
│   │   └── auth.js        # JWT authentication
│   ├── models/            # Database models (planned)
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   └── forum.js
│   ├── utils/             # Utility functions
│   ├── schema.sql         # Database schema
│   ├── server.js          # Express server
│   ├── package.json
│   └── .env.example       # Environment variables template
│
├── client/                # Frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   └── Header.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── ForumPage.jsx
│   │   ├── context/       # React context
│   │   │   └── AuthContext.jsx
│   │   ├── styles/        # CSS files
│   │   │   └── main.css
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── package.json           # Root package file
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd nepali-diaspora
```

### 2. Database Setup

#### Install PostgreSQL
Follow the official PostgreSQL installation guide for your operating system.

#### Create Database
```bash
psql -U postgres
CREATE DATABASE nepali_diaspora;
\q
```

#### Run Schema
```bash
psql -U postgres -d nepali_diaspora -f server/schema.sql
```

### 3. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=nepali_diaspora
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your-secret-key

# Start development server
npm run dev
```

The backend server will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will run on `http://localhost:5173`

### 5. Run Full Stack

From the root directory:

```bash
# Install all dependencies
npm run install-all

# Run both servers concurrently
npm run dev
```

## 🎨 Design Philosophy

The platform features a distinctive design inspired by Nepali culture:

- **Color Palette**: Crimson and deep blue from the Nepali flag, complemented by warm earth tones
- **Typography**: Crimson Pro (distinctive serif) paired with DM Sans (clean sans-serif)
- **Visual Elements**: Subtle traditional patterns, gradient meshes, and cultural motifs
- **User Experience**: Warm, welcoming, and community-focused

## 📊 Database Schema

The database includes tables for:
- Users and authentication
- Forum categories, threads, and posts
- Events and event attendance
- Media and resources
- Marketplace listings and jobs
- Private messaging and groups
- Polls and surveys
- Mentorships
- Notifications and reports
- User follows and bookmarks

See `server/schema.sql` for the complete schema.

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Forum
- `GET /api/forum/categories` - Get all categories
- `GET /api/forum/categories/:categoryId/threads` - Get threads by category
- `POST /api/forum/threads` - Create new thread (protected)
- `GET /api/forum/threads/:threadId` - Get single thread with posts
- `POST /api/forum/threads/:threadId/posts` - Create post/reply (protected)
- `POST /api/forum/vote` - Vote on thread or post (protected)
- `GET /api/forum/search` - Search threads

## 🚧 Roadmap

### Phase 1 (MVP) ✅
- [x] User authentication
- [x] Basic forum functionality
- [x] Responsive design
- [x] Database schema

### Phase 2 (In Progress)
- [ ] Events management
- [ ] Marketplace
- [ ] Job board
- [ ] Private messaging
- [ ] Notifications system

### Phase 3 (Planned)
- [ ] File uploads (images, documents)
- [ ] Real-time chat with Socket.io
- [ ] Google/Apple OAuth
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Admin dashboard
- [ ] Analytics

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Environment Variables

### Server (.env)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=nepali_diaspora
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your-super-secret-jwt-key

# Optional: Cloud storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_BUCKET_NAME=
AWS_REGION=

# Optional: OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `sudo service postgresql status`
- Check credentials in .env file
- Verify database exists: `psql -U postgres -l`

### Port Already in Use
- Backend: Change PORT in server/.env
- Frontend: Change port in client/vite.config.js

### CORS Issues
- Ensure CLIENT_URL in server/.env matches your frontend URL
- Check CORS configuration in server/server.js

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support, email support@nepalidiaspora.com or join our community forum.

## 🌐 Deployment

### Backend Deployment (Heroku/Railway/Render)
1. Set up PostgreSQL addon
2. Configure environment variables
3. Deploy backend code

### Frontend Deployment (Vercel/Netlify)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Configure environment variables

### Database Migration
Use provided schema.sql or implement migrations with tools like `node-pg-migrate` or `knex.js`.

---

Built with ❤️ for Nepalis worldwide 🇳🇵
