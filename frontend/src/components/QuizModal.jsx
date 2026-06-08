import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Check, AlertCircle } from 'lucide-react';

export default function QuizModal({ quiz, onClose, onSubmit }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!quiz || !quiz.questions || quiz.questions.length === 0) return null;

  const questions = quiz.questions;
  const current = questions[currentIdx];
  const totalQuestions = questions.length;
  const progress = ((currentIdx + 1) / totalQuestions) * 100;

  const handleSelect = (questionId, answer) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const result = await onSubmit?.(answers);
      setResults(result);
      setSubmitted(true);
    } catch (err) {
      console.error('Quiz submission failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          animation: 'scaleIn 0.3s ease',
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2
              style={{
                fontSize: 'var(--font-lg)',
                fontWeight: 700,
                background: 'var(--gradient-blue)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {submitted ? 'Quiz Results' : `Question ${currentIdx + 1} of ${totalQuestions}`}
            </h2>
            {!submitted && (
              <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                {quiz.topicTitle || 'Assessment'}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress bar */}
        <div style={{ height: '3px', background: 'var(--surface)' }}>
          <div
            style={{
              height: '100%',
              width: `${submitted ? 100 : progress}%`,
              background: submitted ? 'var(--gradient-emerald)' : 'var(--gradient-blue)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
          {submitted && results ? (
            /* Results View */
            <div>
              <div
                style={{
                  textAlign: 'center',
                  padding: '24px 0 32px',
                }}
              >
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: (results.score || 0) >= 70
                      ? 'rgba(16,185,129,0.15)'
                      : 'rgba(244,63,94,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    border: `2px solid ${(results.score || 0) >= 70 ? 'var(--emerald)' : 'var(--rose)'}`,
                  }}
                >
                  <span style={{ fontSize: '28px', fontWeight: 800, color: (results.score || 0) >= 70 ? 'var(--emerald)' : 'var(--rose)' }}>
                    {results.score || 0}%
                  </span>
                </div>
                <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: '4px' }}>
                  {(results.score || 0) >= 90
                    ? 'Excellent!'
                    : (results.score || 0) >= 70
                    ? 'Well Done!'
                    : (results.score || 0) >= 50
                    ? 'Keep Practicing'
                    : 'Needs Improvement'}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)' }}>
                  You got {results.correct || 0} out of {totalQuestions} correct
                </p>
              </div>

              {/* Dimension scores */}
              {results.dimensions && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px', marginTop: '16px' }}>
                  {Object.entries(results.dimensions).map(([dim, score]) => (
                    <div
                      key={dim}
                      style={{
                        padding: '12px',
                        background: 'var(--surface)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-tertiary)', textTransform: 'capitalize', marginBottom: '4px' }}>
                        {dim}
                      </div>
                      <div style={{ fontSize: 'var(--font-lg)', fontWeight: 700, color: 'var(--blue-light)' }}>
                        {score}%
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Question View */
            <div>
              <h3
                style={{
                  fontSize: 'var(--font-base)',
                  fontWeight: 600,
                  lineHeight: 1.6,
                  marginBottom: '20px',
                  color: 'var(--text-primary)',
                }}
              >
                {current.question || current.text}
              </h3>

              {/* Code block if present */}
              {current.code && (
                <pre
                  style={{
                    marginBottom: '20px',
                    fontSize: '13px',
                  }}
                >
                  <code>{current.code}</code>
                </pre>
              )}

              {/* MCQ Options */}
              {(current.type === 'mcq' || current.options) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {(current.options || []).map((option, optIdx) => {
                    const qId = current.id || currentIdx;
                    const isSelected = answers[qId] === option || answers[qId] === optIdx;
                    const optionText = typeof option === 'string' ? option : option.text || option.label || `Option ${optIdx + 1}`;

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelect(qId, typeof option === 'string' ? option : optIdx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '14px 16px',
                          borderRadius: 'var(--radius-md)',
                          background: isSelected ? 'rgba(59,130,246,0.1)' : 'var(--surface)',
                          border: `1px solid ${isSelected ? 'var(--blue)' : 'var(--border)'}`,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.2s',
                          color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                          fontWeight: isSelected ? 600 : 400,
                          fontSize: 'var(--font-md)',
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            border: `2px solid ${isSelected ? 'var(--blue)' : 'var(--border)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            background: isSelected ? 'var(--blue)' : 'transparent',
                            transition: 'all 0.2s',
                          }}
                        >
                          {isSelected && <Check size={12} color="white" />}
                        </div>
                        <span>{optionText}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Open-ended input */}
              {current.type === 'open' && (
                <textarea
                  placeholder="Type your answer..."
                  value={answers[current.id || currentIdx] || ''}
                  onChange={(e) => handleSelect(current.id || currentIdx, e.target.value)}
                  rows={4}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {submitted ? (
            <button className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          ) : (
            <>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
                disabled={currentIdx === 0}
                style={{ opacity: currentIdx === 0 ? 0.4 : 1 }}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-tertiary)' }}>
                {answeredCount}/{totalQuestions} answered
              </span>

              {currentIdx < totalQuestions - 1 ? (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setCurrentIdx(currentIdx + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  className="btn btn-success btn-sm"
                  onClick={handleSubmit}
                  disabled={!allAnswered || loading}
                  style={{ opacity: !allAnswered ? 0.5 : 1 }}
                >
                  {loading ? (
                    <span className="animate-spin" style={{ display: 'inline-block' }}>⟳</span>
                  ) : (
                    <>Submit <Check size={16} /></>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
