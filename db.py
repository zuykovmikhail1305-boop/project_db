"""Доступ к SQLite и правила учёта. Все суммы в копейках."""
import calendar
import sqlite3
from contextlib import contextmanager
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DB = ROOT / "potok.db"
TABLES = ("accounts", "categories", "transactions", "tags", "transaction_tags",
          "financial_plans", "monthly_budget")
PLAN_KINDS = {"goal": "transfer", "payable": "expense",
              "receivable": "income", "subscription": "expense"}


@contextmanager
def connection():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    try:
        with con:
            yield con
    finally:
        con.close()


def rows(con, sql, *params):
    return [dict(row) for row in con.execute(sql, params)]


def initialize():
    with connection() as con:
        if not con.execute("SELECT 1 FROM sqlite_master WHERE name='accounts'").fetchone():
            con.executescript("BEGIN;\n" + (ROOT / "schema.sql").read_text(encoding="utf-8"))
            seed(con)


def seed(con):
    today = date.today()
    month = today.strftime("%Y-%m")
    con.executemany("INSERT INTO accounts VALUES (?,?,?,?)", [
        (1, "Основная карта", "card", 1545000), (2, "Наличные", "cash", 980000),
        (3, "Накопления", "savings", 3000000)])
    con.executemany("INSERT INTO categories VALUES (?,?,?,?,?)", [
        (1, "Продукты", "expense", "cart", "#ff7359"),
        (2, "Транспорт", "expense", "car", "#ffb448"),
        (3, "Кафе и рестораны", "expense", "coffee", "#9680ed"),
        (4, "Развлечения", "expense", "ticket", "#50b6a3"),
        (5, "Покупки", "expense", "bag", "#639af2"),
        (6, "Жильё", "expense", "home", "#e17fb0"),
        (7, "Здоровье", "expense", "heart", "#83b745"),
        (8, "Прочее", "expense", "dots", "#8993ab"),
        (9, "Зарплата", "income", "work", "#2ba779"),
        (10, "Подработка", "income", "laptop", "#269a91"),
        (11, "Другие доходы", "income", "wallet", "#458959")])
    con.executemany("INSERT INTO financial_plans VALUES (?,?,?,?,?)", [
        (i, title, kind, amount*100, (today+timedelta(days=days)).isoformat())
        for i, title, kind, amount, days in [
            (1, "Путешествие", "goal", 60000, 115),
            (2, "Новый ноутбук", "goal", 90000, 203),
            (3, "Вернуть Антону", "payable", 3500, 10),
            (4, "Марина", "receivable", 2000, 5),
            (5, "Музыка", "subscription", 299, 7)]])
    prev = today.replace(day=1) - timedelta(days=1)
    con.executemany("INSERT INTO monthly_budget VALUES (?,?)",
                    [(month, 3500000), (prev.strftime("%Y-%m"), 3000000)])

    def add(day, title, amount, category, account=1, tags="", goal=None):
        kind = "transfer" if goal else "income" if category >= 9 else "expense"
        save_transaction(con, dict(day=day.isoformat(), title=title, amount=amount*100,
                         kind=kind, account_id=account, category_id=category,
                         to_account_id=3 if goal else None, plan_id=goal,
                         tags=tags.split(), in_budget=kind=="expense"))

    add(prev.replace(day=1), "Зарплата", 54000, 9)
    add(prev.replace(day=3), "Отложено на отпуск", 19000, None, goal=1)
    add(prev.replace(day=8), "Техника", 14000, None, goal=2)
    add(prev.replace(day=11), "Магазин у дома", 4850, 1)
    add(prev.replace(day=16), "Аренда", 17500, 6)
    add(prev, "Проездной", 1400, 2)
    for offset, title, amount, category, account, tags, goal in [
        (16, "Аванс", 30000, 9, 1, "работа", None),
        (15, "Супермаркет", 3560, 1, 1, "дом", None),
        (14, "Билеты на поезд", 3600, 2, 1, "поездка", None),
        (12, "Кинотеатр", 1400, 4, 2, "друзья", None),
        (11, "Книжный магазин", 1850, 5, 1, "учёба", None),
        (9, "Ужин в ресторане", 2900, 3, 1, "друзья", None),
        (7, "Фермерский рынок", 2550, 1, 2, "дом", None),
        (6, "Концерт", 1550, 4, 1, "друзья", None),
        (5, "Метро", 720, 2, 2, "учёба", None),
        (4, "Обед", 525, 3, 1, "работа", None),
        (2, "На путешествие", 5000, None, 1, "отпуск", 1),
        (1, "Яндекс Такси", 480, 2, 1, "работа", None),
        (1, "Зарплата", 45000, 9, 1, "работа", None),
        (0, "Кофейня", 375, 3, 2, "друзья кафе", None),
        (0, "Перекрёсток", 2340, 1, 1, "дом", None)]:
        add(today.replace(day=max(today.day-offset, 1)), title, amount, category, account, tags, goal)


