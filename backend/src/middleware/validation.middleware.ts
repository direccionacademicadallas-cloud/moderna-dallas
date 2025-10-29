import { Request, Response, NextFunction } from 'express'

/**
 * Validation middleware for user creation
 */
export const validateCreateUser = (req: Request, res: Response, next: NextFunction) => {
  const { email, name, googleId, accessLevel } = req.body

  const errors: string[] = []

  // Validate email
  if (!email) {
    errors.push('Email is required')
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format')
  }

  // Validate name
  if (!name) {
    errors.push('Name is required')
  } else if (name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long')
  }

  // Validate googleId (opcional ahora)
  if (googleId && typeof googleId !== 'string') {
    errors.push('Google ID must be a string')
  }

  // Validate accessLevel
  if (!accessLevel) {
    errors.push('Access level is required')
  } else if (![1, 2, 3].includes(accessLevel)) {
    errors.push('Access level must be 1, 2, or 3')
  }

  // Validate assignedAreaIds for level 1 users
  const { assignedAreaIds } = req.body
  if (accessLevel === 1) {
    if (!assignedAreaIds || !Array.isArray(assignedAreaIds) || assignedAreaIds.length === 0) {
      errors.push('Level 1 users must have at least one assigned area')
    } else {
      const invalidIds = assignedAreaIds.filter(id => typeof id !== 'string' || id.trim().length === 0)
      if (invalidIds.length > 0) {
        errors.push('All assigned area IDs must be non-empty strings')
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for user update
 */
export const validateUpdateUser = (req: Request, res: Response, next: NextFunction) => {
  const { email, name, accessLevel, isActive } = req.body

  const errors: string[] = []

  // Validate email if provided
  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Invalid email format')
    }
  }

  // Validate name if provided
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long')
    }
  }

  // Validate accessLevel if provided
  if (accessLevel !== undefined) {
    if (![1, 2, 3].includes(accessLevel)) {
      errors.push('Access level must be 1, 2, or 3')
    }
  }

  // Validate isActive if provided
  if (isActive !== undefined) {
    if (typeof isActive !== 'boolean') {
      errors.push('isActive must be a boolean value')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for access level update
 */
export const validateAccessLevelUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { accessLevel } = req.body

  if (!accessLevel) {
    return res.status(400).json({
      error: 'Access level is required'
    })
  }

  if (![1, 2, 3].includes(accessLevel)) {
    return res.status(400).json({
      error: 'Access level must be 1, 2, or 3'
    })
  }

  next()
}

/**
 * Validation middleware for area assignment
 */
export const validateAreaAssignment = (req: Request, res: Response, next: NextFunction) => {
  const { areaIds } = req.body

  if (!Array.isArray(areaIds)) {
    return res.status(400).json({
      error: 'areaIds must be an array'
    })
  }

  // Validate each area ID is a string
  const invalidIds = areaIds.filter(id => typeof id !== 'string' || id.trim().length === 0)
  if (invalidIds.length > 0) {
    return res.status(400).json({
      error: 'All area IDs must be non-empty strings'
    })
  }

  next()
}

/**
 * Validation middleware for user ID parameter
 */
export const validateUserIdParam = (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params

  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return res.status(400).json({
      error: 'Valid user ID is required'
    })
  }

  next()
}

/**
 * Validation middleware for access level parameter
 */
export const validateAccessLevelParam = (req: Request, res: Response, next: NextFunction) => {
  const { level } = req.params
  const accessLevel = parseInt(level)

  if (isNaN(accessLevel) || ![1, 2, 3].includes(accessLevel)) {
    return res.status(400).json({
      error: 'Access level must be 1, 2, or 3'
    })
  }

  next()
}

/**
 * Validation middleware for toggle status
 */
export const validateToggleStatus = (req: Request, res: Response, next: NextFunction) => {
  const { isActive } = req.body

  if (typeof isActive !== 'boolean') {
    return res.status(400).json({
      error: 'isActive must be a boolean value'
    })
  }

  next()
}
/**
 *
 Validation middleware for area creation
 */
export const validateCreateArea = (req: Request, res: Response, next: NextFunction) => {
  const { name, description } = req.body

  const errors: string[] = []

  // Validate name
  if (!name) {
    errors.push('Area name is required')
  } else if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Area name must be at least 2 characters long')
  } else if (name.trim().length > 100) {
    errors.push('Area name must be less than 100 characters')
  }

  // Validate description if provided
  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string')
    } else if (description.trim().length > 500) {
      errors.push('Description must be less than 500 characters')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for area update
 */
export const validateUpdateArea = (req: Request, res: Response, next: NextFunction) => {
  const { name, description, isActive } = req.body

  const errors: string[] = []

  // Validate name if provided
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Area name must be at least 2 characters long')
    } else if (name.trim().length > 100) {
      errors.push('Area name must be less than 100 characters')
    }
  }

  // Validate description if provided
  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string')
    } else if (description.trim().length > 500) {
      errors.push('Description must be less than 500 characters')
    }
  }

  // Validate isActive if provided
  if (isActive !== undefined) {
    if (typeof isActive !== 'boolean') {
      errors.push('isActive must be a boolean value')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for area ID parameter
 */
export const validateAreaIdParam = (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params

  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return res.status(400).json({
      error: 'Valid area ID is required'
    })
  }

  next()
}

/**
 * Validation middleware for user ID parameter in area routes
 */
export const validateUserIdParamForAreas = (req: Request, res: Response, next: NextFunction) => {
  const { userId } = req.params

  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    return res.status(400).json({
      error: 'Valid user ID is required'
    })
  }

  next()
}

