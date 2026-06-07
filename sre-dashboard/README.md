# SRE Incident Dashboard - Frontend

A modern React-based dashboard for monitoring and managing SRE incidents with real-time container health monitoring, log inspection, and AI-assisted incident documentation.

## 🚀 Features

### Core Functionality
- **Real-time Container Monitoring**: Auto-refreshing container status every 5 seconds
- **Live Log Inspection**: View container logs with 100-line tail support
- **Role-Based Access Control**: Two user roles with different permissions
  - **Junior (Viewer)**: Read-only access to view container status and logs
  - **Senior (Admin)**: Full access including container restart capabilities
- **AI-Assisted Operations**: WebMCP integration for AI agent interactions
- **Post-Mortem Documentation**: AI-assisted incident report drafting

### WebMCP Tools
The dashboard exposes several tools for AI agent interaction:
- `login`: Authenticate users (junior/senior)
- `get_system_status`: Retrieve current container status
- `get_container_logs`: Fetch container logs and stack traces
- `draft_incident_report`: Generate incident post-mortem reports
- `restart_container`: Restart containers (admin only)

### UI/UX
- Modern dark theme with glassmorphism effects
- Responsive design with Tailwind CSS
- Color-coded status indicators (Healthy/Degraded/Critical)
- Interactive container selection with live log updates
- Editable post-mortem draft area

## 🛠️ Tech Stack

- **Framework**: React 19.2.6
- **Build Tool**: Vite 8.0.12
- **Styling**: Tailwind CSS 4.3.0
- **Linting**: ESLint 10.3.0
- **Language**: JavaScript (ES Modules)

## 📋 Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn package manager
- Backend server running on `http://localhost:3001`

## 🔧 Installation

1. Navigate to the dashboard directory:
```bash
cd sre-dashboard
```

2. Install dependencies:
```bash
npm install
```

## 🚀 Available Scripts

### Development
```bash
npm run dev
```
Starts the development server with hot module replacement (HMR).
- Default URL: `http://localhost:5173`
- Features live reload on file changes

### Build
```bash
npm run build
```
Creates an optimized production build in the `dist/` directory.
- Minified and optimized assets
- Ready for deployment

### Preview
```bash
npm run preview
```
Preview the production build locally before deployment.

### Lint
```bash
npm run lint
```
Run ESLint to check code quality and style issues.

## 🏗️ Project Structure

```
sre-dashboard/
├── public/              # Static assets
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/         # Images and static resources
│   ├── App.jsx         # Main application component
│   ├── App.css         # Component-specific styles
│   ├── main.jsx        # Application entry point
│   └── index.css       # Global styles (Tailwind)
├── index.html          # HTML template
├── vite.config.js      # Vite configuration
├── eslint.config.js    # ESLint configuration
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## 🔌 API Integration

The dashboard connects to a backend API server at `http://localhost:3001/api` with the following endpoints:

### Public Endpoints
- `POST /api/login` - User authentication
- `GET /api/containers` - List all containers
- `GET /api/logs/:containerName?tail=100` - Fetch container logs

### Protected Endpoints (Admin Only)
- `POST /api/restart/:containerName` - Restart a container

## 🎨 Component Architecture

### Main Components

#### App Component (`App.jsx`)
The root component managing:
- User authentication state
- Container data fetching and polling
- Log viewing functionality
- WebMCP tool registration
- Post-mortem draft management

#### Key State Management
```javascript
const [user, setUser] = useState(null);              // Current user
const [containers, setContainers] = useState([]);    // Container list
const [activeLogs, setActiveLogs] = useState('');    // Selected logs
const [selectedContainer, setSelectedContainer] = useState(''); // Active container
const [postMortemDraft, setPostMortemDraft] = useState('');    // Incident report
```

## 🎯 User Roles

### Junior (Viewer)
- View container status
- Inspect logs
- Read post-mortem drafts
- No restart permissions

### Senior (Admin)
- All viewer permissions
- Restart containers
- Full system control

## 🔐 WebMCP Integration

The dashboard uses the WebMCP API (`navigator.modelContext`) to register tools that AI agents can invoke:

```javascript
navigator.modelContext.registerTool({
  name: 'get_system_status',
  description: 'Returns the current status of all Docker containers',
  execute: async () => { /* implementation */ }
});
```

## 🎨 Styling

The project uses Tailwind CSS with a custom dark theme:
- Base color: Slate (950)
- Accent colors: Cyan, Emerald, Amber, Rose, Violet
- Glassmorphism effects with backdrop blur
- Responsive breakpoints for mobile/tablet/desktop

## 🔄 Auto-Refresh

Container status automatically refreshes every 5 seconds when a user is logged in:
```javascript
useEffect(() => {
  fetchContainers();
  const interval = setInterval(fetchContainers, 5000);
  return () => clearInterval(interval);
}, [user]);
```

## 🐛 Development Tips

1. **Hot Module Replacement**: Changes to React components will reflect immediately
2. **Console Logging**: WebMCP tool registration logs appear in browser console
3. **Error Handling**: Check browser console for API errors
4. **Backend Dependency**: Ensure the backend server is running before starting the frontend

## 📦 Dependencies

### Production
- `react`: ^19.2.6
- `react-dom`: ^19.2.6

### Development
- `@vitejs/plugin-react`: ^6.0.1
- `@tailwindcss/vite`: ^4.3.0
- `vite`: ^8.0.12
- `eslint`: ^10.3.0
- `tailwindcss`: ^4.3.0

## 🚀 Deployment

1. Build the production bundle:
```bash
npm run build
```

2. The `dist/` directory contains the optimized static files

3. Deploy to any static hosting service:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

## 🔧 Configuration

### Vite Configuration (`vite.config.js`)
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

### Environment Variables
Create a `.env` file for custom configuration:
```
VITE_API_URL=http://localhost:3001/api
```

## 📝 License

This project is part of the SRE Incident Dashboard system.

## 🤝 Contributing

When contributing to the frontend:
1. Follow the existing code style
2. Run `npm run lint` before committing
3. Test with both Junior and Senior roles
4. Ensure WebMCP tools work correctly
5. Verify responsive design on multiple screen sizes

## 📞 Support

For issues related to:
- Frontend bugs: Check browser console
- API errors: Verify backend server is running
- WebMCP issues: Ensure browser supports the API
- Styling issues: Check Tailwind CSS configuration
