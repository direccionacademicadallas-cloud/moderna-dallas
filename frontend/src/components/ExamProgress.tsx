import React from 'react';
import { ExamProgress as ExamProgressType } from '../types/exam';

interface ExamProgressProps {
  progress: ExamProgressType;
  showDetails?: boolean;
  className?: string;
}

const ExamProgress: React.FC<ExamProgressProps> = ({
  progress,
  showDetails = true,
  className = '',
}) => {
  const completionPercentage =
    progress.totalQuestions > 0
      ? (progress.answeredQuestions / progress.totalQuestions) * 100
      : 0;

  const scorePercentage =
    progress.maxScore > 0 ? (progress.totalScore / progress.maxScore) * 100 : 0;

  return (
    <div className={`bg-gray-50 rounded-lg p-4 ${className}`}>
      {showDetails && (
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-700">
            Progreso del Examen
          </h4>
          <span className="text-sm text-gray-600">
            {progress.answeredQuestions}/{progress.totalQuestions} preguntas
          </span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="space-y-3">
        {/* Questions Progress */}
        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">Preguntas Respondidas</span>
            <span className="font-medium text-gray-900">
              {completionPercentage.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-brand-800 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Score Progress */}
        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">
              Puntuación: {progress.totalScore.toFixed(1)}/{progress.maxScore}
            </span>
            <span className="font-medium text-gray-900">
              {scorePercentage.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                scorePercentage >= 70
                  ? 'bg-green-600'
                  : scorePercentage >= 50
                    ? 'bg-yellow-600'
                    : 'bg-red-600'
              }`}
              style={{ width: `${scorePercentage}%` }}
            />
          </div>
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Preguntas:</span>
              <span className="ml-1 font-medium text-gray-900">
                {progress.totalQuestions}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Respondidas:</span>
              <span className="ml-1 font-medium text-gray-900">
                {progress.answeredQuestions}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Puntuación:</span>
              <span className="ml-1 font-medium text-gray-900">
                {progress.totalScore.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Máximo:</span>
              <span className="ml-1 font-medium text-gray-900">
                {progress.maxScore}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamProgress;
