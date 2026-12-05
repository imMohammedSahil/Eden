import os
import json
import logging
from typing import List, Optional, Any
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

# ─── Data Models ──────────────────────────────────────────────────────────────

class ClaimModel(BaseModel):
    claim_text: str = Field(description="The factual assertion detected in the content.")
    detection_source: str = Field(description="Source of the claim: OCR, TRANSCRIPT, or VISUAL")
    classification_label: str = Field(description="Classification: VERIFIED_LIKELY_TRUE, PLAUSIBLE, UNVERIFIED, OPINION_OR_SATIRE, MISLEADING_CONTEXT, LIKELY_FALSE, HIGH_RISK")
    confidence_score: float = Field(description="Confidence score between 0.0 and 1.0. Lower scores indicate uncertainty.")
    contextual_reasoning: str = Field(description="Summary of reasoning leading to this classification. Explain why this might be true, false, or uncertain without making absolute truth claims. Be cautious and explain uncertainty if evidence is insufficient.")
    transcript_reference: str = Field(default="", description="The specific snippet or timestamp from the audio transcript that supports this claim.")
    ocr_reference: str = Field(default="", description="The specific snippet or block from the on-screen OCR text that supports this claim.")
    search_query: str = Field(description="An optimized search query (keywords only) to search Google/DuckDuckGo to verify this claim. E.g. 'left side sleeping nightmare frequency' or 'donald trump google investment news'. Max 6 words.")

class EditorialCopyModel(BaseModel):
    risk_description: str = Field(description="1-2 concise editorial sentences introducing this post's Risk Score based on the specific claims and topic.")
    risk_what_it_means: str = Field(description="1-2 practical sentences for the 'WHAT IT MEANS' callout explaining what a reader should take away from this risk level in this specific post.")
    summary_description: str = Field(description="1-2 concise sentences introducing the Summary section, tailored to what this post is actually about.")
    summary_editorial_note: str = Field(description="1-2 concise sentences for the 'EDITORIAL NOTE' callout noting key caveats, missing context, or nuance in this post.")
    claims_description: str = Field(description="1-2 concise sentences introducing the extracted Claims for this post and what kind of assertions were checked.")
    claims_verification_standard: str = Field(description="1-2 concise sentences for 'VERIFICATION STANDARD' explaining how the assertions in this post were evaluated.")
    verdicts_description: str = Field(description="1-2 concise sentences introducing the Verdict Breakdown for this post (e.g. whether claims were mostly verified, mixed, or unverified).")
    verdicts_why_it_matters: str = Field(description="1-2 concise sentences for 'WHY DISTRIBUTION MATTERS' explaining what the mix of verdicts reveals about this post's framing.")
    ocr_description: str = Field(description="1-2 concise sentences introducing the On-Screen Text found in this post (headlines, captions, overlays) or noting if none appeared.")
    ocr_visual_context: str = Field(description="1-2 concise sentences for 'VISUAL CONTEXT' explaining how the on-screen text reinforces, frames, or contrasts with the spoken claims.")
    timeline_description: str = Field(description="1-2 concise sentences introducing the Check Timeline for this review.")
    timeline_editorial_note: str = Field(description="1-2 concise sentences for the timeline 'EDITORIAL NOTE' summarizing how this post moved from capture to final verdict.")

class ReportModel(BaseModel):
    claims: List[ClaimModel] = Field(description="List of factual claims extracted and analyzed from the content.")
    summary: str = Field(description="Overall summary of the analysis. IMPORTANT: If a claim is an absolute undeniable truth (e.g., the sun rises in the east), state it explicitly as an ABSOLUTE FACT. If not, state it is a subjective or unverified assertion.")
    overall_risk_score: float = Field(description="Overall risk score from 0.0 to 1.0")
    risk_explanation: str = Field(
        description=(
            "A 2-sentence rationale written for a general audience explaining why "
            "this media carries its overall level of misinformation risk. "
            "Sentence 1: state the dominant pattern observed across the claims "
            "(e.g. the proportion of unverified or false claims and their subject matter). "
            "Sentence 2: state the practical implication — what a careful reader or "
            "listener should watch out for when consuming this content. Do not mention a numeric score."
        )
    )
    editorial_copy: EditorialCopyModel = Field(
        description="Tailored, plain-language editorial statements for each section of the final dossier page, specific to this post's content and claims."
    )

class AnalysisProviderResult:
    """Standardized wrapper for provider outputs."""
    def __init__(self, success: bool, data: dict, provider_name: str, error: Optional[str] = None, is_recoverable: bool = True):
        self.success = success
        self.data = data
        self.provider_name = provider_name
        self.error = error
        self.is_recoverable = is_recoverable

# ─── Base Provider Interface ──────────────────────────────────────────────────

class BaseAnalysisProvider:
    def name(self) -> str:
        raise NotImplementedError

    def analyze(self, ocr_text: str, transcript_text: str, analysis_type: str = 'FULL') -> AnalysisProviderResult:
        raise NotImplementedError

# ─── Gemini Provider ──────────────────────────────────────────────────────────

class GeminiProvider(BaseAnalysisProvider):
    def __init__(self):
        try:
            from google import genai
            api_key = os.environ.get("GEMINI_API_KEY")
            if not api_key or api_key == "your-gemini-api-key-here":
                self.client = None
            else:
                self.client = genai.Client(api_key=api_key)
        except ImportError:
            self.client = None
        self.model_name = "gemini-2.5-flash"

# Playwright support initialization added.