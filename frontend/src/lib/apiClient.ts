import { IS_DEMO_MODE } from './demoSeed';
import {
  handleDemoApiRequest,
  handleDemoCsvExport,
  handleDemoUpload,
} from './demoStore';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
).replace(/\/+$/, '');

let csrfTokenInMemory: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfTokenInMemory = token;
}

export function getCsrfToken(): string | null {
  return csrfTokenInMemory;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuthCsrf?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();

  if (IS_DEMO_MODE) {
    try {
      return await handleDemoApiRequest<T>(path, method, options.body);
    } catch (err) {
      throw new ApiError(
        401,
        'DEMO_ERROR',
        err instanceof Error ? err.message : 'Demo action failed'
      );
    }
  }
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers = new Headers(options.headers);
  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (
    !options.skipAuthCsrf &&
    csrfTokenInMemory &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
  ) {
    headers.set('X-CSRF-Token', csrfTokenInMemory);
  }

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'include',
      body: isFormData
        ? (options.body as FormData)
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    });
  } catch (err) {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      err instanceof Error ? `Cannot reach API server: ${err.message}` : 'Network error'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const errObj = payload?.error;
    throw new ApiError(
      response.status,
      errObj?.code || 'REQUEST_FAILED',
      errObj?.message || `Request failed with status ${response.status}`,
      errObj?.details
    );
  }

  return (payload?.data ?? payload) as T;
}

export function uploadWithProgress<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  if (IS_DEMO_MODE) {
    return handleDemoUpload<T>(path, formData, onProgress);
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    xhr.open('POST', url, true);
    xhr.withCredentials = true;

    if (csrfTokenInMemory) {
      xhr.setRequestHeader('X-CSRF-Token', csrfTokenInMemory);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve((parsed?.data ?? parsed) as T);
        } else {
          reject(
            new ApiError(
              xhr.status,
              parsed?.error?.code || 'UPLOAD_FAILED',
              parsed?.error?.message || `Upload failed (${xhr.status})`,
              parsed?.error?.details
            )
          );
        }
      } catch {
        reject(new ApiError(xhr.status, 'UPLOAD_FAILED', 'Invalid server response'));
      }
    };

    xhr.onerror = () => {
      reject(new ApiError(0, 'NETWORK_ERROR', 'Network error during file upload'));
    };

    xhr.send(formData);
  });
}

export async function downloadAuthenticatedCsv(path: string, filename: string) {
  if (IS_DEMO_MODE) {
    handleDemoCsvExport(path, filename);
    return;
  }
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(url, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new ApiError(response.status, 'EXPORT_FAILED', 'Could not export CSV file');
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
