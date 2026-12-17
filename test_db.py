"""Проверки на временной базе. Запуск: python -m unittest -v"""
import sqlite3
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import patch

import db


class FinanceTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = patch.object(db, "DB", Path(tmp.name) / "test.db")
        path.start()
        self.addCleanup(path.stop)
        db.initialize()
        self.today = date.today().isoformat()
        self.month = self.today[:7]

    def snapshot(self):
        return db.overview(self.month)

    def transfer(self, **changes):
        item = dict(kind="transfer", day=self.today, title="Перевод",
                    amount=50000, account_id=1, to_account_id=2)
        db.mutate("transactions", {**item, **changes})

    def test_transfer(self):
        before = self.snapshot()
        self.transfer()
        after = self.snapshot()
        self.assertEqual([b["balance"]-a["balance"] for a, b in
                          zip(before["accounts"], after["accounts"])], [-50000, 50000, 0])
        self.assertEqual(before["totals"], after["totals"])
        self.assertEqual(before["distribution"], after["distribution"])

    def test_rollback(self):
        before = self.snapshot()
        for change in (dict(to_account_id=1), dict(amount=0), dict(amount=-1),
                       dict(amount=100000000, tags=["откат"]),
                       dict(day="2000-01-01", amount=1700000)):
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.transfer(**change)
        self.assertEqual(self.snapshot(), before)
        self.assertNotIn("откат", [r[1] for r in db.table_data("tags")["rows"]])

    def test_expense_and_tags(self):
        before = self.snapshot()["totals"]
        db.mutate("transactions", dict(kind="expense", title="Обед", day=self.today, amount=13055,
                  category_id=3, account_id=2, in_budget=False, tags=["Кафе", "кафе", "тест"]))
        after = self.snapshot()
        self.assertEqual(after["totals"]["spent"], before["spent"])
        self.assertEqual(after["totals"]["expense"], before["expense"]+13055)
        tid = after["transactions"][0]["id"]
        links = db.table_data("transaction_tags")["rows"]
        self.assertEqual(sum(r[0] == tid for r in links), 2)
        with db.connection() as con, self.assertRaises(sqlite3.IntegrityError):
            con.execute("INSERT INTO transaction_tags VALUES (?,?)", links[0])
        db.mutate("delete-transaction", {"id": tid})
        self.assertNotIn(tid, [r[0] for r in db.table_data("transaction_tags")["rows"]])
        self.assertEqual(self.snapshot()["totals"], before)

    def test_goals(self):
        before = self.snapshot()["plans"][0]
        self.transfer(plan_id=before["id"], to_account_id=3)
        self.assertEqual(self.snapshot()["plans"][0]["paid"], before["paid"]+50000)
        with self.assertRaises(ValueError):
            self.transfer(plan_id=before["id"], to_account_id=3, amount=before["target_amount"])
        db.mutate("delete-plan", {"id": before["id"]})
        self.assertIsNone(self.snapshot()["transactions"][0]["plan_id"])

    def test_subscription(self):
        db.mutate("plans", dict(name="Кино", plan_type="subscription",
                               target_amount=10000, due_date="2024-01-31"))
        pid = self.snapshot()["plans"][-1]["id"]
        payment = dict(kind="expense", account_id=1, plan_id=pid, day=self.today,
                       category_id=4, title="Фильмы", amount=10000)
        for expected in ["2024-02-29", "2024-03-31"]:
            db.mutate("transactions", payment)
            self.assertEqual(self.snapshot()["plans"][-1]["due_date"], expected)

    def test_debt(self):
        before = self.snapshot()["plans"][2]
        db.mutate("transactions", dict(kind="expense", account_id=1, plan_id=before["id"],
                  day=self.today, category_id=8, title="Погашение", amount=10000))
        self.assertEqual(self.snapshot()["plans"][2]["paid"], 10000)
        with self.assertRaises(ValueError):
            self.transfer(plan_id=before["id"])

    def test_budget_and_reset(self):
        initial = self.snapshot()["totals"]
        db.mutate("budget", dict(month=self.month, monthly_limit=1000000))
        db.initialize()
        self.assertEqual(self.snapshot()["totals"]["budget"], 1000000)
        db.mutate("reset", {})
        self.assertEqual(self.snapshot()["totals"], initial)

    def test_queries(self):
        with self.assertRaises(ValueError):
            db.table_data("sqlite_master")
        with self.assertRaises(ValueError):
            db.example("DROP TABLE accounts")
        self.assertEqual(len(db.TABLES), 7)
        for name in db.EXAMPLES:
            self.assertTrue(db.example(name)["rows"])
        with db.connection() as con:
            self.assertEqual(con.execute("PRAGMA foreign_key_check").fetchall(), [])
            self.assertEqual(con.execute("PRAGMA integrity_check").fetchone()[0], "ok")


if __name__ == "__main__":
    unittest.main()