def check(condition, message):
    if not condition:
        raise ValueError(message)


def number(n):
    check(type(n) is int and 0 < n <= 99999999999, "Введите положительную сумму до 999 999 999,99 ₽")
    return n


def label(value, maximum):
    check(isinstance(value, str) and 0 < len(value.strip()) <= maximum,
          f"Введите название длиной до {maximum} символов")
    return value.strip()


def valid_date(value):
    try:
        day = date.fromisoformat(value)
        check(day.isoformat() == value and 1900 <= day.year <= 2099, "Дата вне диапазона")
        return day
    except (TypeError, ValueError):
        raise ValueError("Укажите дату с 1900 по 2099 год") from None


def plans(con):
    result = rows(con, """
        SELECT p.*, COALESCE(SUM(t.amount),0) AS paid
        FROM financial_plans p LEFT JOIN transactions t ON t.plan_id=p.id
        GROUP BY p.id ORDER BY p.id""")
    for p in result:
        if p["plan_type"] == "subscription":
            due = date.fromisoformat(p["due_date"])
            month = due.month-1 + p["paid"]//p["target_amount"]
            year, month = due.year + month//12, month%12+1
            p["due_date"] = date(year, month, min(due.day, calendar.monthrange(year, month)[1])).isoformat()
            p["paid"] = 0
    return result


def save_transaction(con, data):
    kind, source = data["kind"], data["account_id"]
    target, category, plan = data.get("to_account_id"), data.get("category_id"), data.get("plan_id")
    amount = number(data["amount"])
    check(valid_date(data["day"]) <= date.today(), "Нельзя провести операцию будущей датой")
    accounts = {a["id"]: a["type"] for a in con.execute("SELECT * FROM accounts")}
    check(source in accounts, "Выберите счёт")
    if kind == "transfer":
        check(target in accounts and source != target, "Для перевода нужны два разных счёта")
    if plan is not None:
        p = next((p for p in plans(con) if p["id"] == plan), None)
        check(p and PLAN_KINDS[p["plan_type"]] == kind, "Неверный тип операции для плана")
        check(amount <= p["target_amount"]-p["paid"], "Сумма превышает остаток по плану")
        if p["plan_type"] == "goal":
            check(accounts[target] == "savings", "Пополняйте цель переводом на накопления")
        if p["plan_type"] == "subscription":
            check(amount == p["target_amount"], "Оплатите полную стоимость подписки")
    cursor = con.execute("""
        INSERT INTO transactions (day,title,kind,amount,account_id,to_account_id,category_id,plan_id,in_budget)
        VALUES (?,?,?,?,?,?,?,?,?)""", (data["day"], label(data["title"], 80), kind,
            amount, source, target, category, plan, int(kind=="expense" and data.get("in_budget", True))))
    tags = data.get("tags", [])
    check(isinstance(tags, list) and len(tags) <= 8, "Укажите до 8 тегов")
    for tag in {label(t, 24).lower() for t in tags}:
        con.execute("INSERT OR IGNORE INTO tags(name) VALUES (?)", (tag,))
        con.execute("INSERT INTO transaction_tags SELECT ?, id FROM tags WHERE name=?",
                    (cursor.lastrowid, tag))


