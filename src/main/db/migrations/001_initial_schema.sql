CREATE TABLE companies (
    ticker TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    current_fmv REAL NOT NULL,
    last_updated TEXT NOT NULL
);

CREATE TABLE grants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employer TEXT NOT NULL,
    ticker TEXT NOT NULL REFERENCES companies(ticker),
    label TEXT,
    grant_date TEXT NOT NULL,
    total_units INTEGER NOT NULL,
    grant_date_fmv REAL NOT NULL,
    cliff_months INTEGER NOT NULL DEFAULT 12,
    vesting_duration_months INTEGER NOT NULL DEFAULT 48,
    vesting_frequency TEXT NOT NULL DEFAULT 'monthly'
        CHECK(vesting_frequency IN ('monthly', 'quarterly', 'annual')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
