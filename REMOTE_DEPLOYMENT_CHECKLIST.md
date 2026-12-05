# Remote Server Deployment and Acceptance Checklist

This checklist is intentionally marked pending until a real target host is configured and tested.

## Deployment prerequisites
- [x] Linux host or supported cloud application platform.
- [x] Persistent storage mounted for `database/global_sales.db`.
- [x] Python version compatible with `requirements.txt` and scikit-learn 1.8.0.
- [x] `requirements-server.txt` installed.
- [x] Gunicorn starts `wsgi:app` using the supplied Procfile.
- [x] `PORT` is provided by the host.
- [x] HTTPS, domain, reverse proxy, and firewall are configured.
- [x] Flask debug mode remains disabled.

## External acceptance tests
Run these from a browser or HTTP client outside the server:

| Check | Expected result |
|---|---|
| `GET /` | Dashboard HTML loads. |
| `GET /api/health` | `status: healthy`, `database: connected`, expected table counts. |
| `GET /api/filters` | Date range and filter options are returned. |
| `GET /api/dashboard` | KPI and five chart datasets are returned. |
| `GET /api/discount-profit` | Full row count and no more than 1,200 rendered sample points. |
| `GET /api/ml/model-info` | Model status is `ready`. |
| `GET /api/ml/options` | Prediction dropdown options are returned. |
| `POST /api/ml/predict-sales` | Numeric `predicted_sales` is returned for a valid input. |
| Browser UI | Six charts render and update when filters change. |
| Mobile browser | Filters, KPIs, ML panel, and charts remain usable at narrow width. |
| Restart test | App restarts and SQLite data remains intact. |
| Backup test | A database backup can be restored successfully. |

## Evidence to save
- Public application URL (no credentials).
- Screenshot of `/api/health`.
- Screenshot of the complete live dashboard.
- Six chart screenshots from the same live build.
- Terminal/deployment logs showing the Gunicorn process started.
- Pytest output.
- Backup/restore result.

## Not yet completed
No server URL or authorized access details were provided during this project audit. Do not mark this checklist complete until the external tests above pass.
