export const resolveBodyMapSvgUrl = (svgUrl?: string): string | undefined => {
    if (!svgUrl) return undefined;
    if (svgUrl.startsWith("http://") || svgUrl.startsWith("https://") || svgUrl.startsWith("data:")) {
        return svgUrl;
    }
    const baseUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
    return `${baseUrl}${svgUrl.startsWith("/") ? "" : "/"}${svgUrl}`;
};