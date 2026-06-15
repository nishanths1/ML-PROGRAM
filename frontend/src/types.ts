export interface ExecutionResult {
  stdout: string;
  stderr: string;
  images: string[];
  success: boolean;
}

export interface HistoryEntry {
  id: string;
  code: string;
  result: ExecutionResult;
  timestamp: string;
  executionTime: number;
}

export interface Snippet {
  id: string;
  name: string;
  code: string;
  icon: string;
}
