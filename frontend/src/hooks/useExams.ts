import { useState, useEffect } from 'react';
import {
  ExamWithDetails,
  ExamSummary,
  ExamFilters,
  ExamStats,
} from '../types/exam';
import ExamService from '../services/exam.service';

export const useExam = (examId: string | null) => {
  const [exam, setExam] = useState<ExamWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!examId) {
      setExam(null);
      return;
    }

    const loadExam = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const examData = await ExamService.getExamById(examId);
        setExam(examData);
      } catch (err) {
        console.error('Error loading exam:', err);
        setError('Error al cargar el examen');
      } finally {
        setIsLoading(false);
      }
    };

    loadExam();
  }, [examId]);

  const refreshExam = async () => {
    if (!examId) return;

    try {
      setError(null);
      const examData = await ExamService.getExamById(examId);
      setExam(examData);
    } catch (err) {
      console.error('Error refreshing exam:', err);
      setError('Error al actualizar el examen');
    }
  };

  return {
    exam,
    isLoading,
    error,
    refreshExam,
    setExam,
  };
};

export const useExams = (filters?: ExamFilters) => {
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadExams();
  }, [filters]);

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const examSummaries = await ExamService.getExamSummaries(filters);
      setExams(examSummaries);
    } catch (err) {
      console.error('Error loading exams:', err);
      setError('Error al cargar los exámenes');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshExams = () => {
    loadExams();
  };

  return {
    exams,
    isLoading,
    error,
    refreshExams,
  };
};

export const useExamStats = (areaId?: string) => {
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, [areaId]);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const statsData = await ExamService.getExamStats(areaId);
      setStats(statsData);
    } catch (err) {
      console.error('Error loading exam stats:', err);
      setError('Error al cargar las estadísticas');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshStats = () => {
    loadStats();
  };

  return {
    stats,
    isLoading,
    error,
    refreshStats,
  };
};
