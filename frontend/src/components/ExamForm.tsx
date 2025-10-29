import React, { useState, useEffect, useCallback } from 'react';
import {
  ExamWithDetails,
  UpdateExamScoreDto,
  FinalizeExamDto,
  ExamProgress as ExamProgressType,
} from '../types/exam';
import { BeautyArea } from '../types/area';
import ExamService from '../services/exam.service';
import ExamProgress from './ExamProgress';
import ExamStatusBadge from './ExamStatusBadge';
import { useAuth } from '../hooks/useAuth';

interface ExamFormProps {
  exam: ExamWithDetails;
  onExamUpdate?: (exam: ExamWithDetails) => void;
  onExamFinalized?: (exam: ExamWithDetails) => void;
  readOnly?: boolean;
}

interface QuestionScore {
  questionId: string;
  assignedPoints: number;
}

const ExamForm: React.FC<ExamFormProps> = ({
  exam,
  onExamUpdate,
  onExamFinalized,
  readOnly = false,
}) => {
  const { user } = useAuth();
  const [scores, setScores] = useState<Record<string, number>>({});
  const [observations, setObservations] = useState(exam.observations || '');
  const [progress, setProgress] = useState<ExamProgressType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveTimeout, setSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  // Initialize scores from exam questions
  useEffect(() => {
    const initialScores: Record<string, number> = {};
    exam.questions.forEach(question => {
      initialScores[question.id] = question.assignedPoints || 0;
    });
    setScores(initialScores);
  }, [exam.questions]);

  // Calculate progress
  const calculateProgress = useCallback(() => {
    const totalQuestions = exam.questions.length;
    const answeredQuestions = Object.values(scores).filter(
      score => score > 0
    ).length;
    const totalScore = Object.values(scores).reduce(
      (sum, score) => sum + score,
      0
    );
    const maxScore = exam.questions.reduce(
      (sum, question) => sum + question.maxPoints,
      0
    );
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    return {
      totalQuestions,
      answeredQuestions,
      totalScore,
      maxScore,
      percentage,
    };
  }, [exam.questions, scores]);

  // Update progress when scores change
  useEffect(() => {
    setProgress(calculateProgress());
  }, [calculateProgress]);

  // Auto-save functionality
  const autoSave = useCallback(
    async (questionId: string, points: number) => {
      if (readOnly || exam.status === 'finalized') return;

      try {
        setIsSaving(true);
        await ExamService.updateExamScore(exam.id, {
          questionId,
          assignedPoints: points,
        });
        setError(null);
      } catch (err) {
        console.error('Auto-save error:', err);
        setError(
          'Error al guardar automáticamente. Los cambios se guardarán cuando se restablezca la conexión.'
        );
      } finally {
        setIsSaving(false);
      }
    },
    [exam.id, exam.status, readOnly]
  );

  // Handle score change with debounced auto-save
  const handleScoreChange = (questionId: string, value: string) => {
    const numericValue = parseFloat(value) || 0;
    const question = exam.questions.find(q => q.id === questionId);

    if (!question) return;

    // Validate score doesn't exceed max points
    const finalValue = Math.min(Math.max(0, numericValue), question.maxPoints);

    setScores(prev => ({
      ...prev,
      [questionId]: finalValue,
    }));

    // Clear existing timeout
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }

    // Set new timeout for auto-save
    const newTimeout = setTimeout(() => {
      autoSave(questionId, finalValue);
    }, 1000); // 1 second delay

    setSaveTimeout(newTimeout);
  };

  // Handle finalize exam
  const handleFinalizeExam = async () => {
    if (
      !window.confirm(
        '¿Está seguro de que desea finalizar este examen? Esta acción no se puede deshacer.'
      )
    ) {
      return;
    }

    try {
      setIsLoading(true);
      const finalizeData: FinalizeExamDto = {
        observations: observations.trim() || undefined,
      };

      const updatedExam = await ExamService.finalizeExam(exam.id, finalizeData);
      onExamFinalized?.(updatedExam);
    } catch (err) {
      console.error('Finalize exam error:', err);
      setError('Error al finalizar el examen. Por favor, intente de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user can edit this exam
  const canEdit =
    !readOnly &&
    exam.status !== 'finalized' &&
    (user?.accessLevel === 3 || exam.createdBy === user?.id);

  // Check if user can finalize this exam
  const canFinalize = canEdit && exam.status === 'completed';

  return (
    <div className="bg-white shadow-sm rounded-lg border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Examen - {exam.studentName}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              ID Estudiante: {exam.studentId} | Área: {exam.area.name}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {isSaving && (
              <span className="text-sm text-brand-800 flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-brand-800"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Guardando...
              </span>
            )}
            <ExamStatusBadge status={exam.status} />
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {progress && (
        <div className="px-6 py-4 border-b border-gray-200">
          <ExamProgress progress={progress} />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="px-6 py-3 bg-red-50 border-b border-red-200">
          <div className="flex items-center">
            <svg
              className="h-5 w-5 text-red-400 mr-2"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="px-6 py-4">
        <div className="space-y-6">
          {exam.questions
            .sort((a, b) => a.questionOrder - b.questionOrder)
            .map((question, index) => (
              <div
                key={question.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-medium text-gray-500">
                        Pregunta {index + 1}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          question.questionType === 'theoretical'
                            ? 'bg-brand-100 text-brand-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {question.questionType === 'theoretical'
                          ? 'Teórica'
                          : 'Práctica'}
                      </span>
                    </div>
                    <p className="text-gray-900 mb-3">
                      {question.questionText}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Puntuación
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0"
                        max={question.maxPoints}
                        step="0.1"
                        value={scores[question.id] || ''}
                        onChange={e =>
                          handleScoreChange(question.id, e.target.value)
                        }
                        disabled={!canEdit}
                        className="block w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        placeholder="0"
                      />
                      <span className="text-sm text-gray-500">
                        / {question.maxPoints} pts
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm text-gray-500 mb-1">Porcentaje</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {question.maxPoints > 0
                        ? (
                            ((scores[question.id] || 0) / question.maxPoints) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Observations */}
      <div className="px-6 py-4 border-t border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Observaciones
        </label>
        <textarea
          value={observations}
          onChange={e => setObservations(e.target.value)}
          disabled={!canEdit}
          rows={4}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800 disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Ingrese observaciones adicionales sobre el examen..."
        />
      </div>

      {/* Actions */}
      {canFinalize && (
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Una vez finalizado, el examen no podrá ser modificado.
            </p>
            <button
              onClick={handleFinalizeExam}
              disabled={isLoading}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Finalizando...' : 'Finalizar Examen'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamForm;
