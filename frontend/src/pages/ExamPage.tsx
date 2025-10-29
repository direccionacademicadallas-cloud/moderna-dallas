import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ExamWithDetails } from '../types/exam';
import ExamService from '../services/exam.service';
import ExamForm from '../components/ExamForm';
import ExamList from '../components/ExamList';
import CreateExamModal from '../components/CreateExamModal';
import Breadcrumb from '../components/Breadcrumb';
import { useAuth } from '../hooks/useAuth';

const ExamPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [selectedExam, setSelectedExam] = useState<ExamWithDetails | null>(
    null
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get exam ID from URL params
  const examId = searchParams.get('id');

  // Load exam when ID changes
  useEffect(() => {
    if (examId) {
      loadExam(examId);
    } else {
      setSelectedExam(null);
    }
  }, [examId]);

  const loadExam = async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const exam = await ExamService.getExamById(id);
      setSelectedExam(exam);
    } catch (err) {
      console.error('Error loading exam:', err);
      setError('Error al cargar el examen');
      // Clear invalid exam ID from URL
      setSearchParams({});
    } finally {
      setIsLoading(false);
    }
  };

  const handleExamSelect = (id: string) => {
    setSearchParams({ id });
  };

  const handleBackToList = () => {
    setSearchParams({});
  };

  const handleExamCreated = (id: string) => {
    setSearchParams({ id });
  };

  const handleExamUpdate = (updatedExam: ExamWithDetails) => {
    setSelectedExam(updatedExam);
  };

  const handleExamFinalized = (finalizedExam: ExamWithDetails) => {
    setSelectedExam(finalizedExam);
  };

  // Check permissions
  const canCreateExams = user?.accessLevel === 1 || user?.accessLevel === 3;

  // Breadcrumb items
  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Exámenes', href: '/exams' },
    ...(selectedExam
      ? [{ label: `${selectedExam.studentName} - ${selectedExam.area.name}` }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {selectedExam ? 'Detalles del Examen' : 'Gestión de Exámenes'}
          </h1>
          <p className="text-gray-600 mt-1">
            {selectedExam
              ? `Examen de ${selectedExam.studentName} en ${selectedExam.area.name}`
              : 'Administre los exámenes de los estudiantes'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {selectedExam && (
            <button
              onClick={handleBackToList}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-brand-50"
            >
              ← Volver a la Lista
            </button>
          )}

          {canCreateExams && !selectedExam && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 bg-brand-800 text-white text-sm font-medium rounded-md hover:bg-brand-900"
            >
              + Crear Examen
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <svg
              className="h-5 w-5 text-red-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="ml-2 text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-800"></div>
          <span className="ml-2 text-gray-600">Cargando...</span>
        </div>
      )}

      {/* Content */}
      {!isLoading && (
        <>
          {selectedExam ? (
            <ExamForm
              exam={selectedExam}
              onExamUpdate={handleExamUpdate}
              onExamFinalized={handleExamFinalized}
            />
          ) : (
            <ExamList onExamSelect={handleExamSelect} showFilters={true} />
          )}
        </>
      )}

      {/* Create Exam Modal */}
      <CreateExamModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onExamCreated={handleExamCreated}
      />
    </div>
  );
};

export default ExamPage;
