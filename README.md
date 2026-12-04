# SmartMudi AI

A stock, expiry and restock assistant for small grocery (mudi) shops in Bangladesh.

**Status: frontend prototype with sample data.** No backend, login or trained ML model yet.

## Screens
| Screen | What it does |
|---|---|
| Dashboard | Stock value, alerts, 14-day sales and 3-day estimate, "sell first" list |
| Stock | Add products and batches, view batches, create a QR batch label |
| Sell | One-tap sale, deducted from the earliest-expiring batch (FEFO), with undo |
| Expiry Risk | Units likely to remain unsold at expiry, and the daily rate needed to clear them |
| Restock | Reorder point and suggested order quantity |

## How the estimates work
- Daily demand = average of the last 7 full days of sales (moving average).
- Expiry risk = batch quantity minus units expected to sell before expiry, counting earlier batches first.
- Reorder point = daily demand x delivery days + safety stock.
- Suggested order = daily demand x (delivery days + 7) + safety stock - usable stock.

## Run locally
    npm install
    npm run dev

## Deploy on Vercel
Import the GitHub repository in Vercel. The Vite preset is detected; click Deploy.

## Planned
FastAPI backend, MongoDB Atlas, login, ML demand forecasting, Bangla voice entry.

## Team
Abu Shahriar Udoy and Shuvo Sarkar (Leading University), Pritam Roy (Shahjalal University of Science and Technology)
