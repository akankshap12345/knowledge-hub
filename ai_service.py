class LectureAIService:
    def generate_all(self, text: str):
        return {
            "short_summary": text[:300],
            "detailed_summary": text[:1000],
            "topic_wise_notes": [],
            "key_topics": self._extract_keywords(text),
            "important_concepts": [],
            "important_definitions": [],
            "important_points": text.split(".")[:10],
            "study_notes": text[:1500],
            "revision_notes": text[:800],
        }

    def _extract_keywords(self, text):
        words = text.lower().split()
        common = ["the", "is", "and", "to", "of", "in", "a", "for"]
        return list(set([w for w in words if w not in common]))[:10]


class MeetingAIService:
    def generate_all(self, text: str):
        return {
            "meeting_summary": text[:500],
            "formal_minutes": text[:1000],
            "key_decisions": [],
            "action_items": text.split(".")[:10],
            "follow_up_tasks": [],
            "discussion_topics": [],
            "deadlines_detected": [],
            "attendees_mentioned": [],
        }


lecture_ai_service = LectureAIService()
meeting_ai_service = MeetingAIService()