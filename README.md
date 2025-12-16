# Container Orchestration Dashboard

A full-stack web application for managing and monitoring Docker containers in real-time.

## Features

- **Real-time Container Monitoring**: View all running and stopped containers
- **Container Management**: Start, stop, restart, and remove containers
- **Live Statistics**: CPU, memory, and network usage metrics
- **Container Logs**: View and stream container logs in real-time
- **Image Management**: List and manage Docker images
- **Responsive UI**: Modern, intuitive interface built with React
- **WebSocket Updates**: Real-time updates without page refresh

## Tech Stack

### Backend

- **Node.js 22** with Express 4.21
- **Dockerode 4.0.2** (Docker API client)
- **WebSocket (ws 8.18)** for real-time updates
- RESTful API architecture

### Frontend

- **React 18.3** with React Router 7.1
- **Vite 6.0** (Lightning-fast build tool)
- **Vitest 2.1** (Modern testing framework)
- **Chart.js 4.4** for data visualization
- **Axios 1.7** for API calls
- **React Icons 5.4** for UI components

## Prerequisites

- **Node.js 22.x or higher** (LTS recommended)
- **npm 10.x or higher**
- Docker Desktop (Windows/Mac) or Docker Engine (Linux)
- Git (for version control)

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd container-orchestration-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm run install-all
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and adjust settings based on your system:

   - Windows: `DOCKER_SOCKET_PATH=//./pipe/docker_engine`
   - Linux/Mac: `DOCKER_SOCKET_PATH=/var/run/docker.sock`

4. **Start the application**

   Development mode (both frontend and backend):

   ```bash
   npm run dev
   ```

   Or start separately:

   ```bash
   # Backend only
   npm run server

   # Frontend only (in another terminal)
   npm run client
   ```

5. **Access the dashboard**

   Open your browser and navigate to: `http://localhost:3000`

## API Endpoints

### Containers

- `GET /api/containers` - List all containers
- `GET /api/containers/:id` - Get container details
- `POST /api/containers/:id/start` - Start a container
- `POST /api/containers/:id/stop` - Stop a container
- `POST /api/containers/:id/restart` - Restart a container
- `DELETE /api/containers/:id` - Remove a container
- `GET /api/containers/:id/logs` - Get container logs
- `GET /api/containers/:id/stats` - Get container statistics

### Images

- `GET /api/images` - List all images
- `DELETE /api/images/:id` - Remove an image

### System

- `GET /api/system/info` - Get Docker system information

## Project Structure

```
container-orchestration-dashboard/
├── server/
│   ├── index.js              # Express server entry point
│   ├── routes/
│   │   ├── containers.js     # Container management routes
│   │   ├── images.js         # Image management routes
│   │   └── system.js         # System info routes
│   ├── services/
│   │   ├── dockerService.js  # Docker API integration
│   │   └── wsService.js      # WebSocket service
│   └── middleware/
│       └── errorHandler.js   # Error handling middleware
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   ├── hooks/            # Custom React hooks
│   │   ├── utils/            # Utility functions
│   │   ├── App.js            # Main App component
│   │   └── index.js          # React entry point
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Docker Support

### Using Docker Compose (Recommended)

The easiest way to run the application with Docker:

1. **Start the application**

   ```bash
   docker compose up -d
   ```

   This will:

   - Build the Docker image
   - Start the container in the background
   - Mount the Docker socket for container management
   - Expose the application on port 3000

2. **Access the dashboard**

   Open your browser and navigate to: `http://localhost:3000`

3. **View logs**

   ```bash
   docker compose logs -f
   ```

4. **Stop the application**

   ```bash
   docker compose down
   ```

5. **Rebuild after code changes**

   ```bash
   docker compose up -d --build
   ```

### Using Docker Directly

You can also run this application using Docker commands:

```bash
# Build the image
docker build -t container-dashboard .

# Run the container
docker run -d \
  --name container-dashboard \
  -p 3000:5000 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  container-dashboard
```

**Note**: On Windows with Docker Desktop, the socket path is automatically handled.

## Troubleshooting

### Docker Connection Issues

**Windows**: Ensure Docker Desktop is running and the named pipe is accessible.

**Linux**: Make sure your user has permission to access the Docker socket:

```bash
sudo usermod -aG docker $USER
```

**Mac**: Verify Docker Desktop is running and the socket path is correct.

### Port Already in Use

If ports 3000 or 5000 are already in use, you can change them in the `.env` file and `client/package.json`.

## Security Considerations

- This application requires access to the Docker socket, which provides root-level access to the Docker daemon
- Only run this in trusted environments
- Do not expose this application directly to the internet without proper authentication
- Consider implementing authentication and authorization for production use

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
