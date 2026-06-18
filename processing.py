from sqlalchemy.orm import Session
from loguru import logger

from app.models.upload import Upload, UploadStatus, UploadType
from app.models.transcript import Transcript
from app.models.lecture_notes import LectureNotes
from app.models.meeting_minutes import MeetingMinutes
from app.services.transcription import transcription_service
from app.services.ai_service import lecture_ai_service, meeting_ai_service
from app.services.rag_service import rag_service
from app.services.file_service import is_video_file


def process_upload(db: Session, upload_id: int) -> None:

    upload = db.query(Upload).filter(Upload.id == upload_id).first()

    if not upload:
        logger.error(f"Upload {upload_id} not found")
        return

    logger.info(f"Processing upload {upload_id}: {upload.title}")

    upload.status = UploadStatus.PROCESSING
    db.commit()

    transcript_text = None
    detected_language = None

    try:
        # =====================
        # STEP 1: TRANSCRIPTION
        # =====================
        file_path = upload.file_path

        if is_video_file(upload.file_extension):
            file_path = transcription_service.extract_audio_from_video(file_path)

        transcript_text, detected_language, processing_time = transcription_service.transcribe(
            file_path=file_path,
            language_choice=upload.language_choice,
        )

        if not transcript_text or len(transcript_text.strip()) < 10:
            raise ValueError("Empty or invalid transcription result")

        word_count = len(transcript_text.split())

        transcript = Transcript(
            upload_id=upload_id,
            content=transcript_text,
            detected_language=detected_language,
            word_count=word_count,
            processing_time_seconds=processing_time,
            whisper_model_used=upload.__dict__.get("whisper_model", "base"),
        )

        db.add(transcript)
        upload.detected_language = detected_language
        db.commit()

        logger.info(f"Transcript saved ({word_count} words)")

        # =====================
        # STEP 2: AI GENERATION
        # =====================
        ai_outputs = {}

        try:
            if upload.upload_type == UploadType.LECTURE:
                logger.info("Generating lecture AI outputs")

                ai_outputs = lecture_ai_service.generate_all(transcript_text)

                db.add(LectureNotes(
                    upload_id=upload_id,
                    short_summary=ai_outputs.get("short_summary"),
                    detailed_summary=ai_outputs.get("detailed_summary"),
                    topic_wise_notes=ai_outputs.get("topic_wise_notes"),
                    key_topics=ai_outputs.get("key_topics"),
                    important_concepts=ai_outputs.get("important_concepts"),
                    important_definitions=ai_outputs.get("important_definitions"),
                    important_points=ai_outputs.get("important_points"),
                    study_notes=ai_outputs.get("study_notes"),
                    revision_notes=ai_outputs.get("revision_notes"),
                ))

            elif upload.upload_type == UploadType.MEETING:
                logger.info("Generating meeting AI outputs")

                ai_outputs = meeting_ai_service.generate_all(transcript_text)

                db.add(MeetingMinutes(
                    upload_id=upload_id,
                    meeting_summary=ai_outputs.get("meeting_summary"),
                    formal_minutes=ai_outputs.get("formal_minutes"),
                    key_decisions=ai_outputs.get("key_decisions"),
                    action_items=ai_outputs.get("action_items"),
                    follow_up_tasks=ai_outputs.get("follow_up_tasks"),
                    discussion_topics=ai_outputs.get("discussion_topics"),
                    deadlines_detected=ai_outputs.get("deadlines_detected"),
                    attendees_mentioned=ai_outputs.get("attendees_mentioned"),
                ))

        except Exception as e:
            logger.error(f"AI generation failed but continuing pipeline: {e}")

        db.commit()

        # =====================
        # STEP 3: RAG INDEXING
        # =====================
        try:
            logger.info("Indexing transcript in vector DB")

            rag_service.index_transcript(
                user_id=upload.user_id,
                upload_id=upload_id,
                transcript=transcript_text,
                title=upload.title,
            )

        except Exception as e:
            logger.error(f"RAG indexing failed: {e}")

        # =====================
        # FINAL STEP
        # =====================
        upload.status = UploadStatus.COMPLETED
        db.commit()

        logger.info(f"Upload {upload_id} completed successfully")

    except Exception as e:
        logger.error(f"Pipeline failed for upload {upload_id}: {e}")

        upload.status = UploadStatus.FAILED
        upload.error_message = str(e)
        db.commit()

        raise