// shared/lib/http.ts
import { AppError } from '../errors/AppError';

const DEFAULT_TIMEOUT = 15_000;

export async function httpRequest(
    url: string,
    init: RequestInit = {},
    timeout = DEFAULT_TIMEOUT,
): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    let res: Response;
    try {
        res = await fetch(url, { ...init, signal: controller.signal });
    } catch (e) {
        const timedOut = controller.signal.aborted;
        throw new AppError('NETWORK', timedOut ? 'Request timed out' : 'Network request failed', {
            cause: e,
            details: { url, timedOut },
        });
    } finally {
        clearTimeout(timer);
    }

    if (!res.ok) {
        if (res.status === 404) {
            throw new AppError('NOT_FOUND', 'Url Not Found', { details: { url } })
        } else if (res.status === 401) {
            throw new AppError('UNAUTHORIZED', 'Unauthorized', { details: { url } })
        } else if (res.status === 403) {
            throw new AppError('FORBIDDEN', 'Forbidden', { details: { url } })
        } else {
            throw new AppError('UNKNOWN', `Unexpected status ${res.status}`, {
                details: { url: url, status: res.status },
            });
        }
    }
    return res;
}