# Frontend: Invoice Intelligence

This is the React frontend for the invoice intelligence POC.

## Requirements

- Node.js 18+

## Run locally

```bash
cd frontend
npm install
npm start
```

## Configuration

The frontend uses the backend at `http://localhost:8080/api` by default.
Override with:

```bash
REACT_APP_API_BASE_URL=http://your-backend-url/api npm start
```
