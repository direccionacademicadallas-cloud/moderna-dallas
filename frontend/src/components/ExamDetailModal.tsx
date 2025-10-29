import React from 'react';
import { ExamWithDetails } from '../types/exam';
import ExamStatusBadge from './ExamStatusBadge';
import {
  X,
  User,
  MapPin,
  Calendar,
  Award,
  FileText,
  CheckCircle,
} from 'lucide-react';

interface ExamDetailModalProps {
  exam: ExamWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

const ExamDetailModal: React.FC<ExamDetailModalProps> = ({
  exam,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !exam) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 80) return 'text-brand-800 bg-brand-50 border-brand-200';
    if (percentage >= 70)
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const percentage =
    exam.maxScore > 0 ? (exam.totalScore / exam.maxScore) * 100 : 0;
  const scoreColorClass = getScoreColor(percentage);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-brand-800" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Detalles del Examen
                  </h3>
                  <p className="text-sm text-gray-500">
                    {exam.studentName} - {exam.area.name}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-800"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white px-6 py-4 max-h-96 overflow-y-auto">
            {/* Student and Exam Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Student Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  Información del Estudiante
                </h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-gray-500">Nombre:</span>
                    <p className="text-sm font-medium text-gray-900">
                      {exam.studentName}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">
                      ID del Estudiante:
                    </span>
                    <p className="text-sm font-medium text-gray-900">
                      {exam.studentId}
                    </p>
                  </div>
                </div>
              </div>

              {/* Exam Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  Información del Examen
                </h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-gray-500">Área:</span>
                    <p className="text-sm font-medium text-gray-900">
                      {exam.area.name}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Estado:</span>
                    <div className="mt-1">
                      <ExamStatusBadge status={exam.status} />
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Evaluador:</span>
                    <p className="text-sm font-medium text-gray-900">
                      {exam.creator.name}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Score Summary */}
            <div className={`rounded-lg border p-4 mb-6 ${scoreColorClass}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  <h4 className="text-sm font-medium">Puntuación Total</h4>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">
                    {exam.totalScore.toFixed(1)} / {exam.maxScore}
                  </div>
                  <div className="text-sm">{percentage.toFixed(1)}%</div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Cronología del Examen
              </h4>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full"></div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-900">Examen creado</p>
                    <p className="text-xs text-gray-500">
                      {formatDate(exam.createdAt)}
                    </p>
                  </div>
                </div>

                {exam.completedAt && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-400 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-900">Examen completado</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(exam.completedAt)}
                      </p>
                    </div>
                  </div>
                )}

                {exam.finalizedAt && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-2 h-2 bg-purple-400 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-900">Examen finalizado</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(exam.finalizedAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Questions */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Preguntas del Examen ({exam.questions.length})
              </h4>
              <div className="space-y-3">
                {exam.questions
                  .sort((a, b) => a.questionOrder - b.questionOrder)
                  .map((question, index) => (
                    <div
                      key={question.id}
                      className="bg-gray-50 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center mb-1">
                            <span className="text-xs font-medium text-gray-500 mr-2">
                              Pregunta {index + 1}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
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
                          <p className="text-sm text-gray-900 mb-2">
                            {question.questionText}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {question.assignedPoints?.toFixed(1) || '0'} /{' '}
                            {question.maxPoints}
                          </div>
                          {question.assignedPoints !== undefined && (
                            <div className="flex items-center mt-1">
                              <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                              <span className="text-xs text-green-600">
                                Calificada
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Observations */}
            {exam.observations && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Observaciones
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700">{exam.observations}</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-3 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-brand-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-800"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamDetailModal;
