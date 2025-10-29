/**
 * Frontend validation utilities
 * Provides client-side validation functions with clear error messages
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface ValidationRule<T = any> {
  validate: (value: T) => boolean;
  message: string;
}

/**
 * Generic validator function
 */
export function validate<T>(
  value: T,
  rules: ValidationRule<T>[]
): ValidationResult {
  const errors: string[] = [];

  for (const rule of rules) {
    if (!rule.validate(value)) {
      errors.push(rule.message);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Common validation rules
 */
export const ValidationRules = {
  // Required field validation
  required: <T>(
    message: string = 'Este campo es obligatorio'
  ): ValidationRule<T> => ({
    validate: (value: T) => {
      if (value === null || value === undefined) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    },
    message,
  }),

  // String length validation
  minLength: (min: number, message?: string): ValidationRule<string> => ({
    validate: (value: string) => !value || value.trim().length >= min,
    message: message || `Debe tener al menos ${min} caracteres`,
  }),

  maxLength: (max: number, message?: string): ValidationRule<string> => ({
    validate: (value: string) => !value || value.trim().length <= max,
    message: message || `No puede exceder ${max} caracteres`,
  }),

  // Email validation
  email: (
    message: string = 'Formato de email inválido'
  ): ValidationRule<string> => ({
    validate: (value: string) => {
      if (!value) return true; // Optional field
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value.trim());
    },
    message,
  }),

  // Number validation
  min: (min: number, message?: string): ValidationRule<number> => ({
    validate: (value: number) => value >= min,
    message: message || `Debe ser mayor o igual a ${min}`,
  }),

  max: (max: number, message?: string): ValidationRule<number> => ({
    validate: (value: number) => value <= max,
    message: message || `Debe ser menor o igual a ${max}`,
  }),

  positive: (
    message: string = 'Debe ser un número positivo'
  ): ValidationRule<number> => ({
    validate: (value: number) => value > 0,
    message,
  }),

  nonNegative: (
    message: string = 'No puede ser negativo'
  ): ValidationRule<number> => ({
    validate: (value: number) => value >= 0,
    message,
  }),

  // Access level validation
  accessLevel: (
    message: string = 'Nivel de acceso debe ser 1, 2 o 3'
  ): ValidationRule<number> => ({
    validate: (value: number) => [1, 2, 3].includes(value),
    message,
  }),

  // Array validation
  minArrayLength: (min: number, message?: string): ValidationRule<any[]> => ({
    validate: (value: any[]) => !value || value.length >= min,
    message: message || `Debe seleccionar al menos ${min} elemento(s)`,
  }),

  maxArrayLength: (max: number, message?: string): ValidationRule<any[]> => ({
    validate: (value: any[]) => !value || value.length <= max,
    message: message || `No puede seleccionar más de ${max} elemento(s)`,
  }),
};

/**
 * Specific validation functions for common use cases
 */

export function validateUserForm(data: {
  name: string;
  email: string;
  googleId?: string;
  accessLevel: number;
}) {
  const errors: Record<string, string[]> = {};

  // Validate name
  const nameValidation = validate(data.name, [
    ValidationRules.required('El nombre es obligatorio'),
    ValidationRules.minLength(2, 'El nombre debe tener al menos 2 caracteres'),
    ValidationRules.maxLength(100, 'El nombre no puede exceder 100 caracteres'),
  ]);
  if (!nameValidation.isValid) {
    errors.name = nameValidation.errors;
  }

  // Validate email
  const emailValidation = validate(data.email, [
    ValidationRules.required('El email es obligatorio'),
    ValidationRules.email(),
  ]);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.errors;
  }

  // Validate Google ID (opcional ahora)
  if (data.googleId !== undefined && data.googleId.trim().length > 0) {
    const googleIdValidation = validate(data.googleId, [
      ValidationRules.minLength(1, 'El Google ID no puede estar vacío'),
    ]);
    if (!googleIdValidation.isValid) {
      errors.googleId = googleIdValidation.errors;
    }
  }

  // Validate access level
  const accessLevelValidation = validate(data.accessLevel, [
    ValidationRules.required('El nivel de acceso es obligatorio'),
    ValidationRules.accessLevel(),
  ]);
  if (!accessLevelValidation.isValid) {
    errors.accessLevel = accessLevelValidation.errors;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAreaForm(data: { name: string; description?: string }) {
  const errors: Record<string, string[]> = {};

  // Validate name
  const nameValidation = validate(data.name, [
    ValidationRules.required('El nombre del área es obligatorio'),
    ValidationRules.minLength(2, 'El nombre debe tener al menos 2 caracteres'),
    ValidationRules.maxLength(100, 'El nombre no puede exceder 100 caracteres'),
  ]);
  if (!nameValidation.isValid) {
    errors.name = nameValidation.errors;
  }

  // Validate description (optional)
  if (data.description) {
    const descriptionValidation = validate(data.description, [
      ValidationRules.maxLength(
        500,
        'La descripción no puede exceder 500 caracteres'
      ),
    ]);
    if (!descriptionValidation.isValid) {
      errors.description = descriptionValidation.errors;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateExamForm(data: {
  studentName: string;
  studentId: string;
  areaId: string;
  questions: Array<{
    questionText: string;
    questionType: string;
    maxPoints: number;
    questionOrder: number;
  }>;
}) {
  const errors: Record<string, string[]> = {};

  // Validate student name
  const studentNameValidation = validate(data.studentName, [
    ValidationRules.required('El nombre del estudiante es obligatorio'),
    ValidationRules.minLength(2, 'El nombre debe tener al menos 2 caracteres'),
    ValidationRules.maxLength(100, 'El nombre no puede exceder 100 caracteres'),
  ]);
  if (!studentNameValidation.isValid) {
    errors.studentName = studentNameValidation.errors;
  }

  // Validate student ID
  const studentIdValidation = validate(data.studentId, [
    ValidationRules.required('El ID del estudiante es obligatorio'),
    ValidationRules.minLength(1, 'El ID del estudiante no puede estar vacío'),
    ValidationRules.maxLength(50, 'El ID no puede exceder 50 caracteres'),
  ]);
  if (!studentIdValidation.isValid) {
    errors.studentId = studentIdValidation.errors;
  }

  // Validate area ID
  const areaIdValidation = validate(data.areaId, [
    ValidationRules.required('Debe seleccionar un área'),
  ]);
  if (!areaIdValidation.isValid) {
    errors.areaId = areaIdValidation.errors;
  }

  // Validate questions
  const questionsValidation = validate(data.questions, [
    ValidationRules.required('Debe incluir al menos una pregunta'),
    ValidationRules.minArrayLength(1, 'Debe incluir al menos una pregunta'),
  ]);
  if (!questionsValidation.isValid) {
    errors.questions = questionsValidation.errors;
  } else {
    // Validate individual questions
    const questionErrors: string[] = [];
    const orders = new Set<number>();

    data.questions.forEach((question, index) => {
      const questionPrefix = `Pregunta ${index + 1}: `;

      // Validate question text
      if (!question.questionText || question.questionText.trim().length === 0) {
        questionErrors.push(
          `${questionPrefix}El texto de la pregunta es obligatorio`
        );
      } else if (question.questionText.trim().length > 500) {
        questionErrors.push(
          `${questionPrefix}El texto no puede exceder 500 caracteres`
        );
      }

      // Validate question type
      if (!['THEORETICAL', 'PRACTICAL'].includes(question.questionType)) {
        questionErrors.push(
          `${questionPrefix}El tipo debe ser THEORETICAL o PRACTICAL`
        );
      }

      // Validate max points
      if (question.maxPoints <= 0) {
        questionErrors.push(
          `${questionPrefix}Los puntos máximos deben ser mayor a 0`
        );
      } else if (question.maxPoints > 100) {
        questionErrors.push(
          `${questionPrefix}Los puntos máximos no pueden exceder 100`
        );
      }

      // Validate question order
      if (question.questionOrder < 1) {
        questionErrors.push(`${questionPrefix}El orden debe ser mayor a 0`);
      } else if (orders.has(question.questionOrder)) {
        questionErrors.push(
          `${questionPrefix}El orden ${question.questionOrder} está duplicado`
        );
      } else {
        orders.add(question.questionOrder);
      }
    });

    if (questionErrors.length > 0) {
      errors.questions = questionErrors;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateExamScore(assignedPoints: number, maxPoints: number) {
  const errors: string[] = [];

  if (assignedPoints < 0) {
    errors.push('La puntuación no puede ser negativa');
  }

  if (assignedPoints > maxPoints) {
    errors.push(`La puntuación no puede exceder ${maxPoints} puntos`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Utility function to format validation errors for display
 */
export function formatValidationErrors(
  errors: Record<string, string[]>
): string {
  const allErrors = Object.values(errors).flat();
  return allErrors.join('. ');
}

/**
 * Utility function to get the first error for a field
 */
export function getFirstError(
  errors: Record<string, string[]>,
  field: string
): string | undefined {
  return errors[field]?.[0];
}
