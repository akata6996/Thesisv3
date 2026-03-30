# Flask backend (ESP32/Raspberry Pi gateway demo)

Run the backend API and static frontend together:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python server.py
```

Then open `http://localhost:5000`.

## API endpoints

- `GET /api/nodes?search=`
- `GET /api/logs?search=&admission=&page=1&limit=20`
- `POST /api/enrollments`
- `POST /api/ingest`

## Database files

- `data/schema.sql`: table definitions
- `data/seed.sql`: initial demo rows
- `data/iot_verifiability.db`: auto-created on server startup (not committed)
