import React, { useState, useEffect } from 'react';
import { getApplicantsForJob } from '../../api/applications';
import { X, User, Mail, Link as LinkIcon } from 'lucide-react';

const ApplicantsModal = ({ job, onClose }) => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState(null); // For inline resume preview modal

  useEffect(() => {
    if (!job) return;
    const fetchApplicants = async () => {
      try {
        setLoading(true);
        const data = await getApplicantsForJob(job.id);
        setApplicants(data);
      } catch (err) {
        setError(err.message);
        console.error("Failed to load applicants:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplicants();
  }, [job]);

  // Close resume preview modal callback
  const closeResumeModal = () => setSelectedResumeUrl(null);

  return (
    <>
      {/* Applicants Modal */}  
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-4">
        <div className="bg-surface-bright border border-line rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 relative text-on-surface">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-surface-variant text-on-surface-variant hover:text-on-surface transition-colors"
            aria-label="Close Applicants Modal"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-2xl font-serif font-normal text-on-surface mb-1">Applicants for {job.title}</h2>
          <p className="text-xs text-on-surface-variant font-sans mb-6">
            {applicants.length} candidate(s) have applied for this role.
          </p>

          {loading && <p className="text-xs text-on-surface-variant font-sans">Loading applicants...</p>}
          {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-sans">Error: {error}</p>}

          {!loading && !error && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {applicants.length > 0 ? (
                applicants.map((app) => (
                  <div
                    key={app.userId}
                    className="border border-line bg-surface rounded-2xl p-4 flex justify-between items-center hover:bg-surface-variant/50 transition-colors"
                  >
                    <div>
                      <p className="font-serif font-normal text-on-surface text-base flex items-center gap-2">
                        <User className="w-4 h-4 text-on-surface-variant" /> {app.userName}
                      </p>
                      <p className="text-xs text-on-surface-variant font-sans flex items-center gap-2 mt-1">
                        <Mail className="w-3.5 h-3.5 text-on-surface-variant" /> {app.userEmail}
                      </p>
                    </div>
                    {app.resumeUrl ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedResumeUrl(app.resumeUrl)}
                          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-stone-900 dark:bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-sm transition-all"
                        >
                          <LinkIcon className="w-3.5 h-3.5" /> View Resume
                        </button>
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-surface-bright border border-line text-on-surface rounded-full hover:bg-surface-variant transition-all"
                        >
                          Download
                        </a>
                      </div>
                    ) : (
                      <span className="text-xs text-on-surface-variant italic font-sans">No Resume</span>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-center text-on-surface-variant py-8 text-xs font-sans">No applications yet.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Resume Preview Modal (always above Applicants Modal) */}
      {selectedResumeUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/70 backdrop-blur-sm p-4">
          <div className="bg-surface-bright border border-line rounded-3xl shadow-2xl w-full max-w-3xl p-6 relative h-[80vh] flex flex-col text-on-surface">
            <button
              onClick={closeResumeModal}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-surface-variant text-on-surface-variant hover:text-on-surface transition-colors"
              aria-label="Close Resume Viewer"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="text-xl font-serif font-normal text-on-surface mb-4">Resume Preview</h4>
            <iframe
              src={selectedResumeUrl}
              title="Resume Preview"
              width="100%"
              height="100%"
              className="border border-line rounded-2xl flex-1 bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ApplicantsModal;
