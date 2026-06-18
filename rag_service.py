import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Optional
from loguru import logger


class RAGService:
    def __init__(self):
        self.model = SentenceTransformer("all-MiniLM-L6-v2")

        self.index = None
        self.text_chunks = []
        self.metadata = []

    # ------------------------
    # EMBEDDING
    # ------------------------
    def _embed(self, texts: List[str]) -> np.ndarray:
        return np.array(self.model.encode(texts)).astype("float32")

    # ------------------------
    # INDEXING
    # ------------------------
    def index_transcript(self, user_id: int, upload_id: int, transcript: str, title: str):
        logger.info(f"Indexing transcript for user={user_id}, upload={upload_id}")

        chunks = self._split_text(transcript)
        embeddings = self._embed(chunks)

        dim = embeddings.shape[1]

        if self.index is None:
            self.index = faiss.IndexFlatL2(dim)

        self.index.add(embeddings)

        for c in chunks:
            self.text_chunks.append(c)
            self.metadata.append({
                "user_id": user_id,
                "upload_id": upload_id,
                "title": title
            })

        logger.info("Indexing completed successfully")

    # ------------------------
    # RETRIEVE
    # ------------------------
    def retrieve(self, query: str, k: int = 5) -> List[str]:
        if self.index is None or len(self.text_chunks) == 0:
            return []

        query_vec = self._embed([query])
        distances, indices = self.index.search(query_vec, k)

        results = []
        for idx in indices[0]:
            if 0 <= idx < len(self.text_chunks):
                results.append(self.text_chunks[idx])

        return results

    # ------------------------
    # ANSWER QUESTION (FIXED)
    # ------------------------
    def answer_question(
        self,
        user_id: int,
        upload_id: int,
        question: str,
        chat_history=None
    ):
        chat_history = chat_history or []

        context_chunks = self.retrieve(question, k=5)
        context = "\n".join(context_chunks)

        answer = self._simple_answer(question, context)

        return {
            "answer": answer,
            "context": context_chunks
        }

    # ------------------------
    # SIMPLE LOCAL ANSWER (FREE)
    # ------------------------
    def _simple_answer(self, question: str, context: str):
        return f"""
Answer based on transcript:

Question: {question}

Context:
{context[:1500]}
"""

    # ------------------------
    # TEXT SPLITTING
    # ------------------------
    def _split_text(self, text: str, chunk_size: int = 500):
        words = text.split()
        chunks = []

        for i in range(0, len(words), chunk_size):
            chunks.append(" ".join(words[i:i + chunk_size]))

        return chunks


rag_service = RAGService()