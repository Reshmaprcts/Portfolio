# Folio

A small portfolio tracker built with React, ASP.NET Core, and SQLite. Users can create an account, track cash deposits and withdrawals, record stock buys and sells, maintain a ticker watchlist, and view portfolio history and allocation charts.

## Project layout

```text
Portfolio/
├── Portfolio.Api/                 ASP.NET Core backend
│   ├── Controllers/               HTTP routes and request handling
│   ├── Data/                      EF Core database context
│   ├── Models/
│   │   ├── Entities/              Database tables
│   │   ├── Portfolio/             Portfolio calculation state
│   │   ├── Requests/              Data accepted by API endpoints
│   │   └── Responses/             Data returned by API endpoints
│   ├── Services/                  Authentication tokens and portfolio rules
│   └── Program.cs                 App startup and dependency registration
└── client/                        React frontend
    └── src/
        ├── api/                   HTTP client and endpoint functions
        ├── components/            Reusable UI, grouped by feature
        ├── types/                 Shared TypeScript data shapes
        ├── utils/                 Formatting and small helpers
        ├── App.tsx                Page layout and top-level app state
        └── main.tsx               React entry point
```

### Where to make changes

- Add or change an API route in the matching file under `Portfolio.Api/Controllers`.
- Put database entities and request/response data shapes in `Portfolio.Api/Models`.
- Put calculations or reusable backend rules in `Portfolio.Api/Services`.
- Add a UI component under `client/src/components` in the matching feature folder.
- Add frontend requests in `client/src/api` and shared TypeScript types in `client/src/types`.

## Run locally

Requirements: .NET 10 SDK and Node.js 20.19+.

1. Start the API:

   ```powershell
   dotnet run --project .\Portfolio.Api\Portfolio.Api.csproj
   ```

2. In another terminal, start the React app:

   ```powershell
   Set-Location .\client
   npm install
   npm run dev
   ```

3. Open the Vite URL shown in the terminal (normally `http://localhost:5173`) and create an account.

The API creates `portfolio.db` on first run. The frontend calls the API at `http://localhost:5000`; set `VITE_API_URL` if you run it elsewhere.

## Notes

- Prices are not fetched from a market-data provider. A holding is valued at the latest price entered in a recorded buy or sell transaction.
- This app is for personal tracking and is not connected to a brokerage or payment service.
- The API uses a development-only JWT signing key when `Jwt:Key` is not configured. Set a long, unique secret with the `Jwt__Key` environment variable before deploying, and use HTTPS and a production database.
- The SQLite database is created with EF Core `EnsureCreated` for this small starter. Use EF Core migrations when evolving a deployed schema.
