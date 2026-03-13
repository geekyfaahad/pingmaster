export interface CheckResult {
    status: "UP" | "DOWN";
    responseTime: number | null;
    statusCode: number | null;
    errorMessage: string | null;
}

export async function checkWebsite(url: string): Promise<CheckResult> {
    const startTime = Date.now();

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, {
            method: "HEAD",
            signal: controller.signal,
            redirect: "follow",
        });

        clearTimeout(timeout);
        const responseTime = Date.now() - startTime;

        return {
            status: response.ok ? "UP" : "DOWN",
            responseTime,
            statusCode: response.status,
            errorMessage: response.ok ? null : `HTTP ${response.status} ${response.statusText}`,
        };
    } catch (error) {
        // If HEAD fails, try GET (some servers don't support HEAD)
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);

            const response = await fetch(url, {
                method: "GET",
                signal: controller.signal,
                redirect: "follow",
            });

            clearTimeout(timeout);
            const responseTime = Date.now() - startTime;

            return {
                status: response.ok ? "UP" : "DOWN",
                responseTime,
                statusCode: response.status,
                errorMessage: response.ok ? null : `HTTP ${response.status} ${response.statusText}`,
            };
        } catch (getError) {
            const responseTime = Date.now() - startTime;
            return {
                status: "DOWN",
                responseTime,
                statusCode: null,
                errorMessage: getError instanceof Error ? getError.message : "Unknown error",
            };
        }
    }
}
