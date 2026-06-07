# SRE Incident Dashboard

A full-stack AI-assisted incident management platform for Site Reliability Engineers, featuring real-time container monitoring, log analysis, and automated incident documentation through WebMCP integration.

## 📋 Overview

The SRE Incident Dashboard is a comprehensive solution for managing and responding to infrastructure incidents. It combines a modern React frontend with a Node.js backend API and Docker-based infrastructure simulation to provide a complete incident response workflow.

### Key Features

- 🔄 **Real-time Monitoring**: Auto-refreshing container health status every 5 seconds
- 📊 **Live Diagnostics**: Instant access to container logs and stack traces
- 🤖 **AI-Assisted Operations**: WebMCP integration for intelligent incident response
- 👥 **Role-Based Access**: Separate permissions for junior and senior SRE roles
- 📝 **Automated Documentation**: AI-powered post-mortem report generation
- 🐳 **Docker Integration**: Direct container management and restart capabilities
- 🎨 **Modern UI**: Responsive dashboard with real-time status indicators

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     SRE Incident Dashboard                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │  React Frontend  │ ◄─────► │  Node.js Backend │          │
│  │   (Port 5173)    │  HTTP   │   (Port 3001)    │          │
│  │                  │         │                  │          │
│  │  - Dashboard UI  │         │  - REST API      │          │
│  │  - WebMCP Tools  │         │  - Auth Layer    │          │
│  │  - Log Viewer    │         │  - Docker Cmds   │          │
│  └──────────────────┘         └──────────────────┘          │
│                                        │                     │
│                                        ▼                     │
│                              ┌──────────────────┐            │
│                              │  Docker Engine   │            │
│                              │                  │            │
│                              │  - server-a      │            │
│                              │  - server-b      │            │
│                              │  - api-service   │            │
│                              └──────────────────┘            │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Components

1. **Frontend (React + Vite)**
   - Location: `sre-dashboard/`
   - Port: 5173 (development)
   - Modern React 19 with Tailwind CSS
   - WebMCP tool registration for AI agents

2. **Backend (Node.js + Express)**
   - Location: `server/`
   - Port: 3001
   - RESTful API for container management
   - Mock authentication system
   - Docker command execution

3. **Infrastructure (Docker Compose)**
   - Three simulated containers:
     - `webmcp_server_a`: Healthy Nginx server
     - `webmcp_server_b`: Crashing Nginx (syntax error)
     - `webmcp_server_c`: Node.js API with memory leak simulation

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v18 or higher
- **Docker**: Latest version with Docker Compose
- **npm**: v8 or higher
- **Operating System**: macOS, Linux, or Windows with WSL2

### Installation

1. **Clone the repository**
```bash
cd /Users/abhijithk/Desktop/sre-incident-dashboard-webmcp
```

2. **Install backend dependencies**
```bash
cd server
npm install
cd ..
```

3. **Install frontend dependencies**
```bash
cd sre-dashboard
npm install
cd ..
```

4. **Start Docker containers**
```bash
docker-compose up -d
```

5. **Start the backend server**
```bash
cd server
npm start
```
The API will be available at `http://localhost:3001`

6. **Start the frontend (in a new terminal)**
```bash
cd sre-dashboard
npm run dev
```
The dashboard will be available at `http://localhost:5173`

### Quick Test

1. Open `http://localhost:5173` in your browser
2. Login as "Junior" or "Senior"
3. View container status in real-time
4. Click on any container to view logs
5. (Senior only) Restart containers as needed

## 📁 Project Structure

```
sre-incident-dashboard-webmcp/
├── README.md                    # This file
├── docker-compose.yaml          # Container orchestration
│
├── server/                      # Backend API
│   ├── server.js               # Express server with Docker integration
│   ├── package.json            # Backend dependencies
│   └── package-lock.json
│
└── sre-dashboard/              # Frontend application
    ├── README.md               # Frontend-specific documentation
    ├── package.json            # Frontend dependencies
    ├── vite.config.js          # Vite configuration
    ├── eslint.config.js        # ESLint rules
    ├── index.html              # HTML template
    ├── public/                 # Static assets
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/                    # React source code
        ├── main.jsx            # Application entry
        ├── App.jsx             # Main component
        ├── App.css             # Component styles
        ├── index.css           # Global styles
        └── assets/             # Images and resources
```

## 🔧 Technologies Used

### Frontend
- **React** 19.2.6 - UI framework
- **Vite** 8.0.12 - Build tool and dev server
- **Tailwind CSS** 4.3.0 - Utility-first CSS framework
- **ESLint** 10.3.0 - Code linting

### Backend
- **Node.js** - JavaScript runtime
- **Express** 5.2.1 - Web framework
- **CORS** 2.8.6 - Cross-origin resource sharing

### Infrastructure
- **Docker** - Container platform
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Web server (for simulation)

### AI Integration
- **WebMCP** - Model Context Protocol for AI agent interaction

## 🔐 Authentication & Authorization

### User Roles

#### Junior (Viewer Role)
- **Username**: `junior`
- **Permissions**:
  - View container status
  - Read container logs
  - View post-mortem drafts
- **Restrictions**:
  - Cannot restart containers

#### Senior (Admin Role)
- **Username**: `senior`
- **Permissions**:
  - All viewer permissions
  - Restart containers
  - Full system control

### Login Methods

1. **Manual Login**: Click role buttons on the login screen
2. **AI-Assisted Login**: Ask the AI agent to log you in using the `login` tool

## 🤖 WebMCP Tools

The dashboard exposes the following tools for AI agent interaction:

### Public Tools (All Users)
- **`login`**: Authenticate users
  - Parameters: `username` (string)
  
- **`get_system_status`**: Retrieve container status
  - Returns: Array of container objects with name and status

