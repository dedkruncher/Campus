#!/usr/bin/env python3
"""Fetch the official daily replacement pages and publish only group T5-26."""
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.request import Request, urlopen
import json
import re
from pathlib import Path

BASE = "https://rsp.chemk.org/2korp"
GROUP = "Т5-26"
MONTHS = {
    "января": "01", "февраля": "02", "марта": "03", "апреля": "04",
    "мая": "05", "июня": "06", "июля": "07", "августа": "08",
    "сентября": "09", "октября": "10", "ноября": "11", "декабря": "12",
}

class TableParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows = []
        self.row = None
        self.cell = None
        self.in_cell = False
        self.all_text = []

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row = []
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []
            self.in_cell = True
        elif tag == "br" and self.in_cell:
            self.cell.append(" ")

    def handle_data(self, data):
        self.all_text.append(data)
        if self.in_cell and self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.in_cell and self.row is not None:
            self.row.append(clean(" ".join(self.cell or [])))
            self.cell = None
            self.in_cell = False
        elif tag == "tr" and self.row is not None:
            if self.row:
                self.rows.append(self.row)
            self.row = None

def clean(value):
    return re.sub(r"\s+", " ", value.replace("\xa0", " ")).strip()

def fetch(url):
    request = Request(url, headers={"User-Agent": "CAMPUS schedule updater/1.0"})
    with urlopen(request, timeout=25) as response:
        raw = response.read()
        charset = response.headers.get_content_charset() or "utf-8"
    try:
        html = raw.decode(charset)
    except (UnicodeDecodeError, LookupError):
        html = raw.decode("cp1251", errors="replace")
    parser = TableParser()
    parser.feed(html)
    return parser

def page_date(text):
    match = re.search(r"на\s+(\d{1,2})\s+([а-яё]+)\s+(\d{4})\s*г", text.lower())
    if not match:
        return None
    day, month_name, year = match.groups()
    month = MONTHS.get(month_name)
    return f"{year}-{month}-{int(day):02d}" if month else None

def split_lesson(detail):
    parts = [part.strip() for part in detail.split(",") if part.strip()]
    subject = parts[0] if parts else detail
    teacher = parts[1] if len(parts) > 1 else ""
    room = ", ".join(parts[2:]) if len(parts) > 2 else ""
    room = re.sub(r"^\d+\s*к\.?\s*,?\s*", "", room, flags=re.IGNORECASE)
    return subject, teacher, room

def parse_group(parser):
    active = ["", ""]
    lessons = []
    notes = []
    for row in parser.rows:
        if len(row) >= 6:
            sides = [(0, 1, 2), (3, 4, 5)]
        elif len(row) >= 3:
            sides = [(0, 1, 2)]
        else:
            continue
        for side, (group_i, pair_i, text_i) in enumerate(sides):
            group = row[group_i]
            pair = row[pair_i]
            detail = row[text_i]
            if group:
                active[side] = group.upper().replace(" ", "")
            if active[side] != GROUP or not detail:
                continue
            if "самостоятельной работы" in detail.lower() or "производственная практика" in detail.lower():
                notes.append(detail)
                continue
            if not pair:
                continue
            subject, teacher, room = split_lesson(detail)
            for pair_number in re.findall(r"\d+", pair):
                lessons.append({
                    "id": len(lessons) + 1,
                    "pair": pair_number,
                    "subject": subject,
                    "teacher": teacher,
                    "room": room,
                })
    return lessons, notes

def load_day(kind):
    url = f"{BASE}/{kind}.htm"
    parser = fetch(url)
    text = clean(" ".join(parser.all_text))
    date = page_date(text)
    if not date:
        return None
    lessons, notes = parse_group(parser)
    return {
        "date": date,
        "status": "published",
        "lessons": lessons,
        "note": " · ".join(dict.fromkeys(notes)),
        "source": url,
    }

def main():
    days = {}
    errors = []
    for kind in ("today", "tomorrow"):
        try:
            day = load_day(kind)
            if day:
                days[day["date"]] = day
            else:
                errors.append(f"{kind}: дата в документе пока не найдена")
        except Exception as exc:
            errors.append(f"{kind}: {type(exc).__name__}: {exc}")
    payload = {
        "group": GROUP,
        "corpus": 2,
        "updatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "days": days,
        "errors": errors,
    }
    output = Path("public/replacements.json")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    if not days:
        raise SystemExit("Neither official page produced a dated schedule; refusing to publish empty data.")

if __name__ == "__main__":
    main()
