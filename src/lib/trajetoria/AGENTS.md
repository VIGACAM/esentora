# Trajectory persistence
- Simple resume editors store versioned structured metadata in existing `resumes.data` and readable text in `resumes.content`, preserving legacy source separately. Why: AI and administrative consumers must continue receiving readable résumé text.
- Resume studio presents the five templates through `FrostedFolderLookbook` and recruiter review/evidence lives in `src/lib/trajetoria/recruitment.ts` (deterministic, literal matching, no hiring probability). Why: guidance must stay explainable and never fabricate qualifications.
