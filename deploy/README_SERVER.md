# Deploy on the existing Ubuntu Server + Cloudflare Tunnel

This project is configured to run as a separate service on 127.0.0.1:5055.
It does not use the existing bot ports 3777/3778 or store port 8080.

## 1) Upload and extract
Upload this ZIP to the server, then run:

```bash
sudo mkdir -p /home/elabdtires/apps/global-sales-dashboard
sudo chown -R elabdtires:elabdtires /home/elabdtires/apps/global-sales-dashboard
unzip Global_Sales_Dashboard_Server_Ready.zip -d /home/elabdtires/apps/global-sales-dashboard
```

The project root becomes:
`/home/elabdtires/apps/global-sales-dashboard/Global_Sales_Dashboard`

## 2) Create Python environment and install production dependencies

```bash
cd /home/elabdtires/apps/global-sales-dashboard/Global_Sales_Dashboard
sudo apt update
sudo apt install -y python3-venv python3-pip unzip
python3 -m venv /home/elabdtires/apps/global-sales-dashboard/venv
/home/elabdtires/apps/global-sales-dashboard/venv/bin/pip install --upgrade pip
/home/elabdtires/apps/global-sales-dashboard/venv/bin/pip install -r requirements-server.txt
```

## 3) Check the app locally on the server

```bash
/home/elabdtires/apps/global-sales-dashboard/venv/bin/gunicorn \
  --workers 1 --threads 4 --timeout 120 \
  --bind 127.0.0.1:5055 wsgi:app
```

In another server terminal, test:

```bash
curl http://127.0.0.1:5055/api/health
curl http://127.0.0.1:5055/api/filters
```

Stop the foreground Gunicorn test with Ctrl+C after it succeeds.

## 4) Install systemd service

```bash
sudo cp deploy/global-sales-dashboard.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now global-sales-dashboard
sudo systemctl status global-sales-dashboard --no-pager
```

Logs:

```bash
sudo journalctl -u global-sales-dashboard -n 100 --no-pager
```

## 5) Add Cloudflare Tunnel hostname

In Cloudflare Zero Trust, open the existing tunnel and add a Public Hostname:

- Subdomain: `dashboard`
- Domain: `elabdtires.shop`
- Service type: `HTTP`
- URL: `127.0.0.1:5055`

Do not edit or replace the existing bot, admin, or store routes.
Do not expose port 5055 publicly or open it in the router; Cloudflare Tunnel connects locally.

Expected public URL:
`https://dashboard.elabdtires.shop`

## 6) Acceptance tests

Open these URLs after adding the hostname:

- `/` — dashboard
- `/api/health` — database health
- `/api/filters` — filter values
- `/api/dashboard` — KPI and chart data
- `/api/discount-profit` — scatter data
- `/api/ml/model-info` — model readiness
- `/api/ml/options` — ML dropdown options

Also test one prediction from the UI and restart the service. SQLite must remain present at:
`database/global_sales.db`

## Notes
- The systemd unit assumes the existing Linux account is `elabdtires`.
- If your server account differs, edit `User`, `Group`, and paths in the service file before enabling it.
- Keep `database/global_sales.db` on the server's persistent disk. Back it up before replacing the project.
- The Flask development server is not used in production; Gunicorn serves the WSGI app.
