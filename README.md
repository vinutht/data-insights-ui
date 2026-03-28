# Data Insights Dashboard

A modern, responsive analytics dashboard built with React 18, TypeScript, Material-UI v5+, and Recharts for visualizing data insights from the Python Data Insights Application.

## Features

- 🎨 **Modern UI**: Built with Material-UI v6 and custom theming
- 📊 **Interactive Charts**: Multiple chart types with Recharts (bar, line, pie, scatter, histogram)
- 🎯 **Drag & Drop**: Resizable and draggable insight portlets with React Grid Layout
- 🌓 **Dark/Light Themes**: Toggle between light and dark modes
- 💾 **State Persistence**: Layout and preferences saved to localStorage
- 🔄 **Real-time Updates**: Auto-refresh capabilities with React Query
- 📱 **Responsive Design**: Mobile-friendly responsive layout
- 🚀 **Type Safety**: Full TypeScript support with strict mode
- ⚡ **Fast Development**: Vite build tool with hot reload

## Technology Stack

- **Frontend Framework**: React 18.3.1
- **Language**: TypeScript 5.6.2
- **UI Library**: Material-UI v6.1.6
- **Charts**: Recharts 2.12.7
- **State Management**: Zustand 5.0.1 with persist middleware
- **Data Fetching**: TanStack Query (React Query) 5.59.16
- **Grid Layout**: React Grid Layout 1.5.2
- **Build Tool**: Vite 6.0.1
- **HTTP Client**: Axios 1.7.7

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Python Data Insights Application running (for backend API)

### Installation

1. Navigate to the dashboard directory:
```bash
cd dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment configuration:
```bash
cp .env.example .env
```

4. Update environment variables in `.env` as needed:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_ENABLE_MOCK_DATA=true
VITE_DEBUG_MODE=true
```

5. Start the development server:
```bash
npm run dev
```

6. Open your browser to `http://localhost:5173`

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

## Project Structure

```
dashboard/
├── public/                 # Static assets
├── src/
│   ├── api/               # API client and endpoints
│   ├── components/        # React components
│   │   ├── charts/        # Chart components
│   │   ├── layout/        # Layout components
│   │   └── portlets/      # Dashboard portlets
│   ├── config/            # Configuration files
│   ├── hooks/             # Custom React hooks
│   ├── store/             # Zustand state stores
│   ├── theme/             # Material-UI themes
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   ├── App.tsx            # Root component
│   └── main.tsx           # Entry point
├── .env                   # Environment variables
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vite configuration
└── README.md              # This file
```

## Key Components

### Dashboard
Main dashboard component with grid layout and portlet management.

### InsightPortlet
Individual insight visualization with:
- SQL query execution
- Chart rendering
- Summary processing
- Fullscreen mode
- Refresh controls

### DynamicChart
Recharts-based chart component supporting:
- Bar charts
- Line charts  
- Pie charts
- Scatter plots
- Histograms

### MainLayout
Application layout with:
- Collapsible sidebar
- Dataset management
- Theme toggle
- Health status

## Data Integration

The dashboard integrates with the Python Data Insights Application by:

1. **Loading Insight Tuples**: Reads JSON files from the `output/` directory
2. **Executing Queries**: Sends SQL queries to the backend API
3. **Processing Results**: Transforms data for chart visualization
4. **Template Processing**: Renders summary templates with query results

### Insight Tuple Structure

```typescript
interface InsightTuple {
  id: number;
  question: string;
  sql_query: string;
  summary_template: string;
  summary_sql: string;
  recommendation_template: string;
  recommendation_sql: string;
  visualization: VisualizationConfig;
}
```

### Supported Chart Types

- **Bar Chart**: Categorical data comparison
- **Line Chart**: Trends over time
- **Pie Chart**: Part-to-whole relationships  
- **Scatter Plot**: Correlation analysis
- **Histogram**: Distribution visualization

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:8000` |
| `VITE_ENABLE_MOCK_DATA` | Use mock data for development | `true` |
| `VITE_DEBUG_MODE` | Enable debug logging | `true` |
| `VITE_LOG_LEVEL` | Logging level | `debug` |
| `VITE_SHOW_ERROR_DETAILS` | Show detailed error messages | `true` |

### Theme Customization

The dashboard supports custom theming through Material-UI's theme system. Modify `src/theme/index.ts` to customize:

- Colors and palette
- Typography (fonts, sizes)
- Component styles
- Spacing and layout
- Dark/light mode variants

### State Management

Uses Zustand for lightweight state management with three main stores:

- **Dashboard Store**: Manages insight tuples, layout, and grid state
- **Theme Store**: Handles theme switching and preferences
- **Preferences Store**: User settings and UI preferences

## API Integration

### Backend Endpoints

The dashboard expects these endpoints from the Python backend:

```
GET  /api/insights              # Get all insight tuples
POST /api/query/execute         # Execute SQL query
GET  /api/datasets              # List available datasets
POST /api/datasets/upload       # Upload new dataset
GET  /api/health                # Health check
```

### Mock Data

For development without a backend, enable mock data:

```env
VITE_ENABLE_MOCK_DATA=true
```

Mock data includes sample insight tuples and query results for testing.

## Deployment

### Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` directory.

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment-Specific Builds

Create environment-specific `.env` files:

- `.env.development`
- `.env.staging` 
- `.env.production`

## Troubleshooting

### Common Issues

1. **TypeScript Errors**: Ensure all dependencies are installed and types are properly defined
2. **API Connection**: Verify backend is running and `VITE_API_BASE_URL` is correct
3. **Chart Rendering**: Check data format matches expected chart configuration
4. **Layout Issues**: Clear localStorage to reset saved layout preferences

### Debug Mode

Enable debug mode for detailed logging:

```env
VITE_DEBUG_MODE=true
VITE_LOG_LEVEL=debug
```

### Performance

For large datasets:
- Enable query result caching
- Limit number of simultaneous portlets
- Use pagination for query results
- Optimize chart data processing

## Contributing

1. Follow TypeScript strict mode guidelines
2. Use ESLint and Prettier for code formatting
3. Add proper type definitions for new components
4. Include error handling for API calls
5. Test responsive design on multiple screen sizes

## License

This project is part of the Data Insights Application suite.
