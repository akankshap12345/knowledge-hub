import whisper
import time
import os
from typing import Optional, Tuple
from loguru import logger
from app.core.config import settings
from app.models.upload import LanguageChoice


class TranscriptionService:
    _model = None

    @classmethod
    def _get_model(cls):
        if cls._model is None:
            logger.info(f"Loading Whisper model: {settings.WHISPER_MODEL}")
            cls._model = whisper.load_model(settings.WHISPER_MODEL)
            logger.info("Whisper model loaded successfully")
        return cls._model

    def transcribe(
        self,
        file_path: str,
        language_choice: LanguageChoice = LanguageChoice.AUTO,
    ) -> Tuple[str, str, float]:
        """
        Transcribe audio/video file.
        Returns (transcript_text, detected_language, processing_time_seconds)
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Audio file not found: {file_path}")

        model = self._get_model()
        start_time = time.time()

        transcribe_options = {
            "verbose": False,
            "word_timestamps": False,
        }

        if language_choice == LanguageChoice.ENGLISH:
            transcribe_options["language"] = "en"
        elif language_choice == LanguageChoice.HINDI:
            transcribe_options["language"] = "hi"
        # AUTO: let Whisper detect

        logger.info(f"Transcribing file: {file_path}, language: {language_choice}")

        result = model.transcribe(file_path, **transcribe_options)

        transcript_text = result["text"].strip()
        detected_language = result.get("language", "unknown")
        processing_time = time.time() - start_time

        logger.info(
            f"Transcription complete: {len(transcript_text)} chars, "
            f"language={detected_language}, time={processing_time:.2f}s"
        )

        return transcript_text, detected_language, processing_time

    def extract_audio_from_video(self, video_path: str) -> str:
        """Extract audio from video for transcription."""
        try:
            import subprocess
            audio_path = video_path.rsplit(".", 1)[0] + "_audio.wav"
            cmd = [
                "ffmpeg", "-i", video_path,
                "-vn", "-acodec", "pcm_s16le",
                "-ar", "16000", "-ac", "1",
                audio_path, "-y", "-loglevel", "quiet"
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
            if result.returncode != 0:
                raise RuntimeError(f"ffmpeg error: {result.stderr}")
            return audio_path
        except FileNotFoundError:
            logger.warning("ffmpeg not found, attempting direct transcription")
            return video_path


transcription_service = TranscriptionService()
