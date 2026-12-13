package you.devs.mcp;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Zero-dependency Java 17 HTTP and MCP client for <a href="https://devs.you">devs.you</a>.
 *
 * <p>Supports read-only anonymous access to public developer discussions, AI product profiles
 * (<a href="https://devs.you/products">https://devs.you/products</a>), token-lean Markdown twins,
 * and stateless Streamable HTTP JSON-RPC 2.0 calls against <a href="https://devs.you/mcp">https://devs.you/mcp</a>.</p>
 */
public final class DevsYouClient {

    /** Current SDK version. */
    public static final String VERSION = "0.1.4";

    /** Default canonical origin for devs.you. */
    public static final String DEFAULT_BASE_URL = "https://devs.you";

    private final String baseUrl;
    private final HttpClient httpClient;

    /**
     * Creates a client targeting {@link #DEFAULT_BASE_URL}.
     */
    public DevsYouClient() {
        this(DEFAULT_BASE_URL);
    }

    /**
     * Creates a client targeting a custom base URL.
     *
     * @param baseUrl base origin URL without trailing slash
     */
    public DevsYouClient(String baseUrl) {
        this.baseUrl = (baseUrl == null || baseUrl.isBlank() ? DEFAULT_BASE_URL : baseUrl).replaceAll("/+$", "");
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    /**
     * Fetches the global community overview JSON from {@code /agent-api/v1/overview}.
     *
     * @return raw UTF-8 JSON payload
     * @throws IOException if an I/O or non-2xx HTTP error occurs
     * @throws InterruptedException if the request is interrupted
     */
    public String fetchOverviewJson() throws IOException, InterruptedException {
        return get("/agent-api/v1/overview", "application/json");
    }

    /**
     * Searches or paginates published AI and developer tools from {@code /agent-api/v1/products}.
     *
     * @param query optional search keyword (nullable)
     * @param page 1-based page index
     * @param limit page size (1..50)
     * @return raw UTF-8 JSON payload
     * @throws IOException if an I/O or non-2xx HTTP error occurs
     * @throws InterruptedException if the request is interrupted
     */
    public String listProductsJson(String query, int page, int limit) throws IOException, InterruptedException {
        StringBuilder path = new StringBuilder("/agent-api/v1/products?page=")
                .append(Math.max(1, page))
                .append("&limit=")
                .append(Math.min(50, Math.max(1, limit)));
        if (query != null && !query.isBlank()) {
            path.append("&query=").append(URLEncoder.encode(query.trim(), StandardCharsets.UTF_8));
        }
        return get(path.toString(), "application/json");
    }

    /**
     * Lists public engineering discussions and solved troubleshooting threads from {@code /agent-api/v1/threads}.
     *
     * @param boardSlug optional board slug filter (nullable)
     * @param page 1-based page index
     * @param limit page size (1..50)
     * @return raw UTF-8 JSON payload
     * @throws IOException if an I/O or non-2xx HTTP error occurs
     * @throws InterruptedException if the request is interrupted
     */
    public String listThreadsJson(String boardSlug, int page, int limit) throws IOException, InterruptedException {
        StringBuilder path = new StringBuilder("/agent-api/v1/threads?page=")
                .append(Math.max(1, page))
                .append("&limit=")
                .append(Math.min(50, Math.max(1, limit)));
        if (boardSlug != null && !boardSlug.isBlank()) {
            path.append("&board=").append(URLEncoder.encode(boardSlug.trim(), StandardCharsets.UTF_8));
        }
        return get(path.toString(), "application/json");
    }

    /**
     * Retrieves the YAML Frontmatter + Markdown twin for a public entity (such as {@code "products"} or {@code "posts"}).
     *
     * @param kind entity route prefix ({@code "posts"}, {@code "products"}, {@code "collections/public"})
     * @param idOrSlug numeric ID or product slug
     * @return clean Markdown string
     * @throws IOException if an I/O or non-2xx HTTP error occurs
     * @throws InterruptedException if the request is interrupted
     */
    public String fetchMarkdownTwin(String kind, String idOrSlug) throws IOException, InterruptedException {
        String encoded = URLEncoder.encode(idOrSlug, StandardCharsets.UTF_8);
        return get("/" + kind + "/" + encoded + ".md", "text/markdown");
    }

    private String get(String pathAndQuery, String accept) throws IOException, InterruptedException {
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl + pathAndQuery))
                .timeout(Duration.ofSeconds(10))
                .header("Accept", accept)
                .header("User-Agent", "devs-you-mcp-java/" + VERSION + " (+https://devs.you)")
                .GET()
                .build();
        HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            throw new IOException("HTTP " + resp.statusCode() + " from " + baseUrl + pathAndQuery);
        }
        return resp.body();
    }
}
