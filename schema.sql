PRAGMA foreign_keys = ON;

CREATE TABLE accounts (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('card','cash','savings')),
    opening_balance INTEGER NOT NULL CHECK (opening_balance >= 0)
);

CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL CHECK (kind IN ('income','expense')),
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    UNIQUE (id, kind)
);

CREATE TABLE financial_plans (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 60),
    plan_type TEXT NOT NULL CHECK (plan_type IN ('goal','payable','receivable','subscription')),
    target_amount INTEGER NOT NULL CHECK (target_amount > 0),
    due_date TEXT NOT NULL
);

CREATE TABLE transactions (
    id INTEGER PRIMARY KEY,
    day TEXT NOT NULL,
    title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 80),
    kind TEXT NOT NULL CHECK (kind IN ('expense','income','transfer')),
    amount INTEGER NOT NULL CHECK (amount > 0),
    account_id INTEGER NOT NULL REFERENCES accounts(id),
    to_account_id INTEGER REFERENCES accounts(id),
    category_id INTEGER,
    plan_id INTEGER REFERENCES financial_plans(id) ON DELETE SET NULL,
    in_budget INTEGER NOT NULL CHECK (in_budget IN (0,1)),
    FOREIGN KEY (category_id, kind) REFERENCES categories(id, kind),
    CHECK (kind = 'expense' OR in_budget = 0),
    CHECK ((kind = 'transfer' AND category_id IS NULL AND to_account_id IS NOT NULL
            AND account_id <> to_account_id)
        OR (kind <> 'transfer' AND category_id IS NOT NULL AND to_account_id IS NULL))
);
CREATE INDEX tx_day ON transactions(day);
CREATE INDEX tx_plan ON transactions(plan_id);

CREATE TABLE tags (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK(length(name) BETWEEN 1 AND 24)
);

CREATE TABLE transaction_tags (
    transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id),
    PRIMARY KEY (transaction_id, tag_id)
) WITHOUT ROWID;

CREATE TABLE monthly_budget (
    month TEXT PRIMARY KEY NOT NULL,
    monthly_limit INTEGER NOT NULL CHECK (monthly_limit > 0)
);

-- Деньги хранятся в копейках. У перевода две проводки и одна запись в журнале.
CREATE VIEW movements AS
    SELECT id, day, account_id, CASE WHEN kind='income' THEN amount ELSE -amount END AS delta
    FROM transactions
    UNION ALL
    SELECT id, day, to_account_id, amount FROM transactions WHERE kind='transfer';

CREATE VIEW balances AS
    SELECT a.*, a.opening_balance + COALESCE(SUM(m.delta), 0) AS balance
    FROM accounts a LEFT JOIN movements m ON a.id=m.account_id
    GROUP BY a.id;