/**
 * Validation middleware for exam creation
 */
export const validateExamCreation = (req: Request, res: Response, next: NextFunction) => {
  const { studentName, studentId, areaId, questions } = req.body

  const errors: string[] = []

  // Validate studentName
  if (!studentName) {
    errors.push('Student name is required')
  } else if (typeof studentName !== 'string' || studentName.trim().length < 2) {
    errors.push('Student name must be at least 2 characters long')
  } else if (studentName.trim().length > 100) {
    errors.push('Student name must be less than 100 characters')
  }

  // Validate studentId
  if (!studentId) {
    errors.push('Student ID is required')
  } else if (typeof studentId !== 'string' || studentId.trim().length < 1) {
    errors.push('Student ID must be at least 1 character long')
  } else if (studentId.trim().length > 50) {
    errors.push('Student ID must be less than 50 characters')
  }

  // Validate areaId
  if (!areaId) {
    errors.push('Area ID is required')
  } else if (typeof areaId !== 'string' || areaId.trim().length === 0) {
    errors.push('Valid area ID is required')
  }

  // Validate questions
  if (!questions) {
    errors.push('Questions are required')
  } else if (!Array.isArray(questions)) {
    errors.push('Questions must be an array')
  } else if (questions.length === 0) {
    errors.push('At least one question is required')
  } else {
    // Validate each question
    questions.forEach((question, index) => {
      if (!question.questionText || typeof question.questionText !== 'string' || question.questionText.trim().length === 0) {
        errors.push(`Question ${index + 1}: Question text is required`)
      } else if (question.questionText.trim().length > 500) {
        errors.push(`Question ${index + 1}: Question text must be less than 500 characters`)
      }

      if (!question.questionType || !['THEORETICAL', 'PRACTICAL'].includes(question.questionType)) {
        errors.push(`Question ${index + 1}: Question type must be THEORETICAL or PRACTICAL`)
      }

      if (question.maxPoints === undefined || question.maxPoints === null) {
        errors.push(`Question ${index + 1}: Max points is required`)
      } else if (typeof question.maxPoints !== 'number' || question.maxPoints <= 0) {
        errors.push(`Question ${index + 1}: Max points must be a positive number`)
      } else if (question.maxPoints > 100) {
        errors.push(`Question ${index + 1}: Max points cannot exceed 100`)
      }

      if (question.questionOrder === undefined || question.questionOrder === null) {
        errors.push(`Question ${index + 1}: Question order is required`)
      } else if (typeof question.questionOrder !== 'number' || question.questionOrder < 1) {
        errors.push(`Question ${index + 1}: Question order must be a positive number`)
      }
    })

    // Check for duplicate question orders
    const orders = questions.map(q => q.questionOrder)
    const duplicateOrders = orders.filter((order, index) => orders.indexOf(order) !== index)
    if (duplicateOrders.length > 0) {
      errors.push('Question orders must be unique')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for exam score update
 */
export const validateExamScoreUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { questionId, assignedPoints } = req.body

  const errors: string[] = []

  // Validate questionId
  if (!questionId) {
    errors.push('Question ID is required')
  } else if (typeof questionId !== 'string' || questionId.trim().length === 0) {
    errors.push('Valid question ID is required')
  }

  // Validate assignedPoints
  if (assignedPoints === undefined || assignedPoints === null) {
    errors.push('Assigned points is required')
  } else if (typeof assignedPoints !== 'number' || assignedPoints < 0) {
    errors.push('Assigned points must be a non-negative number')
  } else if (assignedPoints > 100) {
    errors.push('Assigned points cannot exceed 100')
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for exam finalization
 */
export const validateExamFinalization = (req: Request, res: Response, next: NextFunction) => {
  const { observations } = req.body

  const errors: string[] = []

  // Validate observations if provided
  if (observations !== undefined) {
    if (typeof observations !== 'string') {
      errors.push('Observations must be a string')
    } else if (observations.trim().length > 1000) {
      errors.push('Observations must be less than 1000 characters')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    })
  }

  next()
}

/**
 * Validation middleware for exam ID parameter
 */
export const validateExamIdParam = (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params

  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return res.status(400).json({
      error: 'Valid exam ID is required'
    })
  }

  next()
}