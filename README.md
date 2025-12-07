# FinBoard - Custom Finance Dashboard
A modern, fully-functional finance dashboard builder built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Zustand**. Create custom widgets to fetch, visualize, and manage real-time financial data from any API.
## ?? Features
? **Widget Management**
- Add, remove, and configure widgets
- Support for 3 widget types: Charts, Tables, and Cards
- Drag-and-drop widget reordering
- Resize widgets to your preference
- Edit widget titles inline
? **Real-Time Data**
- Fetch data from any REST API
- Auto-refresh at configurable intervals
- Intelligent data caching with TTL
- Rate-limit detection and error handling
? **Smart Data Handling**
- JSON field explorer with dot-path support
- Automatic field extraction from API responses
- Support for nested object properties
- Smart array handling and normalization
? **Visualizations**
- **Line Charts**: Real-time data visualization using Recharts
- **Tables**: Detailed data view with scrolling
- **Cards**: Compact summary cards for quick insights
? **Persistence & Export**
- Auto-save to browser localStorage
- Export dashboard configuration as JSON
- Import previously exported configurations
- Never lose your setup
? **User Experience**
- Dark/light theme toggle with persistence
- Responsive design for all screen sizes
- Smooth animations and transitions
- Loading and error states
- Intuitive UI with helpful hints
? **Dashboard Templates**
- Pre-built templates for quick setup
- "Day Trader" template with real-time data
- "Long-term Investor" template with historical data
- One-click apply to create default widget layouts
## ?? Quick Start
### Prerequisites
- Node.js 18+ and npm/yarn
- Modern browser (Chrome, Firefox, Safari, Edge)
### Installation
`ash
cd finboard
npm install
npm run dev
`
Then open http://localhost:3000 in your browser.
## ?? How to Use
### Adding Your First Widget
1. Click **"? Add Widget"** button
2. Enter widget details:
   - **Title**: Name your widget (e.g., "Stock Price")
   - **Type**: Choose Chart, Table, or Card
   - **API URL**: Enter your data source URL
   - **Refresh Interval**: Set auto-refresh time (minimum 5 seconds)
3. Click **"Test API"** to fetch sample data
4. Select fields you want to display
5. Click **"Add Widget"** to create
### Managing Widgets
- **Drag widgets**: Click and drag to reorder
- **Resize widgets**: Grab the bottom-right corner to resize
- **Edit titles**: Click the widget title to rename inline
- **Configure widgets**: Click the ⚙️ button to edit widget settings
- **Delete widgets**: Click the ✕ button to remove
### Dashboard Templates
- Click **"📋 Templates"** button in the dashboard
- Select **"📈 Day Trader"** for real-time trading widgets
- Select **"💼 Long-term Investor"** for portfolio analysis widgets
- Templates will replace your current dashboard (with confirmation)
### Backup & Restore
- **Export**: Click "?? Export Config" to download your setup as JSON
- **Import**: Click "?? Import Config" and select a JSON file to restore
## ??? Project Structure
finboard/
+-- app/
�   +-- layout.tsx
�   +-- page.tsx
�   +-- globals.css
+-- components/
�   +-- Header.tsx
�   +-- ThemeToggle.tsx
�   +-- Dashboard.tsx
�   +-- WidgetCard.tsx
�   +-- AddWidgetModal.tsx
�   +-- ChartWidget.tsx
�   +-- TableWidget.tsx
+-- store/
�   +-- useDashboardStore.ts
+-- lib/
�   +-- fetcher.ts
�   +-- jsonExplorer.ts
## ?? Available Scripts
`ash
npm run dev         # Start development server
npm run build       # Build for production
npm start           # Start production server
npm run lint        # Run ESLint
`
## ?? Supported API Formats
**Array of objects:**
`json
[
  { "date": "2024-01-01", "price": 100 },
  { "date": "2024-01-02", "price": 102 }
]
`
**Object with data array:**
`json
{
  "data": [
    { "name": "Product A", "sales": 1000 }
  ]
}
`
**Timestamp-value pairs:**
`json
{
  "2024-01-01": 100,
  "2024-01-02": 102
}
`
## ?? Troubleshooting
**Widget shows "Loading..."**
- Check API URL is correct
- Verify API is accessible and CORS-enabled
- Check browser console for errors
**Rate limit errors (429)**
- Increase refresh interval
- Check API rate limit documentation
**Fields not discovered**
- API might require authentication
- Response format might not be supported
- Try a different API endpoint
## ?? Deployment
### Vercel (Recommended)
Push to GitHub and connect to Vercel for automatic deployments.
### Self-Hosted
`ash
npm run build
npm start
`
## ?? Tech Stack
- Next.js 14 - React framework
- TypeScript - Type safety
- Tailwind CSS - Styling
- Zustand - State management
- Recharts - Charts
- react-grid-layout - Grid system
- axios - HTTP client
## ?? License
MIT License - feel free to use this project for any purpose.
---
**Happy Dashboard Building! ??**