- **`get_container_logs`**: Fetch container logs
  - Parameters: `containerName` (string)
  - Returns: Last 100 lines of logs

- **`draft_incident_report`**: Generate post-mortem
  - Parameters: `markdown_content` (string)
  - Updates the post-mortem draft area

### Admin-Only Tools
- **`restart_container`**: Restart a specific container
  - Parameters: `containerName` (string)
  - Requires: Admin role

## 🐳 Docker Containers

### Container Simulation

The project includes three containers that simulate different incident scenarios:

1. **webmcp_server_a** (Port 8081)
   - Status: Healthy
   - Type: Nginx Alpine
   - Purpose: Baseline healthy server

2. **webmcp_server_b** (Port 8082)
   - Status: Crashing (Restarting)
   - Type: Nginx Alpine with syntax error
   - Purpose: Simulates configuration issues

3. **webmcp_server_c**
   - Status: Crashing (Memory leak)
   - Type: Node.js 18 Alpine
   - Purpose: Simulates OOM errors with stack traces

### Managing Containers

```bash
# View all containers
docker ps -a

# View logs
docker logs webmcp_server_a

# Restart a container
docker restart webmcp_server_b

# Stop all containers
docker-compose down

# Start all containers
docker-compose up -d
```

## 🔌 API Endpoints

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### Authentication
```http
POST /api/login
Content-Type: application/json

{
  "username": "junior" | "senior"
}
```

#### Container Management
```http
# List all containers
GET /api/containers

# Get container logs
GET /api/logs/:containerName?tail=100

# Restart container (Admin only)
POST /api/restart/:containerName
Authorization: admin
```

## 💻 Development

### Frontend Development

```bash
cd sre-dashboard

# Start dev server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Backend Development

```bash
cd server

# Start server
npm start

# The server runs on port 3001
# No hot reload - restart manually after changes
```

### Docker Development

```bash
# Rebuild containers
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Remove volumes
docker-compose down -v
```

## 🎨 UI Features

### Dashboard Sections

1. **Header**
   - System status summary (Total, Healthy, Degraded, Critical)
   - User information
   - Incident status badge

2. **Container Status Panel**
   - Real-time container list
   - Color-coded status indicators
   - Click to view logs
   - Auto-refresh every 5 seconds

3. **Live Logs Panel**
   - 100-line log tail
   - Syntax-highlighted output
   - Real-time updates
   - Scrollable view

4. **Post-Mortem Draft**
   - AI-assisted report generation
   - Editable text area
   - Markdown support
   - Export-ready format

### Status Indicators

- 🟢 **Healthy**: Container is running normally
- 🟡 **Degraded**: Container is restarting or paused
- 🔴 **Critical**: Container has crashed or exited

## 🚀 Deployment

### Frontend Deployment

1. Build the production bundle:
```bash
cd sre-dashboard
npm run build
```

2. Deploy the `dist/` directory to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

### Backend Deployment

1. Ensure Docker is available on the host
2. Set environment variables:
```bash
export PORT=3001
export NODE_ENV=production
```

3. Deploy to:
   - AWS EC2
   - DigitalOcean Droplet
   - Heroku
   - Railway

### Docker Deployment

Use the existing `docker-compose.yaml` or deploy containers individually to:
- Kubernetes
- Docker Swarm
- AWS ECS
- Google Cloud Run

## 🔒 Security Considerations

⚠️ **Important**: This is a demonstration project with mock authentication.

For production use, implement:
- Real JWT-based authentication
- Secure password hashing
- HTTPS/TLS encryption
- Rate limiting
- Input validation and sanitization
- Docker socket security
- Network isolation
- Audit logging

## 🐛 Troubleshooting

### Frontend Issues

**Problem**: Dashboard not loading
```bash
# Check if backend is running
curl http://localhost:3001/api/containers

# Restart frontend
cd sre-dashboard
npm run dev
```

**Problem**: WebMCP tools not working
- Ensure browser supports `navigator.modelContext`
- Check browser console for errors
- Verify user is logged in

### Backend Issues

**Problem**: Cannot connect to Docker
```bash
# Check Docker is running
docker ps

# Verify Docker socket permissions
ls -la /var/run/docker.sock
```

**Problem**: CORS errors
- Verify backend is running on port 3001
- Check CORS configuration in `server.js`

### Docker Issues

**Problem**: Containers not starting
```bash
# Check Docker Compose logs
docker-compose logs

# Restart containers
docker-compose restart
```

## 📊 Monitoring & Observability

### Metrics to Track
- Container uptime
- Restart frequency
- Log error rates
- API response times
- User session duration

### Recommended Tools
- Prometheus for metrics
- Grafana for visualization
- ELK Stack for log aggregation
- Sentry for error tracking

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run linters and tests
5. Submit a pull request

### Code Style
- Frontend: ESLint configuration in `sre-dashboard/`
- Backend: Follow Node.js best practices
- Use meaningful commit messages

## 📝 License

This project is provided as-is for educational and demonstration purposes.

## 🙏 Acknowledgments

- Built with React, Node.js, and Docker
- Styled with Tailwind CSS
- AI integration via WebMCP
- Inspired by real-world SRE practices

## 📞 Support

For issues and questions:
- Check the troubleshooting section above
- Review component-specific READMEs
- Inspect browser and server logs
- Verify Docker container status

## 🗺️ Roadmap

Future enhancements:
- [ ] Real authentication with JWT
- [ ] Database integration for incident history
- [ ] Advanced log filtering and search
- [ ] Metrics and alerting integration
- [ ] Multi-cluster support
- [ ] Incident timeline visualization
- [ ] Team collaboration features
- [ ] Mobile responsive improvements

---

**Built for SRE teams who need fast, intelligent incident response.**