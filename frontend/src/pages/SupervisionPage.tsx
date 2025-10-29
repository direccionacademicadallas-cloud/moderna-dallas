import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExamWithDetails, ExamSummary, ExamFilters } from '../types/exam';
import { BeautyArea } from '../types/area';
import ExamService from '../services/exam.service';
import AreaService from '../services/area.service';
import Breadcrumb from '../components/Breadcrumb';
import SupervisionFilters from '../components/SupervisionFilters';
import SupervisionStats from '../components/SupervisionStats';
import SupervisionExamList from '../components/SupervisionExamList';
import ExamDetailModal from '../components/ExamDetailModal';
import { useAuth } from '../hooks/useAuth';

const SupervisionPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [assignedAreas, setAssignedAreas] = useState<BeautyArea[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamWithDetails | null>(
    null
  );
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [filters, setFilters] = useState<ExamFilters>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get selected area from URL params
  const selectedAreaId = searchParams.get('area');

  useEffect(() => {
    loadAssignedAreas();
  }, []);

  useEffect(() => {
    if (assignedAreas.length > 0) {
      loadExams();
    }
  }, [assignedAreas, filters, selectedAreaId]);

  const loadAssignedAreas = async () => {
    try {
      setError(null);

      // For level 2 users, get their assigned areas from user data
      // For level 3 users, get all areas
      if (user?.accessLevel === 2) {
        // For now, we'll use the assignedAreas from the user object
        // In a real implementation, this would come from the backend
        if (user.assignedAreas && user.assignedAreas.length > 0) {
          // Get area details for assigned area IDs
          const areasResponse = await AreaService.getAreas({ isActive: true });
          const userAssignedAreas = areasResponse.areas.filter(area =>
            user.assignedAreas?.includes(area.id)
          );
          setAssignedAreas(userAssignedAreas);
        } else {
          setAssignedAreas([]);
        }
      } else if (user?.accessLevel === 3) {
        // Level 3 can see all areas
        const areasResponse = await AreaService.getAreas({ isActive: true });
        setAssignedAreas(areasResponse.areas);
      }
    } catch (err) {
      console.error('Error loading assigned areas:', err);
      setError('Error al cargar las áreas asignadas');
    }
  };

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build filters for assigned areas
      const examFilters: ExamFilters = {
        ...filters,
        // If a specific area is selected, filter by it
        areaId: selectedAreaId || undefined,
      };

      const examsResponse = await ExamService.getExamSummaries(examFilters);

      // If user is level 2 and no specific area is selected, filter by assigned areas
      if (
        !selectedAreaId &&
        user?.accessLevel === 2 &&
        assignedAreas.length > 0
      ) {
        const assignedAreaIds = assignedAreas.map(area => area.id);
        const filteredExams = examsResponse.filter(exam =>
          assignedAreaIds.includes(exam.areaId)
        );
        setExams(filteredExams);
      } else {
        setExams(examsResponse);
      }
    } catch (err) {
      console.error('Error loading exams:', err);
      setError('Error al cargar los exámenes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAreaSelect = (areaId: string | null) => {
    if (areaId) {
      setSearchParams({ area: areaId });
    } else {
      setSearchParams({});
    }
  };

  const handleExamSelect = async (examId: string) => {
    try {
      const exam = await ExamService.getExamById(examId);
      setSelectedExam(exam);
      setIsExamModalOpen(true);
    } catch (err) {
      console.error('Error loading exam details:', err);
      setError('Error al cargar los detalles del examen');
    }
  };

  const handleFiltersChange = (newFilters: ExamFilters) => {
    setFilters(newFilters);
  };

  const selectedArea = selectedAreaId
    ? assignedAreas.find(area => area.id === selectedAreaId)
    : null;

  // Breadcrumb items
  const breadcrumbItems = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Supervisión', href: '/supervision' },
    ...(selectedArea ? [{ label: selectedArea.name }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Supervisión de Exámenes
          </h1>
          <p className="text-gray-600 mt-1">
            {selectedArea
              ? `Supervisando exámenes del área: ${selectedArea.name}`
              : 'Supervise los exámenes de sus áreas asignadas'}
          </p>
        </div>

        {selectedArea && (
          <button
            onClick={() => handleAreaSelect(null)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-brand-50"
          >
            ← Ver Todas las Áreas
          </button>
        )}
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

      {/* Area Selection (when no specific area is selected) */}
      {!selectedArea && assignedAreas.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignedAreas.map(area => (
            <div
              key={area.id}
              onClick={() => handleAreaSelect(area.id)}
              className="bg-white p-6 rounded-lg border border-gray-200 hover:border-brand-300 hover:shadow-md cursor-pointer transition-all"
            >
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {area.name}
              </h3>
              {area.description && (
                <p className="text-sm text-gray-600 mb-4">{area.description}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-brand-800 font-medium">
                  Ver Exámenes →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statistics and Content (when area is selected) */}
      {selectedArea && (
        <>
          {/* Statistics */}
          <SupervisionStats areaId={selectedArea.id} />

          {/* Filters */}
          <SupervisionFilters
            onFiltersChange={handleFiltersChange}
            assignedAreas={assignedAreas}
            selectedAreaId={selectedAreaId}
          />

          {/* Exams List */}
          <SupervisionExamList
            exams={exams}
            isLoading={isLoading}
            onExamSelect={handleExamSelect}
          />
        </>
      )}

      {/* No assigned areas message */}
      {assignedAreas.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No hay áreas asignadas
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Contacte al administrador para que le asigne áreas de supervisión.
          </p>
        </div>
      )}

      {/* Exam Detail Modal */}
      <ExamDetailModal
        exam={selectedExam}
        isOpen={isExamModalOpen}
        onClose={() => {
          setIsExamModalOpen(false);
          setSelectedExam(null);
        }}
      />
    </div>
  );
};

export default SupervisionPage;
