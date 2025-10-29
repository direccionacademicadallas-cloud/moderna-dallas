import {
  validateEmail,
  validateStudentId,
  validateScore,
  validateAccessLevel,
  validateAreaName,
  validateQuestionText,
} from '../../utils/validation';

describe('Validation Utils', () => {
  describe('validateEmail', () => {
    it('should validate correct email formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'user+tag@example.org',
        'firstname.lastname@company.com',
      ];

      validEmails.forEach(email => {
        expect(validateEmail(email)).toBe(true);
      });
    });

    it('should reject invalid email formats', () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'user@',
        'user..name@example.com',
        'user@.com',
        '',
        'user name@example.com',
      ];

      invalidEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false);
      });
    });
  });

  describe('validateStudentId', () => {
    it('should validate correct student ID formats', () => {
      const validIds = [
        'STU001',
        'STUDENT123',
        'EST-2024-001',
        'A123456',
        '2024001',
      ];

      validIds.forEach(id => {
        expect(validateStudentId(id)).toBe(true);
      });
    });

    it('should reject invalid student ID formats', () => {
      const invalidIds = [
        '',
        '   ',
        'A',
        'AB',
        'student id with spaces',
        'ID@123',
        'very-long-student-id-that-exceeds-normal-length-limits',
      ];

      invalidIds.forEach(id => {
        expect(validateStudentId(id)).toBe(false);
      });
    });
  });

  describe('validateScore', () => {
    it('should validate scores within valid range', () => {
      const validScores = [
        { score: 0, maxScore: 10 },
        { score: 5, maxScore: 10 },
        { score: 10, maxScore: 10 },
        { score: 8.5, maxScore: 10 },
        { score: 0, maxScore: 100 },
        { score: 100, maxScore: 100 },
      ];

      validScores.forEach(({ score, maxScore }) => {
        expect(validateScore(score, maxScore)).toBe(true);
      });
    });

    it('should reject scores outside valid range', () => {
      const invalidScores = [
        { score: -1, maxScore: 10 },
        { score: 11, maxScore: 10 },
        { score: 101, maxScore: 100 },
        { score: -0.1, maxScore: 10 },
      ];

      invalidScores.forEach(({ score, maxScore }) => {
        expect(validateScore(score, maxScore)).toBe(false);
      });
    });

    it('should handle edge cases', () => {
      // NaN values
      expect(validateScore(NaN, 10)).toBe(false);
      expect(validateScore(5, NaN)).toBe(false);

      // Infinity values
      expect(validateScore(Infinity, 10)).toBe(false);
      expect(validateScore(5, Infinity)).toBe(false);

      // Zero max score
      expect(validateScore(0, 0)).toBe(true);
      expect(validateScore(1, 0)).toBe(false);
    });
  });

  describe('validateAccessLevel', () => {
    it('should validate correct access levels', () => {
      const validLevels = [1, 2, 3];

      validLevels.forEach(level => {
        expect(validateAccessLevel(level)).toBe(true);
      });
    });

    it('should reject invalid access levels', () => {
      const invalidLevels = [0, 4, 5, -1, 1.5, NaN, Infinity];

      invalidLevels.forEach(level => {
        expect(validateAccessLevel(level)).toBe(false);
      });
    });
  });

  describe('validateAreaName', () => {
    it('should validate correct area names', () => {
      const validNames = [
        'Maquillaje',
        'Tratamientos Capilares',
        'Corte Dama',
        'Área de Belleza Integral',
        'Manicura y Pedicura',
      ];

      validNames.forEach(name => {
        expect(validateAreaName(name)).toBe(true);
      });
    });

    it('should reject invalid area names', () => {
      const invalidNames = [
        '',
        '   ',
        'A',
        'AB',
        'Very long area name that exceeds the reasonable character limit for area names in the system',
      ];

      invalidNames.forEach(name => {
        expect(validateAreaName(name)).toBe(false);
      });
    });
  });

  describe('validateQuestionText', () => {
    it('should validate correct question texts', () => {
      const validQuestions = [
        '¿Cuáles son los colores primarios?',
        'Explique la técnica de aplicación de base.',
        'Describa el proceso de colorimetría.',
        'What is the proper way to sanitize tools?',
        'Pregunta con números 123 y símbolos ()?',
      ];

      validQuestions.forEach(question => {
        expect(validateQuestionText(question)).toBe(true);
      });
    });

    it('should reject invalid question texts', () => {
      const invalidQuestions = [
        '',
        '   ',
        'A',
        'AB',
        'Very short',
        'Extremely long question text that goes on and on without providing any meaningful content and exceeds the reasonable character limit that should be imposed on exam questions to maintain readability and usability of the system',
      ];

      invalidQuestions.forEach(question => {
        expect(validateQuestionText(question)).toBe(false);
      });
    });
  });

  describe('Edge cases and special characters', () => {
    it('should handle special characters in area names', () => {
      expect(validateAreaName('Área de Belleza & Estética')).toBe(true);
      expect(validateAreaName('Corte-Peinado')).toBe(true);
      expect(validateAreaName('Maquillaje (Profesional)')).toBe(true);
    });

    it('should handle special characters in question text', () => {
      expect(validateQuestionText('¿Qué es la colorimetría?')).toBe(true);
      expect(
        validateQuestionText('Explique el proceso: paso 1, paso 2, paso 3.')
      ).toBe(true);
      expect(
        validateQuestionText(
          '¿Cuál es la diferencia entre tinte & decoloración?'
        )
      ).toBe(true);
    });

    it('should handle unicode characters', () => {
      expect(validateAreaName('Área de Peluquería')).toBe(true);
      expect(
        validateQuestionText('¿Cómo se realiza la técnica de mechas?')
      ).toBe(true);
    });
  });

  describe('Boundary testing', () => {
    it('should test minimum length boundaries', () => {
      // Area name minimum (3 characters)
      expect(validateAreaName('ABC')).toBe(true);
      expect(validateAreaName('AB')).toBe(false);

      // Question text minimum (10 characters)
      expect(validateQuestionText('¿Qué es?')).toBe(true);
      expect(validateQuestionText('¿Qué?')).toBe(false);

      // Student ID minimum (3 characters)
      expect(validateStudentId('ABC')).toBe(true);
      expect(validateStudentId('AB')).toBe(false);
    });

    it('should test maximum length boundaries', () => {
      // Area name maximum (50 characters)
      const maxAreaName = 'A'.repeat(50);
      const tooLongAreaName = 'A'.repeat(51);
      expect(validateAreaName(maxAreaName)).toBe(true);
      expect(validateAreaName(tooLongAreaName)).toBe(false);

      // Question text maximum (500 characters)
      const maxQuestion = 'A'.repeat(500);
      const tooLongQuestion = 'A'.repeat(501);
      expect(validateQuestionText(maxQuestion)).toBe(true);
      expect(validateQuestionText(tooLongQuestion)).toBe(false);

      // Student ID maximum (20 characters)
      const maxStudentId = 'A'.repeat(20);
      const tooLongStudentId = 'A'.repeat(21);
      expect(validateStudentId(maxStudentId)).toBe(true);
      expect(validateStudentId(tooLongStudentId)).toBe(false);
    });
  });
});
