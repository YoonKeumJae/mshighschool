import unittest
from html.parser import HTMLParser
from pathlib import Path


INDEX = Path(__file__).resolve().parents[1] / "index.html"


class ScheduleParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.schedule_depth = 0
        self.section_ids = []
        self.schedule_text = []
        self.schedule_times = []
        self.schedule_events = 0
        self.links = []
        self.current_link = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "section":
            self.section_ids.append(attributes.get("id"))
            if attributes.get("id") == "schedule":
                self.schedule_depth = 1
        elif self.schedule_depth:
            if tag == "section":
                self.schedule_depth += 1
            elif tag == "article":
                self.schedule_events += 1
            elif tag == "time":
                self.schedule_times.append(attributes.get("datetime"))
        if tag == "a":
            self.current_link = attributes.get("href")

    def handle_endtag(self, tag):
        if self.schedule_depth and tag == "section":
            self.schedule_depth -= 1
        if tag == "a" and self.current_link is not None:
            self.links.append(self.current_link)
            self.current_link = None

    def handle_data(self, data):
        if self.schedule_depth and data.strip():
            self.schedule_text.append(data.strip())


class SchedulePageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.parser = ScheduleParser()
        cls.parser.feed(INDEX.read_text(encoding="utf-8"))
        cls.schedule_text = " ".join(cls.parser.schedule_text)

    def test_schedule_section_has_all_six_events_and_details(self):
        expected_content = (
            "08:40",
            "09:40",
            "부스 설치·최종 점검",
            "각 부스",
            "부스 책임 교사·도우미",
            "10:00",
            "10:20",
            "개회",
            "체육관 2층 대강당(마소홀)",
            "김마소·박마소",
            "1차 부스 운영",
            "4회 운영 · 회당 25분",
            "1차 도우미",
            "점심(급식)",
            "급식실",
            "2차 부스 운영",
            "3회 운영",
            "2차 도우미",
            "폐회·정리, 만족도 설문(QR)",
            "담임·부스 책임 교사",
        )

        self.assertIn("schedule", self.parser.section_ids)
        self.assertEqual(self.parser.schedule_events, 6)
        self.assertEqual(
            self.parser.schedule_times,
            [
                "2026-12-12",
                "08:40", "09:40",
                "10:00", "10:20",
                "10:20", "12:20",
                "12:20", "13:10",
                "13:10", "14:40",
                "14:40", "15:00",
            ],
        )
        for content in expected_content:
            with self.subTest(content=content):
                self.assertIn(content, self.schedule_text)
        self.assertEqual(self.schedule_text.count("장소"), 6)
        self.assertEqual(self.schedule_text.count("담당"), 6)

    def test_timetable_navigation_targets_schedule_without_application_link(self):
        self.assertGreaterEqual(self.parser.links.count("#schedule"), 2)
        self.assertNotIn("체험 신청", self.schedule_text)


if __name__ == "__main__":
    unittest.main()
