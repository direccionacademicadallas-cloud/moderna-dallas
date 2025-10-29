import React, { useState, useEffect } from 'react';
import { CreateExamDto, CreateExamQuestionDto } from '../types/exam';
import { BeautyArea } from '../types/area';
import ExamService from '../services/exam.service';
import AreaService from '../services/area.service';

interface CreateExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExamCreated: (examId: string) => void;
}

interface QuestionForm {
  questionText: string;
  questionType: 'theoretical' | 'practical';
  maxPoints: number;
}

const CreateExamModal: React.FC<CreateExamModalProps> = ({
  isOpen,
  onClose,
  onExamCreated,
}) => {
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    areaId: '',
  });
  const [questions, setQuestions] = useState<QuestionForm[]>([
    { questionText: '', questionType: 'theoretical' as const, maxPoints: 10 },
  ]);
  const [areas, setAreas] = useState<BeautyArea[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load areas when modal opens
  useEffect(() => {
    if (isOpen) {
      loadAreas();
    }
  }, [isOpen]);

  const loadAreas = async () => {
    try {
      const response = await AreaService.getAreas({ isActive: true });
      setAreas(response.areas);
    } catch (err) {
      console.error('Error loading areas:', err);
      setError('Error al cargar las áreas de belleza');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleQuestionChange = (
    index: number,
    field: keyof QuestionForm,
    value: string | number
  ) => {
    setQuestions(prev =>
      prev.map((question, i) =>
        i === index ? { ...question, [field]: value } : question
      )
    );
  };

  const addQuestion = () => {
    setQuestions(prev => [
      ...prev,
      { questionText: '', questionType: 'theoretical', maxPoints: 10 },
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.studentName.trim()) {
      setError('El nombre del estudiante es requerido');
      return;
    }
    if (!formData.studentId.trim()) {
      setError('El ID del estudiante es requerido');
      return;
    }
    if (!formData.areaId) {
      setError('Debe seleccionar un área de belleza');
      return;
    }

    const invalidQuestions = questions.some(
      q => !q.questionText.trim() || q.maxPoints <= 0
    );
    if (invalidQuestions) {
      setError('Todas las preguntas deben tener texto y puntuación válida');
      return;
    }

    try {
      setIsLoading(true);

      const examData: CreateExamDto = {
        studentName: formData.studentName.trim(),
        studentId: formData.studentId.trim(),
        areaId: formData.areaId,
        questions: questions.map(
          (question, index): CreateExamQuestionDto => ({
            questionText: question.questionText.trim(),
            questionType: question.questionType,
            maxPoints: question.maxPoints,
            questionOrder: index + 1,
          })
        ),
      };

      const createdExam = await ExamService.createExam(examData);
      onExamCreated(createdExam.id);
      handleClose();
    } catch (err) {
      console.error('Error creating exam:', err);
      setError('Error al crear el examen. Por favor, intente de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ studentName: '', studentId: '', areaId: '' });
    setQuestions([
      { questionText: '', questionType: 'theoretical', maxPoints: 10 },
    ]);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Crear Nuevo Examen
            </h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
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

          <form onSubmit={handleSubmit} className="mt-6">
            {/* Student Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del Estudiante *
                </label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={e =>
                    handleInputChange('studentName', e.target.value)
                  }
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                  placeholder="Ingrese el nombre completo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID del Estudiante *
                </label>
                <input
                  type="text"
                  value={formData.studentId}
                  onChange={e => handleInputChange('studentId', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                  placeholder="Ej: EST001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Área de Belleza *
                </label>
                <select
                  value={formData.areaId}
                  onChange={e => handleInputChange('areaId', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                >
                  <option value="">Seleccionar área</option>
                  {areas.map(area => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Questions Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-medium text-gray-900">
                  Preguntas del Examen
                </h4>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="px-3 py-1 bg-brand-800 text-white text-sm rounded-md hover:bg-brand-900"
                >
                  + Agregar Pregunta
                </button>
              </div>

              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700">
                        Pregunta {index + 1}
                      </span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(index)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Texto de la Pregunta
                        </label>
                        <textarea
                          value={question.questionText}
                          onChange={e =>
                            handleQuestionChange(
                              index,
                              'questionText',
                              e.target.value
                            )
                          }
                          rows={3}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                          placeholder="Escriba la pregunta aquí..."
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tipo
                        </label>
                        <select
                          value={question.questionType}
                          onChange={e =>
                            handleQuestionChange(
                              index,
                              'questionType',
                              e.target.value as 'theoretical' | 'practical'
                            )
                          }
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                        >
                          <option value="theoretical">Teórica</option>
                          <option value="practical">Práctica</option>
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Puntos Máximos
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={question.maxPoints}
                          onChange={e =>
                            handleQuestionChange(
                              index,
                              'maxPoints',
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-800 focus:border-brand-800"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-brand-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-brand-800 text-white text-sm font-medium rounded-md hover:bg-brand-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creando...' : 'Crear Examen'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateExamModal;