def mutate(action, data):
    with connection() as con:
        con.execute("BEGIN IMMEDIATE")
        if action == "transactions":
            save_transaction(con, data)
        elif action == "budget":
            valid_date(data["month"]+"-01")
            con.execute("INSERT OR REPLACE INTO monthly_budget VALUES (?,?)",
                        (data["month"], number(data["monthly_limit"])))
        elif action == "plans":
            con.execute("""INSERT INTO financial_plans(name,plan_type,target_amount,due_date)
                           VALUES (?,?,?,?)""", (label(data["name"], 60), data["plan_type"],
                           number(data["target_amount"]), valid_date(data["due_date"]).isoformat()))
        elif action in ("delete-transaction", "delete-plan"):
            table = "transactions" if action=="delete-transaction" else "financial_plans"
            check(con.execute(f"DELETE FROM {table} WHERE id=?", (data["id"],)).rowcount,
                  "Запись уже удалена")
            con.execute("DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM transaction_tags)")
        elif action == "reset":
            for table in ("transactions", "tags", "financial_plans", "categories", "accounts", "monthly_budget"):
                con.execute(f"DELETE FROM {table}")
            seed(con)
        else:
            raise ValueError("Неизвестная команда")
        # Проверяем также историю при удалениях и внесении задним числом.
        negative = con.execute("""
            SELECT 1 FROM (
              SELECT a.opening_balance + SUM(m.delta) OVER
                 (PARTITION BY a.id ORDER BY m.day,m.id) AS running_balance
              FROM movements m JOIN accounts a ON a.id=m.account_id
            ) WHERE running_balance < 0 LIMIT 1""").fetchone()
        check(not negative, "Недостаточно средств на счёте. Проверьте сумму и дату операции.")


def overview(month):
    valid_date(month+"-01")
    start, end = month+"-01", month+"-31"
    with connection() as con:
        con.execute("BEGIN")
        totals = dict(con.execute("""
            SELECT COALESCE(SUM(amount) FILTER (WHERE kind='income'),0) AS income,
                   COALESCE(SUM(amount) FILTER (WHERE kind='expense'),0) AS expense,
                   COALESCE(SUM(amount) FILTER (WHERE in_budget=1),0) AS spent,
                   (SELECT monthly_limit FROM monthly_budget WHERE month=?) AS budget
            FROM transactions WHERE day BETWEEN ? AND ?""", (month, start, end)).fetchone())
        distribution = rows(con, """
            SELECT c.id, c.name, c.color, c.kind, SUM(t.amount) AS amount
            FROM transactions t JOIN categories c ON c.id=t.category_id
            WHERE t.day BETWEEN ? AND ? GROUP BY c.id ORDER BY amount DESC""", start, end)
        journal = rows(con, """
            SELECT t.*, GROUP_CONCAT(g.name, ', ') AS tags
            FROM transactions t LEFT JOIN transaction_tags tt ON t.id=tt.transaction_id
            LEFT JOIN tags g ON g.id=tt.tag_id WHERE t.day BETWEEN ? AND ?
            GROUP BY t.id ORDER BY t.day DESC,t.id DESC""", start, end)
        return dict(accounts=rows(con, "SELECT * FROM balances ORDER BY id"),
                    categories=rows(con, "SELECT * FROM categories ORDER BY id"),
                    transactions=journal, totals=totals, distribution=distribution, plans=plans(con),
                    tables=TABLES, today=date.today().isoformat())


def table_data(table):
    check(table in TABLES, "Неизвестная таблица")
    with connection() as con:
        cursor = con.execute(f"SELECT * FROM {table} ORDER BY 1 DESC")
        return dict(columns=[c[0] for c in cursor.description], rows=[list(r) for r in cursor])


# Выполняем только заранее заданные учебные запросы.
EXAMPLES = {
    "expenses": """SELECT substr(t.day, 1, 7) AS month,
       c.name AS category, SUM(t.amount) AS spent
FROM transactions AS t
JOIN categories AS c ON c.id = t.category_id
WHERE t.kind = 'expense'
GROUP BY month, c.id
ORDER BY month DESC, spent DESC""",
    "tagged": """SELECT t.id, t.title, g.name AS tag
FROM transactions AS t
JOIN transaction_tags AS tt ON tt.transaction_id = t.id
JOIN tags AS g ON g.id = tt.tag_id
ORDER BY t.id DESC, g.name""",
    "balances": """SELECT a.name, a.opening_balance,
       COALESCE(SUM(m.delta), 0) AS change,
       a.opening_balance + COALESCE(SUM(m.delta), 0) AS balance
FROM accounts AS a
LEFT JOIN movements AS m ON m.account_id = a.id
GROUP BY a.id""",
}


def example(name):
    check(name in EXAMPLES, "Запрос не найден")
    sql = EXAMPLES[name]
    with connection() as con:
        cursor = con.execute(sql)
        return dict(sql=sql, columns=[c[0] for c in cursor.description], rows=[list(r) for r in cursor])
