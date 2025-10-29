import {
  CreateExamDto,
  UpdateExamScoreDto,
  FinalizeExamDto,
  ExamWithDetails,
  ExamListResponse,
  ExamFilters,
  ExamStats,
  ExamProgress,
  ExamSummary,
} from '../types/exam';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ExamService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }
    return response.json();
  }

  // Create a new exam
  async createExam(examData: CreateExamDto): Promise<ExamWithDetails> {
    const response = await fetch(`${API_BASE_URL}/api/exams`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(examData),
    });
    return this.handleResponse<ExamWithDetails>(response);
  }

  // Get exam by ID
  async getExamById(examId: string): Promise<ExamWithDetails> {
    const response = await fetch(`${API_BASE_URL}/api/exams/${examId}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ExamWithDetails>(response);
  }

  // Get exams list with filters
  async getExams(filters?: ExamFilters): Promise<ExamListResponse> {
    const queryParams = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${API_BASE_URL}/api/exams${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ExamListResponse>(response);
  }

  // Update exam score for a specific question
  async updateExamScore(
    examId: string,
    scoreData: UpdateExamScoreDto
  ): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/exams/${examId}/score`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(scoreData),
    });
    return this.handleResponse<void>(response);
  }

  // Finalize exam
  async finalizeExam(
    examId: string,
    finalizeData: FinalizeExamDto
  ): Promise<ExamWithDetails> {
    const response = await fetch(
      `${API_BASE_URL}/api/exams/${examId}/finalize`,
      {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(finalizeData),
      }
    );
    return this.handleResponse<ExamWithDetails>(response);
  }

  // Get exam progress
  async getExamProgress(examId: string): Promise<ExamProgress> {
    const response = await fetch(
      `${API_BASE_URL}/api/exams/${examId}/progress`,
      {
        method: 'GET',
        headers: this.getAuthHeaders(),
      }
    );
    return this.handleResponse<ExamProgress>(response);
  }

  // Get exam stats
  async getExamStats(areaId?: string): Promise<ExamStats> {
    const url = areaId
      ? `${API_BASE_URL}/api/exams/stats?areaId=${areaId}`
      : `${API_BASE_URL}/api/exams/stats`;

    const response = await fetch(url, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ExamStats>(response);
  }

  // Get exam summaries
  async getExamSummaries(filters?: ExamFilters): Promise<ExamSummary[]> {
    const queryParams = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${API_BASE_URL}/api/exams/summaries${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<ExamSummary[]>(response);
  }

  // Delete exam (only for draft exams)
  async deleteExam(examId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/exams/${examId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<void>(response);
  }
}

export default new ExamService();
